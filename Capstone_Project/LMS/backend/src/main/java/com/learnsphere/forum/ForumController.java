package com.learnsphere.forum;

import com.learnsphere.attendance.AttendanceDocuments;
import com.learnsphere.attendance.AttendanceRepositories;
import com.learnsphere.common.ApiException;
import com.learnsphere.common.ApiResponse;
import com.learnsphere.common.PageResponse;
import com.learnsphere.security.SecurityUtils;
import com.learnsphere.user.NotificationService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/forum")
@RequiredArgsConstructor
public class ForumController {

    private final ForumRepositories.QuestionRepo questionRepo;
    private final ForumRepositories.AnswerRepo answerRepo;
    private final ForumRepositories.VoteRepo voteRepo;
    private final ForumRepositories.ReportRepo reportRepo;
    private final AttendanceRepositories.ParticipationRepo participationRepo;
    private final NotificationService notificationService;

    @GetMapping("/questions")
    public ResponseEntity<ApiResponse<PageResponse<ForumDocuments.ForumQuestion>>> listQuestions(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String courseId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        PageRequest pr = PageRequest.of(page, Math.min(size, 50));
        if (q != null && !q.isBlank()) {
            return ResponseEntity.ok(ApiResponse.ok(PageResponse.from(
                    questionRepo.findByHiddenFalseAndTitleContainingIgnoreCaseOrderByCreatedAtDesc(q.trim(), pr))));
        }
        if (courseId != null && !courseId.isBlank()) {
            return ResponseEntity.ok(ApiResponse.ok(PageResponse.from(
                    questionRepo.findByHiddenFalseAndCourseIdOrderByCreatedAtDesc(courseId, pr))));
        }
        return ResponseEntity.ok(ApiResponse.ok(PageResponse.from(
                questionRepo.findByHiddenFalseOrderByCreatedAtDesc(pr))));
    }

    @PostMapping("/questions")
    public ResponseEntity<ApiResponse<ForumDocuments.ForumQuestion>> createQuestion(@Valid @RequestBody QuestionRequest req) {
        var user = SecurityUtils.currentUser();
        ForumDocuments.ForumQuestion q = questionRepo.save(ForumDocuments.ForumQuestion.builder()
                .title(req.getTitle().trim())
                .body(req.getBody().trim())
                .courseId(req.getCourseId())
                .authorId(user.getId())
                .authorName(user.getFullName())
                .authorRole(user.getRole().name())
                .tags(req.getTags() == null ? List.of() : req.getTags())
                .build());
        if (req.getCourseId() != null && !req.getCourseId().isBlank()) {
            participationRepo.save(AttendanceDocuments.ParticipationRecord.builder()
                    .courseId(req.getCourseId())
                    .studentId(user.getId())
                    .activityType("FORUM_CONTRIBUTION")
                    .description("Posted question: " + q.getTitle())
                    .points(2)
                    .build());
        }
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok("Question posted", q));
    }

    @GetMapping("/questions/{id}")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getQuestion(@PathVariable String id) {
        ForumDocuments.ForumQuestion q = questionRepo.findById(id)
                .orElseThrow(() -> ApiException.notFound("Question not found."));
        return ResponseEntity.ok(ApiResponse.ok(Map.of(
                "question", q,
                "answers", answerRepo.findByQuestionIdAndHiddenFalseOrderByAcceptedDescVoteScoreDesc(id)
        )));
    }

    @PostMapping("/questions/{id}/answers")
    public ResponseEntity<ApiResponse<ForumDocuments.ForumAnswer>> postAnswer(
            @PathVariable String id, @Valid @RequestBody AnswerRequest req) {
        ForumDocuments.ForumQuestion q = questionRepo.findById(id)
                .orElseThrow(() -> ApiException.notFound("Question not found."));
        var user = SecurityUtils.currentUser();
        ForumDocuments.ForumAnswer answer = answerRepo.save(ForumDocuments.ForumAnswer.builder()
                .questionId(id)
                .body(req.getBody().trim())
                .authorId(user.getId())
                .authorName(user.getFullName())
                .authorRole(user.getRole().name())
                .build());
        q.setAnswerCount((int) answerRepo.countByQuestionIdAndHiddenFalse(id));
        questionRepo.save(q);

        if (!q.getAuthorId().equals(user.getId())) {
            notificationService.notifyUser(q.getAuthorId(), "New Answer on Your Question",
                    user.getFullName() + " answered: \"" + q.getTitle() + "\"", "FORUM", "/forum");
        }
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok("Answer posted", answer));
    }

    @PostMapping("/answers/{id}/vote")
    public ResponseEntity<ApiResponse<ForumDocuments.ForumAnswer>> voteAnswer(
            @PathVariable String id, @RequestBody Map<String, Integer> body) {
        String userId = SecurityUtils.currentUserId();
        ForumDocuments.ForumAnswer answer = answerRepo.findById(id)
                .orElseThrow(() -> ApiException.notFound("Answer not found."));
        int value = body.getOrDefault("value", 1) >= 0 ? 1 : -1;

        var existing = voteRepo.findByAnswerIdAndUserId(id, userId);
        if (existing.isPresent()) {
            ForumDocuments.ForumVote v = existing.get();
            if (v.getValue() == value) {
                throw ApiException.conflict("You have already cast this vote.");
            }
            v.setValue(value);
            voteRepo.save(v);
        } else {
            voteRepo.save(ForumDocuments.ForumVote.builder()
                    .answerId(id)
                    .userId(userId)
                    .value(value)
                    .build());
        }

        int total = voteRepo.findByAnswerId(id).stream().mapToInt(ForumDocuments.ForumVote::getValue).sum();
        answer.setVoteScore(total);
        return ResponseEntity.ok(ApiResponse.ok("Vote recorded", answerRepo.save(answer)));
    }

    @PostMapping("/answers/{id}/accept")
    public ResponseEntity<ApiResponse<ForumDocuments.ForumAnswer>> acceptAnswer(@PathVariable String id) {
        ForumDocuments.ForumAnswer answer = answerRepo.findById(id)
                .orElseThrow(() -> ApiException.notFound("Answer not found."));
        ForumDocuments.ForumQuestion q = questionRepo.findById(answer.getQuestionId())
                .orElseThrow(() -> ApiException.notFound("Question not found."));
        var user = SecurityUtils.currentUser();
        boolean allowed = q.getAuthorId().equals(user.getId()) || SecurityUtils.isInstructorOrAdmin();
        if (!allowed) {
            throw ApiException.forbidden("Only the question author or an instructor can accept an answer.");
        }
        answerRepo.findByQuestionIdAndHiddenFalseOrderByAcceptedDescVoteScoreDesc(q.getId()).forEach(a -> {
            if (a.isAccepted()) {
                a.setAccepted(false);
                answerRepo.save(a);
            }
        });
        answer.setAccepted(true);
        answer = answerRepo.save(answer);
        q.setAcceptedAnswerId(answer.getId());
        questionRepo.save(q);
        return ResponseEntity.ok(ApiResponse.ok("Answer accepted", answer));
    }

    @PostMapping("/questions/{id}/report")
    public ResponseEntity<ApiResponse<ForumDocuments.ForumReport>> reportQuestion(
            @PathVariable String id, @Valid @RequestBody ReportRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok("Content reported for review",
                reportRepo.save(ForumDocuments.ForumReport.builder()
                        .targetType("QUESTION")
                        .targetId(id)
                        .reason(req.getReason().trim())
                        .reporterId(SecurityUtils.currentUserId())
                        .status("OPEN")
                        .build())));
    }

    @GetMapping("/reports")
    @PreAuthorize("hasAnyRole('INSTRUCTOR','ADMIN')")
    public ResponseEntity<ApiResponse<List<ForumDocuments.ForumReport>>> listReports() {
        return ResponseEntity.ok(ApiResponse.ok(reportRepo.findAllByOrderByCreatedAtDesc()));
    }

    @PatchMapping("/reports/{id}")
    @PreAuthorize("hasAnyRole('INSTRUCTOR','ADMIN')")
    public ResponseEntity<ApiResponse<ForumDocuments.ForumReport>> moderateReport(
            @PathVariable String id, @RequestBody Map<String, String> body) {
        ForumDocuments.ForumReport report = reportRepo.findById(id)
                .orElseThrow(() -> ApiException.notFound("Report not found."));
        String action = body.getOrDefault("status", "DISMISSED").toUpperCase();
        report.setStatus(action);
        report.setModeratorNotes(body.getOrDefault("notes", ""));
        if ("RESOLVED_HIDDEN".equals(action) && "QUESTION".equals(report.getTargetType())) {
            questionRepo.findById(report.getTargetId()).ifPresent(q -> {
                q.setHidden(true);
                questionRepo.save(q);
            });
        }
        report = reportRepo.save(report);
        notificationService.logAction("FORUM_REPORT_MODERATED", "FORUM_REPORT", id, "Status set to " + action, null);
        return ResponseEntity.ok(ApiResponse.ok("Report updated", report));
    }

    @Data public static class QuestionRequest {
        @NotBlank(message = "Title is required") private String title;
        @NotBlank(message = "Body is required") private String body;
        private String courseId;
        private List<String> tags;
    }
    @Data public static class AnswerRequest {
        @NotBlank(message = "Answer text is required") private String body;
    }
    @Data public static class ReportRequest {
        @NotBlank(message = "Reason is required") private String reason;
    }
}
