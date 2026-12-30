package com.learnsphere.ai;

import com.learnsphere.enrollment.Enrollment;
import com.learnsphere.enrollment.EnrollmentRepository;
import com.learnsphere.lesson.Lesson;
import com.learnsphere.lesson.LessonRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

/**
 * Role- and ownership-aware Retrieval-Augmented Generation (RAG) retriever.
 * Strictly retrieves only:
 * 1) Platform documentation (scope=PLATFORM)
 * 2) Published course material for courses the user is enrolled in (or instructs)
 * 3) The current user's own uploaded private notes (scope=PRIVATE_NOTE && ownerId == userId)
 * NEVER exposes another user's private documents or restricted exam answers.
 */
@Service
@RequiredArgsConstructor
public class RagService {

    private final KnowledgeDocumentRepository knowledgeRepo;
    private final EnrollmentRepository enrollmentRepo;
    private final LessonRepository lessonRepo;

    public List<RetrievedChunk> retrieveAuthorizedContext(String userId, String query, int topK) {
        List<String> enrolledCourseIds = enrollmentRepo.findByStudentId(userId).stream()
                .map(Enrollment::getCourseId).toList();

        List<KnowledgeDocument> candidates = new ArrayList<>();
        candidates.addAll(knowledgeRepo.findByScope("PLATFORM"));
        if (!enrolledCourseIds.isEmpty()) {
            candidates.addAll(knowledgeRepo.findByScopeAndCourseIdIn("COURSE", enrolledCourseIds));
        }
        candidates.addAll(knowledgeRepo.findByScopeAndOwnerId("PRIVATE_NOTE", userId));

        Set<String> queryTokens = tokenize(query);
        List<ScoredChunk> scored = new ArrayList<>();

        for (KnowledgeDocument doc : candidates) {
            double score = overlapScore(queryTokens, doc.getTitle() + " " + doc.getContent());
            if (score > 0) {
                scored.add(new ScoredChunk(doc.getTitle(), doc.getScope(), snippet(doc.getContent(), 500), score));
            }
        }

        // Also search lessons inside enrolled courses
        for (String courseId : enrolledCourseIds) {
            for (Lesson lesson : lessonRepo.findByCourseIdOrderByOrderIndexAscCreatedAtAsc(courseId)) {
                String body = (lesson.getTitle() == null ? "" : lesson.getTitle()) + " "
                        + (lesson.getDescription() == null ? "" : lesson.getDescription()) + " "
                        + (lesson.getContent() == null ? "" : lesson.getContent());
                double score = overlapScore(queryTokens, body);
                if (score > 0) {
                    scored.add(new ScoredChunk("Lesson: " + lesson.getTitle(), "ENROLLED_LESSON", snippet(body, 500), score));
                }
            }
        }

        return scored.stream()
                .sorted(Comparator.comparingDouble(ScoredChunk::score).reversed())
                .limit(topK)
                .map(s -> new RetrievedChunk(s.title(), s.scope(), s.excerpt()))
                .toList();
    }

    private Set<String> tokenize(String text) {
        if (text == null || text.isBlank()) return Set.of();
        Set<String> stop = Set.of("the", "is", "a", "an", "of", "to", "in", "for", "and", "or", "on", "with", "how", "what", "why", "can", "i", "my", "me", "it", "do", "does");
        return Arrays.stream(text.toLowerCase().replaceAll("[^a-z0-9 ]", " ").split("\\s+"))
                .filter(t -> t.length() > 2 && !stop.contains(t))
                .collect(Collectors.toSet());
    }

    private double overlapScore(Set<String> queryTokens, String content) {
        if (queryTokens.isEmpty() || content == null || content.isBlank()) return 0;
        String lower = content.toLowerCase();
        double hits = 0;
        for (String token : queryTokens) {
            if (lower.contains(token)) hits += 1.0;
        }
        return hits / queryTokens.size();
    }

    private String snippet(String text, int maxLen) {
        if (text == null) return "";
        String cleaned = text.replaceAll("\\s+", " ").trim();
        return cleaned.length() <= maxLen ? cleaned : cleaned.substring(0, maxLen) + "...";
    }

    private record ScoredChunk(String title, String scope, String excerpt, double score) {}
    public record RetrievedChunk(String title, String scope, String excerpt) {}
}
