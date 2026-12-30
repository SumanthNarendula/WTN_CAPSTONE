package com.learnsphere.exam;

import com.learnsphere.common.ApiException;
import com.learnsphere.common.ApiResponse;
import com.learnsphere.course.Course;
import com.learnsphere.course.CourseRepository;
import com.learnsphere.course.CourseService;
import com.learnsphere.enrollment.Enrollment;
import com.learnsphere.enrollment.EnrollmentRepository;
import com.learnsphere.questionbank.Question;
import com.learnsphere.questionbank.QuestionRepository;
import com.learnsphere.security.SecurityUtils;
import com.learnsphere.user.NotificationService;
import com.learnsphere.user.Role;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/exams")
@RequiredArgsConstructor
public class ExamController {

    private final ExamRepository examRepository;
    private final CourseRepository courseRepository;
    private final CourseService courseService;
    private final EnrollmentRepository enrollmentRepository;
    private final QuestionRepository questionRepository;
    private final PaperGeneratorService paperGeneratorService;
    private final NotificationService notificationService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<Exam>>> list(@RequestParam(required = false) String courseId) {
        var user = SecurityUtils.currentUser();
        if (user.getRole() == Role.ADMIN) {
            return ResponseEntity.ok(ApiResponse.ok(
                    courseId != null ? examRepository.findByCourseId(courseId) : examRepository.findAll()));
        }
        if (user.getRole() == Role.INSTRUCTOR) {
            if (courseId != null) {
                Course course = courseRepository.findById(courseId)
                        .orElseThrow(() -> ApiException.notFound("Course not found."));
                courseService.verifyOwnerOrAdmin(course);
                return ResponseEntity.ok(ApiResponse.ok(examRepository.findByCourseId(courseId)));
            }
            return ResponseEntity.ok(ApiResponse.ok(examRepository.findByCreatedBy(user.getId())));
        }
        // Student sees only published exams in enrolled courses, with answers stripped!
        List<String> enrolledCourseIds = enrollmentRepository.findByStudentId(user.getId()).stream()
                .map(Enrollment::getCourseId).toList();
        List<Exam> exams = enrolledCourseIds.isEmpty() ? List.of()
                : examRepository.findByCourseIdInAndStatus(enrolledCourseIds, Exam.ExamStatus.PUBLISHED);
        if (courseId != null) {
            exams = exams.stream().filter(e -> courseId.equals(e.getCourseId())).toList();
        }
        exams.forEach(this::sanitizeExamForStudent);
        return ResponseEntity.ok(ApiResponse.ok(exams));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<Exam>> get(@PathVariable String id) {
        Exam exam = examRepository.findById(id)
                .orElseThrow(() -> ApiException.notFound("Exam not found."));
        var user = SecurityUtils.currentUser();
        if (user.getRole() == Role.STUDENT) {
            if (exam.getStatus() != Exam.ExamStatus.PUBLISHED) {
                throw ApiException.forbidden("This exam is not available.");
            }
            if (!enrollmentRepository.existsByStudentIdAndCourseId(user.getId(), exam.getCourseId())) {
                throw ApiException.forbidden("Enroll in the course to access this exam.");
            }
            sanitizeExamForStudent(exam);
        } else {
            Course course = courseRepository.findById(exam.getCourseId())
                    .orElseThrow(() -> ApiException.notFound("Course not found."));
            courseService.verifyOwnerOrAdmin(course);
        }
        return ResponseEntity.ok(ApiResponse.ok(exam));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('INSTRUCTOR','ADMIN')")
    public ResponseEntity<ApiResponse<Exam>> create(@Valid @RequestBody ExamRequest req) {
        Course course = courseRepository.findById(req.getCourseId())
                .orElseThrow(() -> ApiException.notFound("Course not found."));
        courseService.verifyOwnerOrAdmin(course);

        Exam exam = Exam.builder()
                .courseId(course.getId())
                .courseTitle(course.getTitle())
                .title(req.getTitle().trim())
                .instructions(req.getInstructions())
                .durationMinutes(req.getDurationMinutes() > 0 ? req.getDurationMinutes() : 45)
                .maxAttempts(Math.max(1, req.getMaxAttempts()))
                .availableFrom(req.getAvailableFrom())
                .availableUntil(req.getAvailableUntil())
                .resultsReleased(req.isResultsReleased())
                .status(Exam.ExamStatus.DRAFT)
                .createdBy(SecurityUtils.currentUserId())
                .build();

        if (req.getQuestionIds() != null && !req.getQuestionIds().isEmpty()) {
            attachQuestions(exam, req.getQuestionIds());
        }
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok("Exam created", examRepository.save(exam)));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('INSTRUCTOR','ADMIN')")
    public ResponseEntity<ApiResponse<Exam>> update(@PathVariable String id, @Valid @RequestBody ExamRequest req) {
        Exam exam = getAuthorizedExam(id);
        exam.setTitle(req.getTitle().trim());
        exam.setInstructions(req.getInstructions());
        if (req.getDurationMinutes() > 0) exam.setDurationMinutes(req.getDurationMinutes());
        exam.setMaxAttempts(Math.max(1, req.getMaxAttempts()));
        exam.setAvailableFrom(req.getAvailableFrom());
        exam.setAvailableUntil(req.getAvailableUntil());
        exam.setResultsReleased(req.isResultsReleased());
        if (req.getQuestionIds() != null) {
            attachQuestions(exam, req.getQuestionIds());
        }
        return ResponseEntity.ok(ApiResponse.ok("Exam updated", examRepository.save(exam)));
    }

    @PostMapping("/{id}/generate-paper")
    @PreAuthorize("hasAnyRole('INSTRUCTOR','ADMIN')")
    public ResponseEntity<ApiResponse<PaperGeneratorService.GeneratedPaper>> generatePaper(
            @PathVariable String id, @RequestBody PaperGeneratorService.GeneratePaperRequest req) {
        Exam exam = getAuthorizedExam(id);
        var generated = paperGeneratorService.generate(exam.getCourseId(), req);
        exam.setQuestionIds(generated.questionIds());
        exam.setPaperSnapshot(generated.snapshots());
        exam.setTotalMarks(generated.totalMarks());
        if (req.getDurationMinutes() > 0) exam.setDurationMinutes(req.getDurationMinutes());
        exam.setPaperApproved(false);
        exam.setStatus(Exam.ExamStatus.PENDING_APPROVAL);
        examRepository.save(exam);
        return ResponseEntity.ok(ApiResponse.ok("Balanced question paper generated. Review and approve before publishing.", generated));
    }

    @PostMapping("/{id}/approve-paper")
    @PreAuthorize("hasAnyRole('INSTRUCTOR','ADMIN')")
    public ResponseEntity<ApiResponse<Exam>> approvePaper(@PathVariable String id) {
        Exam exam = getAuthorizedExam(id);
        if (exam.getPaperSnapshot().isEmpty()) {
            throw ApiException.badRequest("NO_QUESTIONS", "Cannot approve an exam with no questions.");
        }
        exam.setPaperApproved(true);
        notificationService.logAction("EXAM_PAPER_APPROVED", "EXAM", id, "Approved paper for exam: " + exam.getTitle(), null);
        return ResponseEntity.ok(ApiResponse.ok("Paper approved", examRepository.save(exam)));
    }

    @PostMapping("/{id}/publish")
    @PreAuthorize("hasAnyRole('INSTRUCTOR','ADMIN')")
    public ResponseEntity<ApiResponse<Exam>> publish(@PathVariable String id) {
        Exam exam = getAuthorizedExam(id);
        if (exam.getPaperSnapshot().isEmpty()) {
            throw ApiException.badRequest("NO_QUESTIONS", "Add questions or generate a paper before publishing.");
        }
        if (exam.getStatus() == Exam.ExamStatus.PENDING_APPROVAL && !exam.isPaperApproved()) {
            throw ApiException.badRequest("APPROVAL_REQUIRED", "Instructor approval is required before publishing a generated paper.");
        }
        exam.setPaperApproved(true);
        exam.setStatus(Exam.ExamStatus.PUBLISHED);
        exam = examRepository.save(exam);

        // Notify enrolled students
        final String examTitle = exam.getTitle();
        final String examId = exam.getId();
        enrollmentRepository.findByCourseId(exam.getCourseId()).forEach(en ->
                notificationService.notifyUser(en.getStudentId(), "New Examination Published",
                        "Exam \"" + examTitle + "\" is now available.", "EXAM", "/exams/" + examId));
        return ResponseEntity.ok(ApiResponse.ok("Exam published", exam));
    }

    @PostMapping("/{id}/release-results")
    @PreAuthorize("hasAnyRole('INSTRUCTOR','ADMIN')")
    public ResponseEntity<ApiResponse<Exam>> releaseResults(@PathVariable String id, @RequestBody Map<String, Boolean> body) {
        Exam exam = getAuthorizedExam(id);
        boolean release = body.getOrDefault("released", true);
        exam.setResultsReleased(release);
        exam = examRepository.save(exam);
        notificationService.logAction("EXAM_RESULTS_RELEASE_CHANGED", "EXAM", id,
                "Set resultsReleased=" + release + " for exam: " + exam.getTitle(), null);
        return ResponseEntity.ok(ApiResponse.ok("Results release status updated", exam));
    }

    @PostMapping("/{id}/accommodations")
    @PreAuthorize("hasAnyRole('INSTRUCTOR','ADMIN')")
    public ResponseEntity<ApiResponse<Exam>> setAccommodation(
            @PathVariable String id, @Valid @RequestBody AccommodationRequest req) {
        Exam exam = getAuthorizedExam(id);
        exam.getExtraTimeAccommodations().put(req.getStudentId(), Math.max(0, Math.min(180, req.getExtraMinutes())));
        exam = examRepository.save(exam);
        notificationService.logAction("EXAM_ACCOMMODATION_SET", "EXAM", id,
                "Configured +" + req.getExtraMinutes() + " min accommodation for student " + req.getStudentId(), null);
        return ResponseEntity.ok(ApiResponse.ok("Accommodation saved", exam));
    }

    private Exam getAuthorizedExam(String id) {
        Exam exam = examRepository.findById(id)
                .orElseThrow(() -> ApiException.notFound("Exam not found."));
        Course course = courseRepository.findById(exam.getCourseId())
                .orElseThrow(() -> ApiException.notFound("Course not found."));
        courseService.verifyOwnerOrAdmin(course);
        return exam;
    }

    private void attachQuestions(Exam exam, List<String> questionIds) {
        List<Question> questions = questionRepository.findAllById(questionIds);
        if (questions.isEmpty()) return;
        List<Exam.QuestionSnapshot> snaps = questions.stream()
                .map(q -> PaperGeneratorService.toSnapshot(q, q.getMarks()))
                .toList();
        exam.setQuestionIds(questions.stream().map(Question::getId).toList());
        exam.setPaperSnapshot(snaps);
        exam.setTotalMarks(snaps.stream().mapToDouble(Exam.QuestionSnapshot::getMarks).sum());
    }

    private void sanitizeExamForStudent(Exam exam) {
        String studentId = SecurityUtils.currentUserId();
        Integer extra = exam.getExtraTimeAccommodations() != null
                ? exam.getExtraTimeAccommodations().getOrDefault(studentId, 0) : 0;
        exam.setExtraTimeAccommodations(Map.of(studentId, extra)); // Never expose other students' accommodations
        exam.setPaperSnapshot(List.of()); // Never expose questions/answers before starting attempt
        exam.setQuestionIds(List.of());
    }

    @Data
    public static class ExamRequest {
        @NotBlank(message = "Course ID is required") private String courseId;
        @NotBlank(message = "Exam title is required") private String title;
        private String instructions;
        private int durationMinutes = 45;
        private int maxAttempts = 1;
        private Instant availableFrom;
        private Instant availableUntil;
        private boolean resultsReleased = false;
        private List<String> questionIds;
    }

    @Data
    public static class AccommodationRequest {
        @NotBlank(message = "Student ID is required") private String studentId;
        private int extraMinutes;
    }
}
