package com.learnsphere.lesson;

import com.learnsphere.common.ApiException;
import com.learnsphere.common.ApiResponse;
import com.learnsphere.common.FileStorageService;
import com.learnsphere.course.Course;
import com.learnsphere.course.CourseRepository;
import com.learnsphere.course.CourseService;
import com.learnsphere.enrollment.Enrollment;
import com.learnsphere.enrollment.EnrollmentRepository;
import com.learnsphere.enrollment.LessonProgress;
import com.learnsphere.enrollment.LessonProgressRepository;
import com.learnsphere.security.SecurityUtils;
import com.learnsphere.user.Role;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.InputStreamResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.time.Instant;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
public class LessonController {

    private final LessonRepository lessonRepository;
    private final CourseRepository courseRepository;
    private final CourseService courseService;
    private final EnrollmentRepository enrollmentRepository;
    private final LessonProgressRepository progressRepository;
    private final FileStorageService fileStorageService;

    @GetMapping("/courses/{courseId}/lessons")
    public ResponseEntity<ApiResponse<List<Lesson>>> listLessons(@PathVariable String courseId) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> ApiException.notFound("Course not found."));
        String uid = SecurityUtils.currentUserId();
        boolean isOwner = uid.equals(course.getInstructorId()) || SecurityUtils.isAdmin();
        if (!isOwner && course.getStatus() != Course.CourseStatus.PUBLISHED) {
            throw ApiException.forbidden("Course is not published.");
        }
        return ResponseEntity.ok(ApiResponse.ok(lessonRepository.findByCourseIdOrderByOrderIndexAscCreatedAtAsc(courseId)));
    }

    @PostMapping("/courses/{courseId}/lessons")
    @PreAuthorize("hasAnyRole('INSTRUCTOR','ADMIN')")
    public ResponseEntity<ApiResponse<Lesson>> createLesson(
            @PathVariable String courseId, @Valid @RequestBody LessonRequest req) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> ApiException.notFound("Course not found."));
        courseService.verifyOwnerOrAdmin(course);

        Lesson lesson = Lesson.builder()
                .courseId(courseId)
                .sectionTitle(req.getSectionTitle() == null ? "Module 1" : req.getSectionTitle())
                .title(req.getTitle().trim())
                .description(req.getDescription())
                .content(req.getContent())
                .contentType(req.getContentType() == null ? "TEXT" : req.getContentType().toUpperCase())
                .videoUrl(req.getVideoUrl())
                .resourceUrl(req.getResourceUrl())
                .orderIndex(req.getOrderIndex())
                .durationMinutes(req.getDurationMinutes() > 0 ? req.getDurationMinutes() : 15)
                .topics(req.getTopics() == null ? List.of() : req.getTopics())
                .learningObjectives(req.getLearningObjectives() == null ? List.of() : req.getLearningObjectives())
                .summary(req.getSummary())
                .exercises(req.getExercises())
                .codeExamples(req.getCodeExamples() == null ? List.of() : req.getCodeExamples())
                .quiz(req.getQuiz() == null ? List.of() : req.getQuiz())
                .build();
        lesson = lessonRepository.save(lesson);
        recalculateCourseLessonCounts(courseId);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok("Lesson created", lesson));
    }

    @PostMapping("/lessons/{id}/resource")
    @PreAuthorize("hasAnyRole('INSTRUCTOR','ADMIN')")
    public ResponseEntity<ApiResponse<Lesson>> uploadResource(
            @PathVariable String id, @RequestParam("file") MultipartFile file) {
        Lesson lesson = lessonRepository.findById(id)
                .orElseThrow(() -> ApiException.notFound("Lesson not found."));
        Course course = courseRepository.findById(lesson.getCourseId())
                .orElseThrow(() -> ApiException.notFound("Course not found."));
        courseService.verifyOwnerOrAdmin(course);

        String key = fileStorageService.store(file, "lessons");
        lesson.setStorageKey(key);
        lesson.setOriginalFilename(file.getOriginalFilename());
        lesson.setResourceUrl("/api/v1/lessons/" + id + "/resource/download");
        return ResponseEntity.ok(ApiResponse.ok("Resource uploaded", lessonRepository.save(lesson)));
    }

    @GetMapping("/lessons/{id}/resource/download")
    public ResponseEntity<InputStreamResource> downloadResource(@PathVariable String id) {
        Lesson lesson = lessonRepository.findById(id)
                .orElseThrow(() -> ApiException.notFound("Lesson not found."));
        Course course = courseRepository.findById(lesson.getCourseId())
                .orElseThrow(() -> ApiException.notFound("Course not found."));
        String uid = SecurityUtils.currentUserId();
        boolean allowed = SecurityUtils.isAdmin() || uid.equals(course.getInstructorId())
                || enrollmentRepository.existsByStudentIdAndCourseId(uid, course.getId());
        if (!allowed) {
            throw ApiException.forbidden("Enroll in the course to download lesson resources.");
        }
        if (lesson.getStorageKey() == null) {
            throw ApiException.notFound("No uploaded resource attached to this lesson.");
        }
        var stream = fileStorageService.load(lesson.getStorageKey());
        String filename = lesson.getOriginalFilename() == null ? "resource.pdf" : lesson.getOriginalFilename();
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + filename + "\"")
                .contentType(MediaType.APPLICATION_OCTET_STREAM)
                .body(new InputStreamResource(stream));
    }

    @PutMapping("/lessons/{id}")
    @PreAuthorize("hasAnyRole('INSTRUCTOR','ADMIN')")
    public ResponseEntity<ApiResponse<Lesson>> updateLesson(
            @PathVariable String id, @Valid @RequestBody LessonRequest req) {
        Lesson lesson = lessonRepository.findById(id)
                .orElseThrow(() -> ApiException.notFound("Lesson not found."));
        Course course = courseRepository.findById(lesson.getCourseId())
                .orElseThrow(() -> ApiException.notFound("Course not found."));
        courseService.verifyOwnerOrAdmin(course);
        if (req.getSectionTitle() != null) lesson.setSectionTitle(req.getSectionTitle());
        if (req.getTitle() != null && !req.getTitle().isBlank()) lesson.setTitle(req.getTitle().trim());
        if (req.getDescription() != null) lesson.setDescription(req.getDescription());
        if (req.getContent() != null) lesson.setContent(req.getContent());
        if (req.getContentType() != null) lesson.setContentType(req.getContentType().toUpperCase());
        if (req.getVideoUrl() != null) lesson.setVideoUrl(req.getVideoUrl());
        if (req.getResourceUrl() != null) lesson.setResourceUrl(req.getResourceUrl());
        lesson.setOrderIndex(req.getOrderIndex());
        if (req.getDurationMinutes() > 0) lesson.setDurationMinutes(req.getDurationMinutes());
        if (req.getTopics() != null) lesson.setTopics(req.getTopics());
        if (req.getLearningObjectives() != null) lesson.setLearningObjectives(req.getLearningObjectives());
        if (req.getSummary() != null) lesson.setSummary(req.getSummary());
        if (req.getExercises() != null) lesson.setExercises(req.getExercises());
        if (req.getCodeExamples() != null) lesson.setCodeExamples(req.getCodeExamples());
        if (req.getQuiz() != null) lesson.setQuiz(req.getQuiz());
        return ResponseEntity.ok(ApiResponse.ok("Lesson updated", lessonRepository.save(lesson)));
    }

    @DeleteMapping("/lessons/{id}")
    @PreAuthorize("hasAnyRole('INSTRUCTOR','ADMIN')")
    public ResponseEntity<ApiResponse<Void>> deleteLesson(@PathVariable String id) {
        Lesson lesson = lessonRepository.findById(id)
                .orElseThrow(() -> ApiException.notFound("Lesson not found."));
        Course course = courseRepository.findById(lesson.getCourseId())
                .orElseThrow(() -> ApiException.notFound("Course not found."));
        courseService.verifyOwnerOrAdmin(course);
        if (lesson.getStorageKey() != null) fileStorageService.delete(lesson.getStorageKey());
        lessonRepository.delete(lesson);
        recalculateCourseLessonCounts(course.getId());
        return ResponseEntity.ok(ApiResponse.ok("Lesson deleted", null));
    }

    @PostMapping("/lessons/{id}/complete")
    public ResponseEntity<ApiResponse<Map<String, Object>>> completeLesson(@PathVariable String id) {
        Lesson lesson = lessonRepository.findById(id)
                .orElseThrow(() -> ApiException.notFound("Lesson not found."));
        String studentId = SecurityUtils.currentUserId();
        Enrollment enrollment = enrollmentRepository.findByStudentIdAndCourseId(studentId, lesson.getCourseId())
                .orElseThrow(() -> ApiException.forbidden("You must be enrolled in this course to mark lessons complete."));

        LessonProgress progress = progressRepository.findByStudentIdAndLessonId(studentId, id)
                .orElseGet(() -> LessonProgress.builder()
                        .studentId(studentId)
                        .courseId(lesson.getCourseId())
                        .lessonId(id)
                        .build());
        progress.setCompleted(true);
        progress.setCompletedAt(Instant.now());
        progressRepository.save(progress);

        long total = lessonRepository.countByCourseId(lesson.getCourseId());
        long completed = progressRepository.countByStudentIdAndCourseIdAndCompletedTrue(studentId, lesson.getCourseId());
        double pct = total == 0 ? 0.0 : Math.round((completed * 1000.0) / total) / 10.0;
        enrollment.setTotalLessons((int) total);
        enrollment.setCompletedLessons((int) completed);
        enrollment.setProgressPercent(pct);
        if (total > 0 && completed >= total) {
            enrollment.setStatus("COMPLETED");
            enrollment.setCompletedAt(Instant.now());
        }
        enrollmentRepository.save(enrollment);

        return ResponseEntity.ok(ApiResponse.ok("Lesson marked complete", Map.of(
                "lessonId", id,
                "completedLessons", completed,
                "totalLessons", total,
                "progressPercent", pct
        )));
    }

    private void recalculateCourseLessonCounts(String courseId) {
        int total = (int) lessonRepository.countByCourseId(courseId);
        List<Enrollment> enrollments = enrollmentRepository.findByCourseId(courseId);
        for (Enrollment e : enrollments) {
            e.setTotalLessons(total);
            long comp = progressRepository.countByStudentIdAndCourseIdAndCompletedTrue(e.getStudentId(), courseId);
            e.setCompletedLessons((int) comp);
            e.setProgressPercent(total == 0 ? 0.0 : Math.round((comp * 1000.0) / total) / 10.0);
        }
        enrollmentRepository.saveAll(enrollments);
    }

    @Data
    public static class LessonRequest {
        private String sectionTitle;
        @NotBlank(message = "Lesson title is required")
        private String title;
        private String description;
        private String content;
        private String contentType;
        private String videoUrl;
        private String resourceUrl;
        private int orderIndex;
        private int durationMinutes;
        private List<String> topics;
        private List<String> learningObjectives;
        private String summary;
        private String exercises;
        private List<String> codeExamples;
        private List<Lesson.QuizQuestion> quiz;
    }
}
