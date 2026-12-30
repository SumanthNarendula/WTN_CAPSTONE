package com.learnsphere.assessment;

import com.learnsphere.common.ApiException;
import com.learnsphere.common.ApiResponse;
import com.learnsphere.course.Course;
import com.learnsphere.course.CourseRepository;
import com.learnsphere.course.CourseService;
import com.learnsphere.exam.Exam;
import com.learnsphere.exam.ExamRepository;
import com.learnsphere.security.SecurityUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
public class AssessmentController {

    private final AssessmentService assessmentService;
    private final ExamAttemptRepository attemptRepository;
    private final ExamResultRepository resultRepository;
    private final ExamRepository examRepository;
    private final CourseRepository courseRepository;
    private final CourseService courseService;
    private final ExamEventRepository examEventRepository;

    @PostMapping("/exams/{examId}/start")
    public ResponseEntity<ApiResponse<AssessmentService.AttemptView>> start(@PathVariable String examId) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Exam attempt started", assessmentService.startAttempt(examId)));
    }

    @GetMapping("/attempts/{id}")
    public ResponseEntity<ApiResponse<AssessmentService.AttemptView>> getAttempt(@PathVariable String id) {
        return ResponseEntity.ok(ApiResponse.ok(assessmentService.getAttempt(id)));
    }

    @PutMapping("/attempts/{id}/answers")
    public ResponseEntity<ApiResponse<StudentAnswer>> saveAnswer(
            @PathVariable String id, @RequestBody AssessmentService.AnswerRequest req) {
        return ResponseEntity.ok(ApiResponse.ok("Answer saved", assessmentService.saveAnswer(id, req)));
    }

    @PostMapping("/attempts/{id}/submit")
    public ResponseEntity<ApiResponse<ExamResult>> submit(@PathVariable String id) {
        return ResponseEntity.ok(ApiResponse.ok("Exam submitted", assessmentService.submitAttempt(id)));
    }

    @PostMapping("/attempts/{id}/events")
    public ResponseEntity<ApiResponse<ExamEvent>> logEvent(
            @PathVariable String id, @RequestBody EventRequest req) {
        ExamAttempt attempt = attemptRepository.findById(id)
                .orElseThrow(() -> ApiException.notFound("Attempt not found."));
        String userId = SecurityUtils.currentUserId();
        boolean owner = attempt.getStudentId().equals(userId);
        if (!owner && !SecurityUtils.isInstructorOrAdmin()) {
            throw ApiException.forbidden("Not allowed to record events for this attempt.");
        }
        ExamEvent event = examEventRepository.save(ExamEvent.builder()
                .attemptId(id)
                .studentId(attempt.getStudentId())
                .eventType(req.eventType())
                .details(req.details())
                .build());
        return ResponseEntity.ok(ApiResponse.ok("Event recorded", event));
    }

    @GetMapping("/attempts/{id}/events")
    @PreAuthorize("hasAnyRole('INSTRUCTOR','ADMIN')")
    public ResponseEntity<ApiResponse<List<ExamEvent>>> events(@PathVariable String id) {
        ExamAttempt attempt = attemptRepository.findById(id)
                .orElseThrow(() -> ApiException.notFound("Attempt not found."));
        Exam exam = examRepository.findById(attempt.getExamId())
                .orElseThrow(() -> ApiException.notFound("Exam not found."));
        Course course = courseRepository.findById(exam.getCourseId())
                .orElseThrow(() -> ApiException.notFound("Course not found."));
        courseService.verifyOwnerOrAdmin(course);
        return ResponseEntity.ok(ApiResponse.ok(examEventRepository.findByAttemptIdOrderByCreatedAtAsc(id)));
    }

    @GetMapping("/attempts/{id}/result")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getResult(@PathVariable String id) {
        return ResponseEntity.ok(ApiResponse.ok(assessmentService.getResultView(id)));
    }

    public record EventRequest(String eventType, String details) {}

    @GetMapping("/exams/{examId}/submissions")
    @PreAuthorize("hasAnyRole('INSTRUCTOR','ADMIN')")
    public ResponseEntity<ApiResponse<List<AssessmentService.SubmissionView>>> submissions(
            @PathVariable String examId) {
        return ResponseEntity.ok(ApiResponse.ok(assessmentService.getSubmissions(examId)));
    }

    @GetMapping("/attempts/{id}/submission")
    @PreAuthorize("hasAnyRole('INSTRUCTOR','ADMIN')")
    public ResponseEntity<ApiResponse<AssessmentService.SubmissionView>> submission(@PathVariable String id) {
        return ResponseEntity.ok(ApiResponse.ok(assessmentService.getSubmission(id)));
    }

    @PostMapping("/attempts/{id}/grade")
    @PreAuthorize("hasAnyRole('INSTRUCTOR','ADMIN')")
    public ResponseEntity<ApiResponse<ExamResult>> grade(
            @PathVariable String id, @RequestBody AssessmentService.GradeRequest req) {
        return ResponseEntity.ok(ApiResponse.ok("Answer graded", assessmentService.gradeDescriptive(id, req)));
    }

    @GetMapping("/attempts/my-history")
    public ResponseEntity<ApiResponse<List<ExamResult>>> myHistory() {
        String studentId = SecurityUtils.currentUserId();
        List<ExamResult> results = resultRepository.findByStudentIdOrderByCreatedAtDesc(studentId);
        // Hide scores for unreleased exams
        for (ExamResult r : results) {
            Exam exam = examRepository.findById(r.getExamId()).orElse(null);
            boolean released = exam != null && exam.isResultsReleased();
            r.setReleased(released);
            if (!released) {
                r.setObtainedMarks(0);
                r.setPercentage(0);
                r.setGrade("PENDING");
                r.setTopicScores(Map.of());
            }
        }
        return ResponseEntity.ok(ApiResponse.ok(results));
    }

    @GetMapping("/exams/{examId}/results")
    @PreAuthorize("hasAnyRole('INSTRUCTOR','ADMIN')")
    public ResponseEntity<ApiResponse<List<ExamResult>>> examResults(@PathVariable String examId) {
        Exam exam = examRepository.findById(examId)
                .orElseThrow(() -> ApiException.notFound("Exam not found."));
        Course course = courseRepository.findById(exam.getCourseId())
                .orElseThrow(() -> ApiException.notFound("Course not found."));
        courseService.verifyOwnerOrAdmin(course);
        return ResponseEntity.ok(ApiResponse.ok(resultRepository.findByExamIdOrderByCreatedAtDesc(examId)));
    }

    @GetMapping("/exams/{examId}/attempts")
    @PreAuthorize("hasAnyRole('INSTRUCTOR','ADMIN')")
    public ResponseEntity<ApiResponse<List<ExamAttempt>>> examAttempts(@PathVariable String examId) {
        Exam exam = examRepository.findById(examId)
                .orElseThrow(() -> ApiException.notFound("Exam not found."));
        Course course = courseRepository.findById(exam.getCourseId())
                .orElseThrow(() -> ApiException.notFound("Course not found."));
        courseService.verifyOwnerOrAdmin(course);
        return ResponseEntity.ok(ApiResponse.ok(attemptRepository.findByExamIdOrderByCreatedAtDesc(examId)));
    }
}
