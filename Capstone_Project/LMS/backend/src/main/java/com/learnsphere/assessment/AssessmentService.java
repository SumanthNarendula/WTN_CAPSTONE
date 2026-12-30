package com.learnsphere.assessment;

import com.learnsphere.common.ApiException;
import com.learnsphere.course.Course;
import com.learnsphere.course.CourseRepository;
import com.learnsphere.course.CourseService;
import com.learnsphere.enrollment.EnrollmentRepository;
import com.learnsphere.exam.Exam;
import com.learnsphere.exam.ExamRepository;
import com.learnsphere.exam.PaperGeneratorService;
import com.learnsphere.security.SecurityUtils;
import com.learnsphere.user.NotificationService;
import com.learnsphere.user.Role;
import com.learnsphere.user.User;
import com.learnsphere.user.UserRepository;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.*;

@Service
@RequiredArgsConstructor
public class AssessmentService {

    private final ExamRepository examRepository;
    private final ExamAttemptRepository attemptRepository;
    private final StudentAnswerRepository answerRepository;
    private final ExamResultRepository resultRepository;
    private final EnrollmentRepository enrollmentRepository;
    private final CourseRepository courseRepository;
    private final CourseService courseService;
    private final NotificationService notificationService;
    private final UserRepository userRepository;

    public AttemptView startAttempt(String examId) {
        var user = SecurityUtils.currentUser();
        Exam exam = examRepository.findById(examId)
                .orElseThrow(() -> ApiException.notFound("Exam not found."));
        if (exam.getStatus() != Exam.ExamStatus.PUBLISHED) {
            throw ApiException.forbidden("This examination is not currently published.");
        }
        if (!enrollmentRepository.existsByStudentIdAndCourseId(user.getId(), exam.getCourseId())) {
            throw ApiException.forbidden("You must be enrolled in this course to attempt this examination.");
        }
        Instant now = Instant.now();
        if (exam.getAvailableFrom() != null && now.isBefore(exam.getAvailableFrom())) {
            throw ApiException.badRequest("EXAM_NOT_STARTED", "This examination window has not opened yet.");
        }
        if (exam.getAvailableUntil() != null && now.isAfter(exam.getAvailableUntil())) {
            throw ApiException.badRequest("EXAM_CLOSED", "This examination window has closed.");
        }

        // Resume existing in-progress attempt if present
        List<ExamAttempt> existing = attemptRepository.findByExamIdAndStudentId(examId, user.getId());
        for (ExamAttempt a : existing) {
            if ("IN_PROGRESS".equals(a.getStatus())) {
                if (now.isAfter(a.getDeadlineAt())) {
                    finalizeAttempt(a, true);
                    throw ApiException.badRequest("ATTEMPT_EXPIRED", "Your previous attempt expired and has been auto-submitted.");
                }
                return toStudentView(a, answerRepository.findByAttemptId(a.getId()));
            }
        }
        if (existing.size() >= exam.getMaxAttempts()) {
            throw ApiException.conflict("You have already used the maximum allowed attempts (" + exam.getMaxAttempts() + ").");
        }

        int extraMin = exam.getExtraTimeAccommodations() != null
                ? exam.getExtraTimeAccommodations().getOrDefault(user.getId(), 0) : 0;
        Instant deadline = now.plus(exam.getDurationMinutes() + extraMin, ChronoUnit.MINUTES);

        // Preserve immutable snapshot of questions for this attempt
        ExamAttempt attempt = ExamAttempt.builder()
                .examId(exam.getId())
                .examTitle(exam.getTitle())
                .courseId(exam.getCourseId())
                .studentId(user.getId())
                .startedAt(now)
                .deadlineAt(deadline)
                .extraMinutesApplied(extraMin)
                .status("IN_PROGRESS")
                .questionsSnapshot(new ArrayList<>(exam.getPaperSnapshot()))
                .build();
        attempt = attemptRepository.save(attempt);
        return toStudentView(attempt, List.of());
    }

    public AttemptView getAttempt(String attemptId) {
        ExamAttempt attempt = attemptRepository.findById(attemptId)
                .orElseThrow(() -> ApiException.notFound("Attempt not found."));
        verifyAttemptAccess(attempt);
        if ("IN_PROGRESS".equals(attempt.getStatus()) && Instant.now().isAfter(attempt.getDeadlineAt())) {
            finalizeAttempt(attempt, true);
        }
        return toStudentView(attempt, answerRepository.findByAttemptId(attemptId));
    }

    public StudentAnswer saveAnswer(String attemptId, AnswerRequest req) {
        ExamAttempt attempt = attemptRepository.findById(attemptId)
                .orElseThrow(() -> ApiException.notFound("Attempt not found."));
        if (!attempt.getStudentId().equals(SecurityUtils.currentUserId())) {
            throw ApiException.forbidden("You cannot modify another student's exam attempt.");
        }
        if (!"IN_PROGRESS".equals(attempt.getStatus())) {
            throw ApiException.badRequest("ATTEMPT_CLOSED", "This attempt has already been submitted.");
        }
        if (Instant.now().isAfter(attempt.getDeadlineAt())) {
            finalizeAttempt(attempt, true);
            throw ApiException.badRequest("ATTEMPT_EXPIRED", "Exam time expired; your attempt was auto-submitted.");
        }

        boolean validQuestion = attempt.getQuestionsSnapshot().stream()
                .anyMatch(q -> q.getQuestionId().equals(req.getQuestionId()));
        if (!validQuestion) {
            throw ApiException.badRequest("INVALID_QUESTION", "Question does not belong to this attempt.");
        }

        StudentAnswer answer = answerRepository.findByAttemptIdAndQuestionId(attemptId, req.getQuestionId())
                .orElseGet(() -> StudentAnswer.builder()
                        .attemptId(attemptId)
                        .questionId(req.getQuestionId())
                        .studentId(attempt.getStudentId())
                        .build());
        answer.setSelectedOptions(req.getSelectedOptions() == null ? List.of() : req.getSelectedOptions());
        answer.setTextAnswer(req.getTextAnswer());
        answer.setCodeAnswer(req.getCodeAnswer());
        return answerRepository.save(answer);
    }

    public ExamResult submitAttempt(String attemptId) {
        ExamAttempt attempt = attemptRepository.findById(attemptId)
                .orElseThrow(() -> ApiException.notFound("Attempt not found."));
        if (!attempt.getStudentId().equals(SecurityUtils.currentUserId())) {
            throw ApiException.forbidden("You cannot submit another student's exam attempt.");
        }
        if (!"IN_PROGRESS".equals(attempt.getStatus())) {
            return resultRepository.findByAttemptId(attemptId)
                    .orElseThrow(() -> ApiException.conflict("Attempt already submitted."));
        }
        boolean expired = Instant.now().isAfter(attempt.getDeadlineAt());
        return finalizeAttempt(attempt, expired);
    }

    public ExamResult finalizeAttempt(ExamAttempt attempt, boolean autoSubmitted) {
        var existing = resultRepository.findByAttemptId(attempt.getId());
        if (existing.isPresent()) return existing.get();

        Exam exam = examRepository.findById(attempt.getExamId()).orElse(null);
        List<StudentAnswer> answers = answerRepository.findByAttemptId(attempt.getId());
        Map<String, StudentAnswer> answerMap = new HashMap<>();
        answers.forEach(a -> answerMap.put(a.getQuestionId(), a));

        double totalMarks = 0;
        double obtainedMarks = 0;
        boolean pendingManual = false;
        Map<String, double[]> topicTotals = new HashMap<>(); // [obtained, total]

        for (Exam.QuestionSnapshot q : attempt.getQuestionsSnapshot()) {
            totalMarks += q.getMarks();
            double[] t = topicTotals.computeIfAbsent(q.getTopic() == null ? "General" : q.getTopic(), k -> new double[2]);
            t[1] += q.getMarks();

            StudentAnswer ans = answerMap.get(q.getQuestionId());
            if ("DESCRIPTIVE".equals(q.getType()) || "CODING".equals(q.getType())) {
                pendingManual = true;
                if (ans != null && ans.isManuallyGraded() && ans.getMarksAwarded() != null) {
                    obtainedMarks += ans.getMarksAwarded();
                    t[0] += ans.getMarksAwarded();
                }
            } else {
                boolean correct = isObjectiveCorrect(q.getCorrectAnswers(), ans == null ? List.of() : ans.getSelectedOptions());
                double awarded = correct ? q.getMarks() : 0.0;
                obtainedMarks += awarded;
                t[0] += awarded;
                if (ans != null) {
                    ans.setIsCorrect(correct);
                    ans.setMarksAwarded(awarded);
                    answerRepository.save(ans);
                }
            }
        }

        Map<String, Double> topicScores = new HashMap<>();
        topicTotals.forEach((topic, vals) ->
                topicScores.put(topic, vals[1] == 0 ? 0.0 : Math.round((vals[0] * 1000.0) / vals[1]) / 10.0));

        double pct = totalMarks == 0 ? 0.0 : Math.round((obtainedMarks * 1000.0) / totalMarks) / 10.0;
        attempt.setSubmittedAt(Instant.now());
        attempt.setStatus(autoSubmitted ? "AUTO_SUBMITTED" : (pendingManual ? "SUBMITTED" : "EVALUATED"));
        attemptRepository.save(attempt);

        boolean released = exam != null && exam.isResultsReleased();
        String studentName = SecurityUtils.currentUser().getId().equals(attempt.getStudentId())
                ? SecurityUtils.currentUser().getFullName() : attempt.getStudentId();

        ExamResult result = ExamResult.builder()
                .attemptId(attempt.getId())
                .examId(attempt.getExamId())
                .examTitle(attempt.getExamTitle())
                .courseId(attempt.getCourseId())
                .studentId(attempt.getStudentId())
                .studentName(studentName)
                .totalMarks(round2(totalMarks))
                .obtainedMarks(round2(obtainedMarks))
                .percentage(pct)
                .pendingManualReview(pendingManual)
                .released(released)
                .topicScores(topicScores)
                .grade(computeGrade(pct))
                .build();
        result = resultRepository.save(result);

        notificationService.notifyUser(attempt.getStudentId(),
                autoSubmitted ? "Exam Auto-Submitted" : "Exam Submitted",
                "Your attempt for \"" + attempt.getExamTitle() + "\" has been recorded.",
                "RESULT", "/exams");
        return result;
    }

    public Map<String, Object> getResultView(String attemptId) {
        ExamAttempt attempt = attemptRepository.findById(attemptId)
                .orElseThrow(() -> ApiException.notFound("Attempt not found."));
        verifyAttemptAccess(attempt);
        Exam exam = examRepository.findById(attempt.getExamId())
                .orElseThrow(() -> ApiException.notFound("Exam not found."));
        ExamResult result = resultRepository.findByAttemptId(attemptId)
                .orElseThrow(() -> ApiException.notFound("Result not available yet."));

        var user = SecurityUtils.currentUser();
        boolean canSeeAnswers = user.getRole() != Role.STUDENT || exam.isResultsReleased();
        if (user.getRole() == Role.STUDENT && !exam.isResultsReleased()) {
            return Map.of(
                    "attemptId", attemptId,
                    "examTitle", attempt.getExamTitle(),
                    "status", attempt.getStatus(),
                    "resultsReleased", false,
                    "message", "Your submission is recorded. Results and explanations will be visible once released by your instructor."
            );
        }
        return Map.of(
                "result", result,
                "resultsReleased", true,
                "canSeeAnswers", canSeeAnswers,
                "answers", answerRepository.findByAttemptId(attemptId),
                "questions", canSeeAnswers ? attempt.getQuestionsSnapshot() : List.of()
        );
    }

    public List<SubmissionView> getSubmissions(String examId) {
        Exam exam = examRepository.findById(examId)
                .orElseThrow(() -> ApiException.notFound("Exam not found."));
        Course course = courseRepository.findById(exam.getCourseId())
                .orElseThrow(() -> ApiException.notFound("Course not found."));
        courseService.verifyOwnerOrAdmin(course);
        return attemptRepository.findByExamIdOrderByCreatedAtDesc(examId).stream()
                .map(attempt -> toSubmission(attempt, exam, studentOf(attempt), resultOf(attempt.getId())))
                .toList();
    }

    public SubmissionView getSubmission(String attemptId) {
        ExamAttempt attempt = attemptRepository.findById(attemptId)
                .orElseThrow(() -> ApiException.notFound("Attempt not found."));
        Exam exam = examRepository.findById(attempt.getExamId())
                .orElseThrow(() -> ApiException.notFound("Exam not found."));
        Course course = courseRepository.findById(attempt.getCourseId())
                .orElseThrow(() -> ApiException.notFound("Course not found."));
        courseService.verifyOwnerOrAdmin(course);
        return toSubmission(attempt, exam, studentOf(attempt), resultOf(attemptId));
    }

    private User studentOf(ExamAttempt attempt) {
        return userRepository.findById(attempt.getStudentId()).orElse(null);
    }

    private ExamResult resultOf(String attemptId) {
        return resultRepository.findByAttemptId(attemptId).orElse(null);
    }

    private SubmissionView toSubmission(ExamAttempt attempt, Exam exam, User student, ExamResult result) {
        List<StudentAnswer> answers = answerRepository.findByAttemptId(attempt.getId());
        Map<String, StudentAnswer> byQuestion = new HashMap<>();
        answers.forEach(a -> byQuestion.put(a.getQuestionId(), a));

        List<SubmissionAnswer> mapped = attempt.getQuestionsSnapshot().stream().map(q -> {
            StudentAnswer ans = byQuestion.get(q.getQuestionId());
            return SubmissionAnswer.builder()
                    .questionId(q.getQuestionId())
                    .type(q.getType())
                    .difficulty(q.getDifficulty())
                    .topic(q.getTopic())
                    .text(q.getText())
                    .options(q.getOptions())
                    .correctAnswers(q.getCorrectAnswers())
                    .marks(q.getMarks())
                    .selectedOptions(ans == null ? List.of() : ans.getSelectedOptions())
                    .textAnswer(ans == null ? null : ans.getTextAnswer())
                    .codeAnswer(ans == null ? null : ans.getCodeAnswer())
                    .marksAwarded(ans == null ? null : ans.getMarksAwarded())
                    .isCorrect(ans == null ? null : ans.getIsCorrect())
                    .instructorFeedback(ans == null ? null : ans.getInstructorFeedback())
                    .manuallyGraded(ans != null && ans.isManuallyGraded())
                    .build();
        }).toList();

        double total = result != null ? result.getTotalMarks()
                : mapped.stream().mapToDouble(SubmissionAnswer::getMarks).sum();
        double obtained = result != null ? result.getObtainedMarks()
                : mapped.stream().mapToDouble(a -> a.getMarksAwarded() == null ? 0.0 : a.getMarksAwarded()).sum();
        double percentage = result != null ? result.getPercentage()
                : (total == 0 ? 0.0 : Math.round((obtained * 1000.0) / total) / 10.0);
        boolean pending = result != null && result.isPendingManualReview();
        if (result == null) {
            pending = mapped.stream().anyMatch(a -> a.getMarksAwarded() == null
                    && ("DESCRIPTIVE".equals(a.getType()) || "CODING".equals(a.getType())));
        }
        String grade = result != null ? result.getGrade() : computeGrade(percentage);

        return SubmissionView.builder()
                .attemptId(attempt.getId())
                .examId(attempt.getExamId())
                .examTitle(attempt.getExamTitle() != null ? attempt.getExamTitle() : exam.getTitle())
                .courseId(attempt.getCourseId())
                .student(SubmissionStudent.builder()
                        .id(student != null ? student.getId() : attempt.getStudentId())
                        .name(student != null ? student.getFullName() : "Unknown student")
                        .email(student != null ? student.getEmail() : "")
                        .build())
                .status(attempt.getStatus())
                .startedAt(attempt.getStartedAt())
                .submittedAt(attempt.getSubmittedAt())
                .totalMarks(round2(total))
                .obtainedMarks(round2(obtained))
                .percentage(percentage)
                .grade(grade)
                .pendingManualReview(pending)
                .released(exam.isResultsReleased())
                .answers(mapped)
                .build();
    }

    public ExamResult gradeDescriptive(String attemptId, GradeRequest req) {
        ExamAttempt attempt = attemptRepository.findById(attemptId)
                .orElseThrow(() -> ApiException.notFound("Attempt not found."));
        Course course = courseRepository.findById(attempt.getCourseId())
                .orElseThrow(() -> ApiException.notFound("Course not found."));
        courseService.verifyOwnerOrAdmin(course);

        StudentAnswer ans = answerRepository.findByAttemptIdAndQuestionId(attemptId, req.getQuestionId())
                .orElseGet(() -> StudentAnswer.builder()
                        .attemptId(attemptId)
                        .questionId(req.getQuestionId())
                        .studentId(attempt.getStudentId())
                        .build());
        ans.setMarksAwarded(req.getMarksAwarded());
        ans.setInstructorFeedback(req.getFeedback());
        ans.setManuallyGraded(true);
        answerRepository.save(ans);

        // Recalculate total result
        List<StudentAnswer> allAnswers = answerRepository.findByAttemptId(attemptId);
        Map<String, StudentAnswer> map = new HashMap<>();
        allAnswers.forEach(a -> map.put(a.getQuestionId(), a));
        double total = 0, obtained = 0;
        boolean stillPending = false;
        Map<String, double[]> topicTotals = new HashMap<>();
        for (Exam.QuestionSnapshot q : attempt.getQuestionsSnapshot()) {
            total += q.getMarks();
            double[] t = topicTotals.computeIfAbsent(q.getTopic() == null ? "General" : q.getTopic(), k -> new double[2]);
            t[1] += q.getMarks();
            StudentAnswer a = map.get(q.getQuestionId());
            if ("DESCRIPTIVE".equals(q.getType()) || "CODING".equals(q.getType())) {
                if (a != null && a.isManuallyGraded() && a.getMarksAwarded() != null) {
                    obtained += a.getMarksAwarded();
                    t[0] += a.getMarksAwarded();
                } else {
                    stillPending = true;
                }
            } else if (a != null && a.getMarksAwarded() != null) {
                obtained += a.getMarksAwarded();
                t[0] += a.getMarksAwarded();
            }
        }
        ExamResult result = resultRepository.findByAttemptId(attemptId)
                .orElseThrow(() -> ApiException.notFound("Result not found."));
        result.setObtainedMarks(round2(obtained));
        result.setTotalMarks(round2(total));
        double pct = total == 0 ? 0.0 : Math.round((obtained * 1000.0) / total) / 10.0;
        result.setPercentage(pct);
        result.setGrade(computeGrade(pct));
        result.setPendingManualReview(stillPending);
        Map<String, Double> topicScores = new HashMap<>();
        topicTotals.forEach((k, v) -> topicScores.put(k, v[1] == 0 ? 0.0 : Math.round((v[0] * 1000.0) / v[1]) / 10.0));
        result.setTopicScores(topicScores);
        if (!stillPending) {
            attempt.setStatus("EVALUATED");
            attemptRepository.save(attempt);
        }
        return resultRepository.save(result);
    }

    private void verifyAttemptAccess(ExamAttempt attempt) {
        var user = SecurityUtils.currentUser();
        if (user.getRole() == Role.ADMIN) return;
        if (user.getRole() == Role.STUDENT && attempt.getStudentId().equals(user.getId())) return;
        if (user.getRole() == Role.INSTRUCTOR) {
            Course course = courseRepository.findById(attempt.getCourseId()).orElse(null);
            if (course != null && user.getId().equals(course.getInstructorId())) return;
        }
        throw ApiException.forbidden("You do not have permission to access this exam attempt.");
    }

    private boolean isObjectiveCorrect(List<String> expected, List<String> actual) {
        if (expected == null || expected.isEmpty()) return false;
        Set<String> e = new HashSet<>();
        expected.forEach(s -> e.add(s.trim().toLowerCase()));
        Set<String> a = new HashSet<>();
        if (actual != null) actual.forEach(s -> a.add(s.trim().toLowerCase()));
        return e.equals(a);
    }

    private String computeGrade(double pct) {
        if (pct >= 90) return "A+";
        if (pct >= 80) return "A";
        if (pct >= 70) return "B+";
        if (pct >= 60) return "B";
        if (pct >= 50) return "C";
        if (pct >= 40) return "D";
        return "F";
    }

    private double round2(double v) {
        return Math.round(v * 100.0) / 100.0;
    }

    private AttemptView toStudentView(ExamAttempt a, List<StudentAnswer> answers) {
        // NEVER include correctAnswers or explanations during an active attempt
        List<Exam.QuestionSnapshot> sanitized = a.getQuestionsSnapshot().stream()
                .map(PaperGeneratorService::stripAnswers)
                .toList();
        return new AttemptView(a.getId(), a.getExamId(), a.getExamTitle(), a.getCourseId(),
                a.getStartedAt(), a.getDeadlineAt(), a.getSubmittedAt(),
                a.getExtraMinutesApplied(), a.getStatus(), sanitized, answers);
    }

    public record AttemptView(
            String id, String examId, String examTitle, String courseId,
            Instant startedAt, Instant deadlineAt, Instant submittedAt,
            int extraMinutesApplied, String status,
            List<Exam.QuestionSnapshot> questions, List<StudentAnswer> savedAnswers
    ) {}

    @Data
    public static class AnswerRequest {
        private String questionId;
        private List<String> selectedOptions;
        private String textAnswer;
        private String codeAnswer;
    }

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class SubmissionStudent {
        private String id;
        private String name;
        private String email;
    }

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class SubmissionAnswer {
        private String questionId;
        private String type;
        private String difficulty;
        private String topic;
        private String text;
        private List<String> options;
        private List<String> correctAnswers;
        private double marks;
        private List<String> selectedOptions;
        private String textAnswer;
        private String codeAnswer;
        private Double marksAwarded;
        private Boolean isCorrect;
        private String instructorFeedback;
        private boolean manuallyGraded;
    }

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class SubmissionView {
        private String attemptId;
        private String examId;
        private String examTitle;
        private String courseId;
        private SubmissionStudent student;
        private String status;
        private Instant startedAt;
        private Instant submittedAt;
        private double totalMarks;
        private double obtainedMarks;
        private double percentage;
        private String grade;
        private boolean pendingManualReview;
        private boolean released;
        private List<SubmissionAnswer> answers;
    }

    @Data
    public static class GradeRequest {
        private String questionId;
        private double marksAwarded;
        private String feedback;
    }
}
