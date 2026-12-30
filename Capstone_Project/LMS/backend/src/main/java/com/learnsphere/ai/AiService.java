package com.learnsphere.ai;

import com.learnsphere.common.ApiException;
import com.learnsphere.common.FileStorageService;
import com.learnsphere.common.PdfTextExtractor;
import com.learnsphere.security.SecurityUtils;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.InputStream;
import java.util.*;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Slf4j
@Service
@RequiredArgsConstructor
public class AiService {

    private final UploadedDocumentRepository docRepo;
    private final DocumentSummaryRepository summaryRepo;
    private final ChatSessionRepository sessionRepo;
    private final ChatMessageRepository messageRepo;
    private final KnowledgeDocumentRepository knowledgeRepo;
    private final FileStorageService fileStorageService;
    private final PdfTextExtractor pdfTextExtractor;
    private final AiProviderClient aiProviderClient;
    private final RagService ragService;

    public ChatMessage chat(String sessionId, String courseId, String userPrompt) {
        String userId = SecurityUtils.currentUserId();
        ChatSession session;
        if (sessionId != null && !sessionId.isBlank()) {
            session = sessionRepo.findByIdAndUserId(sessionId, userId)
                    .orElseThrow(() -> ApiException.notFound("Chat session not found."));
        } else {
            String title = userPrompt.length() > 48 ? userPrompt.substring(0, 48) + "..." : userPrompt;
            session = sessionRepo.save(ChatSession.builder()
                    .userId(userId)
                    .title(title)
                    .courseId(courseId)
                    .build());
        }

        messageRepo.save(ChatMessage.builder()
                .sessionId(session.getId())
                .userId(userId)
                .role("USER")
                .content(userPrompt)
                .build());

        // Authorized RAG retrieval (never exposes private docs of other users or exam keys)
        List<RagService.RetrievedChunk> context = ragService.retrieveAuthorizedContext(userId, userPrompt, 4);
        List<String> sources = context.stream().map(c -> c.title() + " (" + c.scope() + ")").toList();

        StringBuilder contextBlock = new StringBuilder();
        for (RagService.RetrievedChunk c : context) {
            contextBlock.append("[").append(c.title()).append("]: ").append(c.excerpt()).append("\n");
        }

        String systemPrompt = "You are LearnSphere AI Learning Assistant. Help students understand programming, academic concepts, placement prep, and LearnSphere features. "
                + "Be concise, clear, and accurate. Ground answers in the authorized context below when relevant. "
                + "If the context does not contain enough information, state that clearly and avoid fabricating citations. Never reveal private data or exam answer keys.\n\n"
                + "AUTHORIZED CONTEXT:\n" + (contextBlock.isEmpty() ? "(No matching platform/course documents found.)" : contextBlock);

        var completion = aiProviderClient.complete(systemPrompt, userPrompt);
        String reply;
        String provider;
        boolean flaggedIncomplete = false;

        if (completion.success()) {
            reply = completion.content();
            provider = completion.provider();
        } else {
            flaggedIncomplete = true;
            provider = "LOCAL_RAG_FALLBACK";
            if (!context.isEmpty()) {
                StringBuilder sb = new StringBuilder();
                sb.append("I retrieved the following relevant sections from your authorized LearnSphere materials:\n\n");
                for (RagService.RetrievedChunk c : context) {
                    sb.append("• **").append(c.title()).append("**: ").append(c.excerpt()).append("\n\n");
                }
                sb.append("_Note: Live LLM generation is currently unavailable (")
                        .append(completion.error())
                        .append("). Verify details against the source materials above._");
                reply = sb.toString();
            } else {
                reply = "I could not find matching content in your authorized courses or platform docs for this question. "
                        + "Live LLM generation is currently unavailable (" + completion.error() + "). "
                        + "Try enrolling in a relevant course, uploading your notes in the AI Notes Summarizer, or configuring `OPENAI_API_KEY` on the server.";
            }
        }

        ChatMessage assistantMsg = messageRepo.save(ChatMessage.builder()
                .sessionId(session.getId())
                .userId(userId)
                .role("ASSISTANT")
                .content(reply)
                .sources(sources)
                .providerUsed(provider)
                .flaggedIncomplete(flaggedIncomplete)
                .build());
        return assistantMsg;
    }

    public UploadedDocument uploadNotes(MultipartFile file, String courseId) {
        String userId = SecurityUtils.currentUserId();
        String storageKey = fileStorageService.store(file, "notes");
        UploadedDocument doc = docRepo.save(UploadedDocument.builder()
                .ownerId(userId)
                .originalFilename(file.getOriginalFilename())
                .contentType(file.getContentType())
                .fileSizeBytes(file.getSize())
                .storageKey(storageKey)
                .courseId(courseId)
                .purpose("NOTES")
                .status("PROCESSING")
                .build());
        processNotesAsync(doc.getId(), userId);
        return doc;
    }

    @Async("aiTaskExecutor")
    public void processNotesAsync(String documentId, String ownerId) {
        UploadedDocument doc = docRepo.findById(documentId).orElse(null);
        if (doc == null) return;
        try {
            String extracted;
            try (InputStream in = fileStorageService.load(doc.getStorageKey())) {
                extracted = pdfTextExtractor.extractText(in, doc.getContentType(), doc.getOriginalFilename());
            }
            if (extracted.isBlank()) {
                doc.setStatus("FAILED");
                doc.setErrorMessage("No readable text could be extracted. Scanned/image-only PDFs require OCR before summarization.");
                docRepo.save(doc);
                return;
            }
            doc.setCharacterCount(extracted.length());
            doc.setExtractedTextPreview(extracted.length() > 600 ? extracted.substring(0, 600) + "..." : extracted);

            // Store private note in knowledge_documents scoped STRICTLY to ownerId for RAG
            knowledgeRepo.save(KnowledgeDocument.builder()
                    .title(doc.getOriginalFilename())
                    .content(extracted.length() > 8000 ? extracted.substring(0, 8000) : extracted)
                    .scope("PRIVATE_NOTE")
                    .courseId(doc.getCourseId())
                    .ownerId(ownerId)
                    .tags(List.of("notes", "uploaded"))
                    .build());

            DocumentSummary summary = buildSummary(doc, extracted);
            summaryRepo.save(summary);

            doc.setStatus("COMPLETED");
            doc.setErrorMessage(null);
            docRepo.save(doc);
        } catch (Exception e) {
            log.error("Failed processing notes document {}", documentId, e);
            doc.setStatus("FAILED");
            doc.setErrorMessage(e.getMessage() != null ? e.getMessage() : "Unexpected processing failure.");
            docRepo.save(doc);
        }
    }

    private DocumentSummary buildSummary(UploadedDocument doc, String text) {
        String trimmed = text.length() > 10000 ? text.substring(0, 10000) : text;
        var completion = aiProviderClient.complete(
                "You are an academic study assistant. Summarize the provided notes cleanly. Return plain structured text with sections:\nSUMMARY:\n...\nKEY POINTS:\n- ...\nDEFINITIONS:\n- ...",
                trimmed);

        if (completion.success()) {
            String raw = completion.content();
            List<String> keyPoints = extractBullets(raw, "KEY POINTS");
            List<String> defs = extractBullets(raw, "DEFINITIONS");
            String summaryText = raw;
            int kpIdx = raw.toUpperCase().indexOf("KEY POINTS");
            if (kpIdx > 0) summaryText = raw.substring(0, kpIdx).replaceFirst("(?i)^SUMMARY:?\\s*", "").trim();
            return DocumentSummary.builder()
                    .documentId(doc.getId())
                    .ownerId(doc.getOwnerId())
                    .originalFilename(doc.getOriginalFilename())
                    .summary(summaryText)
                    .keyPoints(keyPoints.isEmpty() ? extractiveKeyPoints(text, 5) : keyPoints)
                    .definitions(defs.isEmpty() ? extractiveDefinitions(text) : defs)
                    .practiceQuestions(extractivePracticeQuestions(text))
                    .providerUsed(completion.provider())
                    .build();
        }

        // Honest extractive summarization fallback when no LLM API key is configured
        return DocumentSummary.builder()
                .documentId(doc.getId())
                .ownerId(doc.getOwnerId())
                .originalFilename(doc.getOriginalFilename())
                .summary(extractiveSummary(text, 4))
                .keyPoints(extractiveKeyPoints(text, 6))
                .definitions(extractiveDefinitions(text))
                .practiceQuestions(extractivePracticeQuestions(text))
                .providerUsed("LOCAL_EXTRACTIVE")
                .build();
    }

    public List<DocumentSummary.PracticeQuestion> generatePracticeQuestions(String documentId) {
        String userId = SecurityUtils.currentUserId();
        DocumentSummary summary = summaryRepo.findByDocumentId(documentId)
                .orElseThrow(() -> ApiException.notFound("Summary not found for this document."));
        if (!summary.getOwnerId().equals(userId)) {
            throw ApiException.forbidden("Cannot access another user's document.");
        }
        List<DocumentSummary.PracticeQuestion> questions = extractivePracticeQuestions(
                summary.getSummary() + " " + String.join(" ", summary.getKeyPoints()));
        summary.setPracticeQuestions(questions);
        summaryRepo.save(summary);
        return questions;
    }

    private String extractiveSummary(String text, int maxSentences) {
        String[] sentences = text.split("(?<=[.!?])\\s+");
        StringBuilder sb = new StringBuilder();
        int count = 0;
        for (String s : sentences) {
            if (s.trim().length() > 35 && count < maxSentences) {
                sb.append(s.trim()).append(" ");
                count++;
            }
        }
        return sb.isEmpty() ? (text.length() > 400 ? text.substring(0, 400) + "..." : text) : sb.toString().trim();
    }

    private List<String> extractiveKeyPoints(String text, int max) {
        List<String> points = new ArrayList<>();
        for (String s : text.split("(?<=[.!?])\\s+")) {
            String t = s.trim();
            if (t.length() >= 45 && t.length() <= 220 && points.size() < max) {
                points.add(t);
            }
        }
        if (points.isEmpty() && !text.isBlank()) {
            points.add(text.length() > 160 ? text.substring(0, 160) + "..." : text);
        }
        return points;
    }

    private List<String> extractiveDefinitions(String text) {
        List<String> defs = new ArrayList<>();
        Pattern p = Pattern.compile("([A-Z][A-Za-z0-9\\-\\s]{2,35})\\s+(?:is defined as|refers to|means|is a)\\s+([^.!?]{15,150}[.!?])");
        Matcher m = p.matcher(text);
        while (m.find() && defs.size() < 6) {
            defs.add(m.group(1).trim() + ": " + m.group(2).trim());
        }
        return defs;
    }

    private List<DocumentSummary.PracticeQuestion> extractivePracticeQuestions(String text) {
        List<String> points = extractiveKeyPoints(text, 4);
        List<DocumentSummary.PracticeQuestion> qs = new ArrayList<>();
        for (String p : points) {
            qs.add(DocumentSummary.PracticeQuestion.builder()
                    .question("Explain the key concept described here and why it matters: \"" + (p.length() > 95 ? p.substring(0, 95) + "..." : p) + "\"")
                    .options(List.of())
                    .answer(p)
                    .explanation("Extracted directly from your uploaded study notes. Review the full section for complete context.")
                    .build());
        }
        return qs;
    }

    private List<String> extractBullets(String text, String sectionHeader) {
        List<String> items = new ArrayList<>();
        int idx = text.toUpperCase().indexOf(sectionHeader.toUpperCase());
        if (idx < 0) return items;
        String sub = text.substring(idx);
        for (String line : sub.split("\n")) {
            String t = line.trim();
            if (t.startsWith("-") || t.startsWith("•") || t.startsWith("*")) {
                items.add(t.substring(1).trim());
            } else if (!items.isEmpty() && t.endsWith(":") && t.toUpperCase().equals(t)) {
                break;
            }
        }
        return items;
    }
}
