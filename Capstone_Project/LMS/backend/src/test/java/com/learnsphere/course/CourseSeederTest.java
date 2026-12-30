package com.learnsphere.course;

import com.learnsphere.config.CourseSeeder;
import com.learnsphere.lesson.Lesson;
import com.learnsphere.lesson.LessonRepository;
import com.learnsphere.user.Role;
import com.learnsphere.user.User;
import com.learnsphere.user.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;

import java.util.List;
import java.util.concurrent.atomic.AtomicInteger;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.mockito.Mockito.times;

class CourseSeederTest {

    private CourseRepository courseRepository;
    private LessonRepository lessonRepository;
    private UserRepository userRepository;
    private CourseSeeder seeder;
    private final AtomicInteger ids = new AtomicInteger();

    @BeforeEach
    void setUp() {
        courseRepository = org.mockito.Mockito.mock(CourseRepository.class);
        lessonRepository = org.mockito.Mockito.mock(LessonRepository.class);
        userRepository = org.mockito.Mockito.mock(UserRepository.class);
        seeder = new CourseSeeder(courseRepository, lessonRepository, userRepository);

        User instructor = User.builder()
                .fullName("Seed Instructor")
                .email("instructor@test.test")
                .passwordHash("x")
                .role(Role.INSTRUCTOR)
                .build();
        instructor.setId("u-instructor");
        when(userRepository.findByRole(eq(Role.INSTRUCTOR), any(Pageable.class)))
                .thenReturn(new PageImpl<>(List.of(instructor)));

        when(courseRepository.save(any(Course.class))).thenAnswer(invocation -> {
            Course course = invocation.getArgument(0);
            if (course.getId() == null) course.setId("c-" + ids.incrementAndGet());
            return course;
        });
        when(lessonRepository.save(any(Lesson.class))).thenAnswer(invocation -> invocation.getArgument(0));
    }

    @Test
    void seedsFivePublishedCoursesWithFullCurriculum() {
        when(courseRepository.count()).thenReturn(0L);
        when(courseRepository.existsByCode(any())).thenReturn(false);

        seeder.seedIfEmpty();

        verify(courseRepository, times(5)).save(any(Course.class));
        verify(lessonRepository, times(20)).save(any(Lesson.class));

        @SuppressWarnings("unchecked")
        var savedCourses = org.mockito.ArgumentCaptor.forClass(Course.class);
        verify(courseRepository, times(5)).save(savedCourses.capture());
        List<Course> courses = savedCourses.getAllValues();
        assertEquals(5, courses.size());
        assertTrue(courses.stream().allMatch(c -> c.getStatus() == Course.CourseStatus.PUBLISHED));
        assertTrue(courses.stream().allMatch(c -> "u-instructor".equals(c.getInstructorId())));
        assertEquals(5, courses.stream().map(Course::getCode).distinct().count());
        @SuppressWarnings("unchecked")
        var savedLessons = org.mockito.ArgumentCaptor.forClass(Lesson.class);
        verify(lessonRepository, times(20)).save(savedLessons.capture());
        assertEquals(20, savedLessons.getAllValues().size());
        assertTrue(savedLessons.getAllValues().stream().allMatch(l -> l.getCourseId() != null));
        assertTrue(savedLessons.getAllValues().stream().allMatch(l -> !l.getLearningObjectives().isEmpty()));
        assertTrue(savedLessons.getAllValues().stream().allMatch(l -> l.getQuiz() != null && !l.getQuiz().isEmpty()));
    }

    @Test
    void doesNothingWhenCoursesAlreadyExist() {
        when(courseRepository.count()).thenReturn(3L);

        seeder.seedIfEmpty();

        verify(courseRepository).count();
        verify(courseRepository, never()).save(any(Course.class));
        verifyNoInteractions(lessonRepository);
    }

    @Test
    void skipsCodesThatAlreadyExist() {
        when(courseRepository.count()).thenReturn(0L);
        when(courseRepository.existsByCode("CS101")).thenReturn(true);
        when(courseRepository.existsByCode("CS201")).thenReturn(true);

        seeder.seedIfEmpty();

        verify(courseRepository, times(3)).save(any(Course.class));
        verify(lessonRepository, times(12)).save(any(Lesson.class));
    }
}
