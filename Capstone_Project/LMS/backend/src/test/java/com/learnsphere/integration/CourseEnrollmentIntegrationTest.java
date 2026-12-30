package com.learnsphere.integration;

import com.learnsphere.course.Course;
import com.learnsphere.enrollment.Enrollment;
import com.learnsphere.enrollment.LessonProgress;
import com.learnsphere.lesson.Lesson;
import com.learnsphere.user.Role;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class CourseEnrollmentIntegrationTest extends ApiIntegrationTestBase {

    private Course course(String id, String instructorId, Course.CourseStatus status) {
        Course course = Course.builder()
                .title("Java 101")
                .code("JAVA101")
                .description("Intro to Java")
                .category("Computer Science")
                .level("BEGINNER")
                .instructorId(instructorId)
                .instructorName("Instructor One")
                .status(status)
                .build();
        course.setId(id);
        return course;
    }

    private Enrollment enrollment(String id, String studentId, String courseId) {
        Enrollment enrollment = Enrollment.builder()
                .studentId(studentId)
                .courseId(courseId)
                .courseTitle("Java 101")
                .status("ACTIVE")
                .totalLessons(2)
                .completedLessons(0)
                .progressPercent(0.0)
                .build();
        enrollment.setId(id);
        return enrollment;
    }

    private Lesson lesson(String id, String courseId) {
        Lesson lesson = Lesson.builder()
                .courseId(courseId)
                .title("Lesson One")
                .content("Content")
                .contentType("TEXT")
                .build();
        lesson.setId(id);
        return lesson;
    }

    @Test
    void instructorCreatesPublishesCourseAndStudentEnrolls() throws Exception {
        Course draft = course("c1", "u-i1", Course.CourseStatus.DRAFT);
        Session instructor = session(instructor("u-i1"));

        when(courseRepository.save(any(Course.class))).thenAnswer(inv -> {
            Course saved = inv.getArgument(0);
            if (saved.getId() == null) saved.setId("c1");
            return saved;
        });

        mockMvc.perform(bearer(post("/api/v1/courses")
                        .contentType(MediaType.APPLICATION_JSON), instructor.accessToken())
                        .content("{\"title\":\"Java 101\",\"code\":\"JAVA101\",\"description\":\"Intro to Java\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.id").value("c1"))
                .andExpect(jsonPath("$.data.status").value("DRAFT"))
                .andExpect(jsonPath("$.data.instructorId").value("u-i1"));

        when(courseRepository.findById("c1")).thenReturn(java.util.Optional.of(draft));
        when(courseRepository.save(any(Course.class))).thenAnswer(inv -> inv.getArgument(0));

        mockMvc.perform(bearer(post("/api/v1/courses/c1/publish"), instructor.accessToken()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("PUBLISHED"));

        Session student = session(student("u-s1"));
        when(courseRepository.findById("c1")).thenReturn(java.util.Optional.of(course("c1", "u-i1", Course.CourseStatus.PUBLISHED)));
        when(enrollmentRepository.existsByStudentIdAndCourseId("u-s1", "c1")).thenReturn(false);
        when(lessonRepository.countByCourseId("c1")).thenReturn(2L);
        when(enrollmentRepository.save(any(Enrollment.class))).thenAnswer(inv -> {
            Enrollment saved = inv.getArgument(0);
            if (saved.getId() == null) saved.setId("e1");
            return saved;
        });
        when(enrollmentRepository.countByCourseId("c1")).thenReturn(1L);

        mockMvc.perform(bearer(post("/api/v1/courses/c1/enroll"), student.accessToken()))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.studentId").value("u-s1"))
                .andExpect(jsonPath("$.data.courseId").value("c1"))
                .andExpect(jsonPath("$.data.status").value("ACTIVE"));
    }

    @Test
    void studentCannotCreateCourse() throws Exception {
        Session student = session(student("u-s2"));

        mockMvc.perform(bearer(post("/api/v1/courses")
                        .contentType(MediaType.APPLICATION_JSON), student.accessToken())
                        .content("{\"title\":\"Hijack\",\"code\":\"X1\"}"))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.errorCode").value("FORBIDDEN"));
    }

    @Test
    void enrollingInDraftCourseIsRejected() throws Exception {
        Session student = session(student("u-s3"));
        when(courseRepository.findById("c2")).thenReturn(java.util.Optional.of(course("c2", "u-i2", Course.CourseStatus.DRAFT)));

        mockMvc.perform(bearer(post("/api/v1/courses/c2/enroll"), student.accessToken()))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errorCode").value("COURSE_NOT_PUBLISHED"));
    }

    @Test
    void enrollingTwiceIsConflict() throws Exception {
        Session student = session(student("u-s4"));
        when(courseRepository.findById("c3")).thenReturn(java.util.Optional.of(course("c3", "u-i3", Course.CourseStatus.PUBLISHED)));
        when(enrollmentRepository.existsByStudentIdAndCourseId("u-s4", "c3")).thenReturn(true);

        mockMvc.perform(bearer(post("/api/v1/courses/c3/enroll"), student.accessToken()))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.errorCode").value("CONFLICT"));
    }

    @Test
    void completingLessonUpdatesProgressAndMarksEnrollmentCompleted() throws Exception {
        Session student = session(student("u-s5"));
        Lesson l1 = lesson("l1", "c4");
        Enrollment enrollment = enrollment("e5", "u-s5", "c4");
        enrollment.setTotalLessons(2);
        enrollment.setCompletedLessons(1);
        enrollment.setProgressPercent(50.0);

        when(lessonRepository.findById("l1")).thenReturn(java.util.Optional.of(l1));
        when(enrollmentRepository.findByStudentIdAndCourseId("u-s5", "c4")).thenReturn(java.util.Optional.of(enrollment));
        when(lessonProgressRepository.findByStudentIdAndLessonId("u-s5", "l1")).thenReturn(java.util.Optional.empty());
        when(lessonRepository.countByCourseId("c4")).thenReturn(2L);
        when(lessonProgressRepository.countByStudentIdAndCourseIdAndCompletedTrue("u-s5", "c4")).thenReturn(2L);

        mockMvc.perform(bearer(post("/api/v1/lessons/l1/complete"), student.accessToken()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.completedLessons").value(2))
                .andExpect(jsonPath("$.data.totalLessons").value(2))
                .andExpect(jsonPath("$.data.progressPercent").value(100));

        verify(enrollmentRepository).save(any(Enrollment.class));
    }

    @Test
    void completingLessonWithoutEnrollmentIsForbidden() throws Exception {
        Session student = session(student("u-s6"));
        when(lessonRepository.findById("l2")).thenReturn(java.util.Optional.of(lesson("l2", "c5")));
        when(enrollmentRepository.findByStudentIdAndCourseId("u-s6", "c5")).thenReturn(java.util.Optional.empty());

        mockMvc.perform(bearer(post("/api/v1/lessons/l2/complete"), student.accessToken()))
                .andExpect(status().isForbidden());
    }

    @Test
    void courseProgressReflectsLessonCompletions() throws Exception {
        Session student = session(student("u-s7"));
        Enrollment enrollment = enrollment("e7", "u-s7", "c6");
        LessonProgress progress = LessonProgress.builder()
                .studentId("u-s7")
                .courseId("c6")
                .lessonId("l3")
                .completed(true)
                .build();

        when(enrollmentRepository.findByStudentIdAndCourseId("u-s7", "c6")).thenReturn(java.util.Optional.of(enrollment));
        when(lessonProgressRepository.findByStudentIdAndCourseId("u-s7", "c6")).thenReturn(List.of(progress));
        when(lessonRepository.countByCourseId("c6")).thenReturn(4L);

        mockMvc.perform(bearer(get("/api/v1/courses/c6/progress"), student.accessToken()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.enrolled").value(true))
                .andExpect(jsonPath("$.data.totalLessons").value(4))
                .andExpect(jsonPath("$.data.completedLessons").value(1))
                .andExpect(jsonPath("$.data.progressPercent").value(25.0))
                .andExpect(jsonPath("$.data.completedLessonIds[0]").value("l3"));
    }

    @Test
    void instructorCanListEnrollmentsButStudentCannot() throws Exception {
        Session instructor = session(instructor("u-i4"));
        Session student = session(student("u-s8"));
        when(courseRepository.findById("c7")).thenReturn(java.util.Optional.of(course("c7", "u-i4", Course.CourseStatus.PUBLISHED)));
        when(enrollmentRepository.findByCourseId("c7")).thenReturn(List.of(enrollment("e8", "u-s8", "c7")));

        mockMvc.perform(bearer(get("/api/v1/courses/c7/enrollments"), instructor.accessToken()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].studentId").value("u-s8"));

        mockMvc.perform(bearer(get("/api/v1/courses/c7/enrollments"), student.accessToken()))
                .andExpect(status().isForbidden());
    }

    @Test
    void studentCannotReadUnpublishedCourseByOwner() throws Exception {
        Session student = session(student("u-s9"));
        when(courseRepository.findById("c8")).thenReturn(java.util.Optional.of(course("c8", "u-i5", Course.CourseStatus.DRAFT)));

        mockMvc.perform(bearer(get("/api/v1/courses/c8"), student.accessToken()))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.errorCode").value("FORBIDDEN"));
    }
}
