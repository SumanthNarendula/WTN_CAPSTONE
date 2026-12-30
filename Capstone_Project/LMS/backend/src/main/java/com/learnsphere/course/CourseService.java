package com.learnsphere.course;

import com.learnsphere.common.ApiException;
import com.learnsphere.common.PageResponse;
import com.learnsphere.enrollment.Enrollment;
import com.learnsphere.enrollment.EnrollmentRepository;
import com.learnsphere.lesson.LessonRepository;
import com.learnsphere.security.SecurityUtils;
import com.learnsphere.user.NotificationService;
import com.learnsphere.user.Role;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class CourseService {

    private final CourseRepository courseRepository;
    private final LessonRepository lessonRepository;
    private final EnrollmentRepository enrollmentRepository;
    private final NotificationService notificationService;

    public PageResponse<Course> browse(String q, String category, boolean mineOnly, int page, int size) {
        PageRequest pr = PageRequest.of(page, Math.min(size, 50), Sort.by(Sort.Direction.DESC, "createdAt"));
        if (mineOnly) {
            String uid = SecurityUtils.currentUserId();
            if (SecurityUtils.isAdmin()) {
                return PageResponse.from(courseRepository.findAll(pr));
            }
            return PageResponse.from(courseRepository.findByInstructorId(uid, pr));
        }
        Page<Course> result;
        if (q != null && !q.isBlank()) {
            result = courseRepository.findByStatusAndTitleContainingIgnoreCase(Course.CourseStatus.PUBLISHED, q.trim(), pr);
        } else if (category != null && !category.isBlank()) {
            result = courseRepository.findByStatusAndCategoryIgnoreCase(Course.CourseStatus.PUBLISHED, category.trim(), pr);
        } else {
            result = courseRepository.findByStatus(Course.CourseStatus.PUBLISHED, pr);
        }
        return PageResponse.from(result);
    }

    public Course getById(String id) {
        Course course = courseRepository.findById(id)
                .orElseThrow(() -> ApiException.notFound("Course not found."));
        if (course.getStatus() != Course.CourseStatus.PUBLISHED) {
            try {
                verifyOwnerOrAdmin(course);
            } catch (ApiException e) {
                throw ApiException.forbidden("This course is not published yet.");
            }
        }
        return course;
    }

    public Course create(CourseRequest req) {
        var user = SecurityUtils.currentUser();
        if (user.getRole() == Role.STUDENT) {
            throw ApiException.forbidden("Only instructors or administrators can create courses.");
        }
        Course course = Course.builder()
                .title(req.getTitle().trim())
                .code(req.getCode())
                .description(req.getDescription())
                .category(req.getCategory() == null ? "Computer Science" : req.getCategory())
                .level(req.getLevel() == null ? "BEGINNER" : req.getLevel().toUpperCase())
                .thumbnailUrl(req.getThumbnailUrl())
                .instructorId(user.getId())
                .instructorName(user.getFullName())
                .status(Course.CourseStatus.DRAFT)
                .tags(req.getTags() == null ? List.of() : req.getTags())
                .learningOutcomes(req.getLearningOutcomes() == null ? List.of() : req.getLearningOutcomes())
                .sections(req.getSections() == null ? List.of() : req.getSections())
                .estimatedHours(req.getEstimatedHours() > 0 ? req.getEstimatedHours() : 10)
                .build();
        course = courseRepository.save(course);
        notificationService.logAction("COURSE_CREATED", "COURSE", course.getId(), "Created course: " + course.getTitle(), null);
        return course;
    }

    public Course update(String id, CourseRequest req) {
        Course course = courseRepository.findById(id)
                .orElseThrow(() -> ApiException.notFound("Course not found."));
        verifyOwnerOrAdmin(course);
        if (req.getTitle() != null && !req.getTitle().isBlank()) course.setTitle(req.getTitle().trim());
        if (req.getCode() != null) course.setCode(req.getCode());
        if (req.getDescription() != null) course.setDescription(req.getDescription());
        if (req.getCategory() != null) course.setCategory(req.getCategory());
        if (req.getLevel() != null) course.setLevel(req.getLevel().toUpperCase());
        if (req.getThumbnailUrl() != null) course.setThumbnailUrl(req.getThumbnailUrl());
        if (req.getTags() != null) course.setTags(req.getTags());
        if (req.getLearningOutcomes() != null) course.setLearningOutcomes(req.getLearningOutcomes());
        if (req.getSections() != null) course.setSections(req.getSections());
        if (req.getEstimatedHours() > 0) course.setEstimatedHours(req.getEstimatedHours());
        return courseRepository.save(course);
    }

    public Course publish(String id) {
        Course course = courseRepository.findById(id)
                .orElseThrow(() -> ApiException.notFound("Course not found."));
        verifyOwnerOrAdmin(course);
        course.setStatus(Course.CourseStatus.PUBLISHED);
        course = courseRepository.save(course);
        notificationService.logAction("COURSE_PUBLISHED", "COURSE", course.getId(), "Published course: " + course.getTitle(), null);
        return course;
    }

    public Course archive(String id) {
        Course course = courseRepository.findById(id)
                .orElseThrow(() -> ApiException.notFound("Course not found."));
        verifyOwnerOrAdmin(course);
        course.setStatus(Course.CourseStatus.ARCHIVED);
        return courseRepository.save(course);
    }

    public void delete(String id) {
        Course course = courseRepository.findById(id)
                .orElseThrow(() -> ApiException.notFound("Course not found."));
        verifyOwnerOrAdmin(course);
        lessonRepository.deleteByCourseId(id);
        courseRepository.delete(course);
        notificationService.logAction("COURSE_DELETED", "COURSE", id, "Deleted course: " + course.getTitle(), null);
    }

    public Enrollment enroll(String courseId) {
        String studentId = SecurityUtils.currentUserId();
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> ApiException.notFound("Course not found."));
        if (course.getStatus() != Course.CourseStatus.PUBLISHED) {
            throw ApiException.badRequest("COURSE_NOT_PUBLISHED", "You can only enroll in published courses.");
        }
        if (enrollmentRepository.existsByStudentIdAndCourseId(studentId, courseId)) {
            throw ApiException.conflict("You are already enrolled in this course.");
        }
        int totalLessons = (int) lessonRepository.countByCourseId(courseId);
        Enrollment enrollment = Enrollment.builder()
                .studentId(studentId)
                .courseId(courseId)
                .courseTitle(course.getTitle())
                .status("ACTIVE")
                .totalLessons(totalLessons)
                .completedLessons(0)
                .progressPercent(0.0)
                .build();
        enrollment = enrollmentRepository.save(enrollment);

        course.setEnrolledCount(enrollmentRepository.countByCourseId(courseId));
        courseRepository.save(course);

        notificationService.notifyUser(studentId, "Enrolled in Course",
                "You are now enrolled in \"" + course.getTitle() + "\".", "ENROLLMENT", "/courses/" + courseId);
        return enrollment;
    }

    public void verifyOwnerOrAdmin(Course course) {
        var user = SecurityUtils.currentUser();
        if (user.getRole() == Role.ADMIN) return;
        if (!user.getId().equals(course.getInstructorId())) {
            throw ApiException.forbidden("You are not authorized to manage this course.");
        }
    }

    @Data
    public static class CourseRequest {
        @NotBlank(message = "Course title is required")
        private String title;
        private String code;
        private String description;
        private String category;
        private String level;
        private String thumbnailUrl;
        private List<String> tags;
        private List<String> learningOutcomes;
        private List<String> sections;
        private int estimatedHours;
    }
}
