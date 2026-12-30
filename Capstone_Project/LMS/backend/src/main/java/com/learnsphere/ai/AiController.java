package com.learnsphere.ai;

import com.learnsphere.common.ApiException;
import com.learnsphere.common.ApiResponse;
import com.learnsphere.security.SecurityUtils;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/ai")
@RequiredArgsConstructor
public class AiController {

    private final AiService aiService;
    private final AiProviderClient aiProviderClient;
    private final ChatSessionRepository sessionRepo;
    private final ChatMessageRepository messageRepo;
    private final UploadedDocumentRepository docRepo;
    private final DocumentSummaryRepository summaryRepo;

    @GetMapping("/status")
    public ResponseEntity<ApiResponse<Map<String, Object>>> status() {
        return ResponseEntity.ok(ApiResponse.ok(Map.of(
                "aiConfigured", aiProviderClient.isConfigured(),
                "mode", aiProviderClient.isConfigured() ? "LIVE_LLM" : "LOCAL_RAG_FALLBACK"
        )));
    }

    @PostMapping("/chat")
    public ResponseEntity<ApiResponse<ChatMessage>> chat(@Valid @RequestBody ChatRequest req) {
        return ResponseEntity.ok(ApiResponse.ok(aiService.chat(req.getSessionId(), req.getCourseId(), req.getMessage().trim())));
    }

    @GetMapping("/chat/sessions")
    public ResponseEntity<ApiResponse<List<ChatSession>>> sessions() {
        return ResponseEntity.ok(ApiResponse.ok(sessionRepo.findByUserIdOrderByUpdatedAtDesc(SecurityUtils.currentUserId())));
    }

    @GetMapping("/chat/sessions/{id}")
    public ResponseEntity<ApiResponse<Map<String, Object>>> sessionMessages(@PathVariable String id) {
        ChatSession session = sessionRepo.findByIdAndUserId(id, SecurityUtils.currentUserId())
                .orElseThrow(() -> ApiException.notFound("Chat session not found."));
        return ResponseEntity.ok(ApiResponse.ok(Map.of(
                "session", session,
                "messages", messageRepo.findBySessionIdOrderByCreatedAtAsc(id)
        )));
    }

    @PostMapping("/documents/upload")
    public ResponseEntity<ApiResponse<UploadedDocument>> upload(
            @RequestParam("file") MultipartFile file,
            @RequestParam(required = false) String courseId) {
        return ResponseEntity.status(HttpStatus.ACCEPTED)
                .body(ApiResponse.ok("Document uploaded and queued for processing", aiService.uploadNotes(file, courseId)));
    }

    @GetMapping("/documents")
    public ResponseEntity<ApiResponse<List<UploadedDocument>>> myDocuments() {
        return ResponseEntity.ok(ApiResponse.ok(docRepo.findByOwnerIdOrderByCreatedAtDesc(SecurityUtils.currentUserId())));
    }

    @GetMapping("/documents/{id}/status")
    public ResponseEntity<ApiResponse<UploadedDocument>> docStatus(@PathVariable String id) {
        UploadedDocument doc = docRepo.findByIdAndOwnerId(id, SecurityUtils.currentUserId())
                .orElseThrow(() -> ApiException.notFound("Document not found."));
        return ResponseEntity.ok(ApiResponse.ok(doc));
    }

    @GetMapping("/documents/{id}/summary")
    public ResponseEntity<ApiResponse<DocumentSummary>> docSummary(@PathVariable String id) {
        UploadedDocument doc = docRepo.findByIdAndOwnerId(id, SecurityUtils.currentUserId())
                .orElseThrow(() -> ApiException.notFound("Document not found."));
        DocumentSummary summary = summaryRepo.findByDocumentId(doc.getId())
                .orElseThrow(() -> ApiException.notFound("Summary is not ready yet. Current status: " + doc.getStatus()));
        return ResponseEntity.ok(ApiResponse.ok(summary));
    }

    @GetMapping("/summaries")
    public ResponseEntity<ApiResponse<List<DocumentSummary>>> mySummaries() {
        return ResponseEntity.ok(ApiResponse.ok(summaryRepo.findByOwnerIdOrderByCreatedAtDesc(SecurityUtils.currentUserId())));
    }

    @PostMapping("/documents/{id}/generate-questions")
    public ResponseEntity<ApiResponse<List<DocumentSummary.PracticeQuestion>>> generateQuestions(@PathVariable String id) {
        return ResponseEntity.ok(ApiResponse.ok("Practice questions generated", aiService.generatePracticeQuestions(id)));
    }

    @Data
    public static class ChatRequest {
        private String sessionId;
        private String courseId;
        @NotBlank(message = "Message cannot be empty")
        private String message;
    }
}
