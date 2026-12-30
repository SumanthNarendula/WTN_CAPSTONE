package com.learnsphere.course;

import com.learnsphere.common.ApiResponse;
import com.learnsphere.common.PageResponse;
import com.learnsphere.enrollment.Enrollment;
import com.learnsphere.enrollment.EnrollmentRepository;
import com.learnsphere.enrollment.LessonProgress;
import com.learnsphere.enrollment.LessonProgressRepository;
import com.learnsphere.lesson.LessonRepository;
import com.learnsphere.security.SecurityUtils;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/courses")
@RequiredArgsConstructor
public class CourseController {

    private final CourseService courseService;
    private final EnrollmentRepository enrollmentRepository;
    private final LessonProgressRepository progressRepository;
    private final LessonRepository lessonRepository;

    @GetMapping
    public ResponseEntity<ApiResponse<PageResponse<Course>>> list(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String category,
            @RequestParam(defaultValue = "false") boolean mine,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size) {
        return ResponseEntity.ok(ApiResponse.ok(courseService.browse(q, category, mine, page, size)));
    }

    @GetMapping("/my-courses")
    public ResponseEntity<ApiResponse<List<Enrollment>>> myCourses() {
        return ResponseEntity.ok(ApiResponse.ok(enrollmentRepository.findByStudentId(SecurityUtils.currentUserId())));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<Course>> get(@PathVariable String id) {
        return ResponseEntity.ok(ApiResponse.ok(courseService.getById(id)));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('INSTRUCTOR','ADMIN')")
    public ResponseEntity<ApiResponse<Course>> create(@Valid @RequestBody CourseService.CourseRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Course created", courseService.create(req)));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('INSTRUCTOR','ADMIN')")
    public ResponseEntity<ApiResponse<Course>> updatePut(@PathVariable String id, @Valid @RequestBody CourseService.CourseRequest req) {
        return ResponseEntity.ok(ApiResponse.ok("Course updated", courseService.update(id, req)));
    }

    @PatchMapping("/{id}")
    @PreAuthorize("hasAnyRole('INSTRUCTOR','ADMIN')")
    public ResponseEntity<ApiResponse<Course>> updatePatch(@PathVariable String id, @RequestBody CourseService.CourseRequest req) {
        return ResponseEntity.ok(ApiResponse.ok("Course updated", courseService.update(id, req)));
    }

    @PostMapping("/{id}/publish")
    @PreAuthorize("hasAnyRole('INSTRUCTOR','ADMIN')")
    public ResponseEntity<ApiResponse<Course>> publish(@PathVariable String id) {
        return ResponseEntity.ok(ApiResponse.ok("Course published", courseService.publish(id)));
    }

    @PostMapping("/{id}/archive")
    @PreAuthorize("hasAnyRole('INSTRUCTOR','ADMIN')")
    public ResponseEntity<ApiResponse<Course>> archive(@PathVariable String id) {
        return ResponseEntity.ok(ApiResponse.ok("Course archived", courseService.archive(id)));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('INSTRUCTOR','ADMIN')")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable String id) {
        courseService.delete(id);
        return ResponseEntity.ok(ApiResponse.ok("Course deleted", null));
    }

    @PostMapping("/{id}/enroll")
    public ResponseEntity<ApiResponse<Enrollment>> enroll(@PathVariable String id) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Enrolled successfully", courseService.enroll(id)));
    }

    @GetMapping("/{id}/progress")
    public ResponseEntity<ApiResponse<Map<String, Object>>> progress(@PathVariable String id) {
        String studentId = SecurityUtils.currentUserId();
        var enrollment = enrollmentRepository.findByStudentIdAndCourseId(studentId, id).orElse(null);
        List<LessonProgress> records = progressRepository.findByStudentIdAndCourseId(studentId, id);
        long total = lessonRepository.countByCourseId(id);
        long completed = records.stream().filter(LessonProgress::isCompleted).count();
        double pct = total == 0 ? 0.0 : Math.round((completed * 1000.0) / total) / 10.0;
        List<String> completedLessonIds = records.stream()
                .filter(LessonProgress::isCompleted)
                .map(LessonProgress::getLessonId)
                .toList();
        return ResponseEntity.ok(ApiResponse.ok(Map.of(
                "courseId", id,
                "enrolled", enrollment != null,
                "totalLessons", total,
                "completedLessons", completed,
                "progressPercent", pct,
                "completedLessonIds", completedLessonIds
        )));
    }

    @GetMapping("/{id}/enrollments")
    @PreAuthorize("hasAnyRole('INSTRUCTOR','ADMIN')")
    public ResponseEntity<ApiResponse<List<Enrollment>>> courseEnrollments(@PathVariable String id) {
        Course course = courseService.getById(id);
        courseService.verifyOwnerOrAdmin(course);
        return ResponseEntity.ok(ApiResponse.ok(enrollmentRepository.findByCourseId(id)));
    }
}
