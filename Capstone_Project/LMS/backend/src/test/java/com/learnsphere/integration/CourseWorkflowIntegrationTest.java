package com.learnsphere.integration;

import com.learnsphere.course.Course;
import com.learnsphere.enrollment.Enrollment;
import org.junit.jupiter.api.Test;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.MediaType;

import java.util.List;
import java.util.concurrent.atomic.AtomicReference;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class CourseWorkflowIntegrationTest extends ApiIntegrationTestBase {

    private Course publishedCourse(String id, String instructorId) {
        Course course = Course.builder()
                .title("Java 101")
                .code("JAVA101")
                .description("Intro to Java")
                .category("Computer Science")
                .level("BEGINNER")
                .instructorId(instructorId)
                .instructorName("Instructor One")
                .status(Course.CourseStatus.PUBLISHED)
                .build();
        course.setId(id);
        return course;
    }

    @Test
    void adminCreatesEditsAndPublishesACourseAndStudentsCanSeeIt() throws Exception {
        Session admin = session(admin("u-a1"));
        Session student = session(student("u-s1"));
        AtomicReference<Course> created = new AtomicReference<>();

        when(courseRepository.save(any(Course.class))).thenAnswer(invocation -> {
            Course course = invocation.getArgument(0);
            if (course.getId() == null) course.setId("c9");
            created.set(course);
            return course;
        });

        String body = "{\"title\":\"New Course\",\"code\":\"NEW101\",\"description\":\"Fresh course\""
                + ",\"category\":\"Computer Science\",\"level\":\"BEGINNER\",\"estimatedHours\":7}";

        mockMvc.perform(bearer(post("/api/v1/courses"), admin.accessToken())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.status").value("DRAFT"));

        when(courseRepository.findById("c9")).thenReturn(java.util.Optional.of(created.get()));

        mockMvc.perform(bearer(put("/api/v1/courses/c9")
                        .contentType(MediaType.APPLICATION_JSON), admin.accessToken())
                        .content("{\"title\":\"Updated Course\",\"description\":\"Updated description\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.title").value("Updated Course"));

        mockMvc.perform(bearer(post("/api/v1/courses/c9/publish"), admin.accessToken()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("PUBLISHED"));

        mockMvc.perform(bearer(get("/api/v1/courses/c9"), student.accessToken()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.title").value("Updated Course"));
    }

    @Test
    void instructorMyCoursesReturnsOnlyOwnedCourses() throws Exception {
        Session instructor = session(instructor("u-i1"));
        Course mine = publishedCourse("c1", "u-i1");
        Course other = publishedCourse("c2", "u-i2");

        when(courseRepository.findByInstructorId(eq("u-i1"), any(Pageable.class)))
                .thenReturn(new PageImpl<>(List.of(mine), PageRequest.of(0, 12), 1));

        mockMvc.perform(bearer(get("/api/v1/courses").param("mine", "true"), instructor.accessToken()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.items.length()").value(1))
                .andExpect(jsonPath("$.data.items[0].id").value("c1"))
                .andExpect(jsonPath("$.data.items[0].instructorId").value("u-i1"));
    }

    @Test
    void studentSeesPublishedCourseEnrollsAndFindsItInMyCourses() throws Exception {
        Session student = session(student("u-s1"));
        Course course = publishedCourse("c1", "u-i1");
        Enrollment enrollment = Enrollment.builder()
                .studentId("u-s1")
                .courseId("c1")
                .courseTitle("Java 101")
                .status("ACTIVE")
                .totalLessons(2)
                .completedLessons(0)
                .progressPercent(0.0)
                .build();
        enrollment.setId("e1");

        when(courseRepository.findById("c1")).thenReturn(java.util.Optional.of(course));
        when(enrollmentRepository.existsByStudentIdAndCourseId("u-s1", "c1")).thenReturn(false);
        when(lessonRepository.countByCourseId("c1")).thenReturn(2L);
        when(enrollmentRepository.save(any(Enrollment.class))).thenAnswer(invocation -> enrollment);
        when(enrollmentRepository.countByCourseId("c1")).thenReturn(1L);
        when(enrollmentRepository.findByStudentId("u-s1")).thenReturn(List.of(enrollment));
        when(courseRepository.findByStatus(eq(Course.CourseStatus.PUBLISHED), any(Pageable.class)))
                .thenReturn(new PageImpl<>(List.of(course)));

        mockMvc.perform(bearer(get("/api/v1/courses"), student.accessToken()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.items[0].id").value("c1"));

        mockMvc.perform(bearer(post("/api/v1/courses/c1/enroll"), student.accessToken()))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.courseId").value("c1"))
                .andExpect(jsonPath("$.data.status").value("ACTIVE"));

        mockMvc.perform(bearer(get("/api/v1/courses/my-courses"), student.accessToken()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].courseId").value("c1"))
                .andExpect(jsonPath("$.data[0].courseTitle").value("Java 101"))
                .andExpect(jsonPath("$.data[0].progressPercent").value(0.0));
    }
}
