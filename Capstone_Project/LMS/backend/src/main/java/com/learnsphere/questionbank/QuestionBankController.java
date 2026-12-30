package com.learnsphere.questionbank;

import com.learnsphere.common.ApiException;
import com.learnsphere.common.ApiResponse;
import com.learnsphere.course.Course;
import com.learnsphere.course.CourseRepository;
import com.learnsphere.course.CourseService;
import com.learnsphere.security.SecurityUtils;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/question-banks")
@PreAuthorize("hasAnyRole('INSTRUCTOR','ADMIN')")
@RequiredArgsConstructor
public class QuestionBankController {

    private final QuestionBankRepository bankRepository;
    private final QuestionRepository questionRepository;
    private final CourseRepository courseRepository;
    private final CourseService courseService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<QuestionBank>>> listBanks(@RequestParam(required = false) String courseId) {
        if (courseId != null && !courseId.isBlank()) {
            Course course = courseRepository.findById(courseId)
                    .orElseThrow(() -> ApiException.notFound("Course not found."));
            courseService.verifyOwnerOrAdmin(course);
            return ResponseEntity.ok(ApiResponse.ok(bankRepository.findByCourseId(courseId)));
        }
        if (SecurityUtils.isAdmin()) {
            return ResponseEntity.ok(ApiResponse.ok(bankRepository.findAll()));
        }
        return ResponseEntity.ok(ApiResponse.ok(bankRepository.findByCreatedBy(SecurityUtils.currentUserId())));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<QuestionBank>> createBank(@Valid @RequestBody BankRequest req) {
        Course course = courseRepository.findById(req.getCourseId())
                .orElseThrow(() -> ApiException.notFound("Course not found."));
        courseService.verifyOwnerOrAdmin(course);
        QuestionBank bank = QuestionBank.builder()
                .name(req.getName().trim())
                .description(req.getDescription())
                .courseId(req.getCourseId())
                .createdBy(SecurityUtils.currentUserId())
                .topics(req.getTopics() == null ? List.of() : req.getTopics())
                .build();
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok("Question bank created", bankRepository.save(bank)));
    }

    @GetMapping("/{bankId}/questions")
    public ResponseEntity<ApiResponse<List<Question>>> listQuestions(@PathVariable String bankId) {
        QuestionBank bank = bankRepository.findById(bankId)
                .orElseThrow(() -> ApiException.notFound("Question bank not found."));
        Course course = courseRepository.findById(bank.getCourseId())
                .orElseThrow(() -> ApiException.notFound("Course not found."));
        courseService.verifyOwnerOrAdmin(course);
        return ResponseEntity.ok(ApiResponse.ok(questionRepository.findByBankId(bankId)));
    }

    @GetMapping("/courses/{courseId}/questions")
    public ResponseEntity<ApiResponse<List<Question>>> listByCourse(@PathVariable String courseId) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> ApiException.notFound("Course not found."));
        courseService.verifyOwnerOrAdmin(course);
        return ResponseEntity.ok(ApiResponse.ok(questionRepository.findByCourseId(courseId)));
    }

    @PostMapping("/questions")
    public ResponseEntity<ApiResponse<Question>> createQuestion(@Valid @RequestBody QuestionRequest req) {
        Course course = courseRepository.findById(req.getCourseId())
                .orElseThrow(() -> ApiException.notFound("Course not found."));
        courseService.verifyOwnerOrAdmin(course);

        Question q = Question.builder()
                .bankId(req.getBankId())
                .courseId(req.getCourseId())
                .topic(req.getTopic().trim())
                .type(req.getType())
                .difficulty(req.getDifficulty())
                .text(req.getText().trim())
                .options(req.getOptions() == null ? List.of() : req.getOptions())
                .correctAnswers(req.getCorrectAnswers() == null ? List.of() : req.getCorrectAnswers())
                .marks(req.getMarks() > 0 ? req.getMarks() : 1.0)
                .explanation(req.getExplanation())
                .starterCode(req.getStarterCode())
                .language(req.getLanguage())
                .testCases(req.getTestCases() == null ? List.of() : req.getTestCases())
                .createdBy(SecurityUtils.currentUserId())
                .build();
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok("Question added", questionRepository.save(q)));
    }

    @PutMapping("/questions/{id}")
    public ResponseEntity<ApiResponse<Question>> updateQuestion(@PathVariable String id, @Valid @RequestBody QuestionRequest req) {
        Question q = questionRepository.findById(id)
                .orElseThrow(() -> ApiException.notFound("Question not found."));
        Course course = courseRepository.findById(q.getCourseId())
                .orElseThrow(() -> ApiException.notFound("Course not found."));
        courseService.verifyOwnerOrAdmin(course);

        q.setTopic(req.getTopic().trim());
        q.setType(req.getType());
        q.setDifficulty(req.getDifficulty());
        q.setText(req.getText().trim());
        q.setOptions(req.getOptions() == null ? List.of() : req.getOptions());
        q.setCorrectAnswers(req.getCorrectAnswers() == null ? List.of() : req.getCorrectAnswers());
        if (req.getMarks() > 0) q.setMarks(req.getMarks());
        q.setExplanation(req.getExplanation());
        q.setStarterCode(req.getStarterCode());
        q.setLanguage(req.getLanguage());
        if (req.getTestCases() != null) q.setTestCases(req.getTestCases());
        return ResponseEntity.ok(ApiResponse.ok("Question updated", questionRepository.save(q)));
    }

    @DeleteMapping("/questions/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteQuestion(@PathVariable String id) {
        Question q = questionRepository.findById(id)
                .orElseThrow(() -> ApiException.notFound("Question not found."));
        Course course = courseRepository.findById(q.getCourseId())
                .orElseThrow(() -> ApiException.notFound("Course not found."));
        courseService.verifyOwnerOrAdmin(course);
        questionRepository.delete(q);
        return ResponseEntity.ok(ApiResponse.ok("Question deleted", null));
    }

    @Data
    public static class BankRequest {
        @NotBlank(message = "Bank name is required") private String name;
        private String description;
        @NotBlank(message = "Course ID is required") private String courseId;
        private List<String> topics;
    }

    @Data
    public static class QuestionRequest {
        private String bankId;
        @NotBlank(message = "Course ID is required") private String courseId;
        @NotBlank(message = "Topic is required") private String topic;
        @NotNull(message = "Question type is required") private Question.QuestionType type;
        @NotNull(message = "Difficulty is required") private Question.Difficulty difficulty;
        @NotBlank(message = "Question text is required") private String text;
        private List<String> options;
        private List<String> correctAnswers;
        private double marks = 1.0;
        private String explanation;
        private String starterCode;
        private String language;
        private List<Question.TestCase> testCases;
    }
}
