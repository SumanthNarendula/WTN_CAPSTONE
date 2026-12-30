package com.learnsphere.course;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;
import java.util.Optional;

public interface CourseRepository extends MongoRepository<Course, String> {
    Page<Course> findByStatus(Course.CourseStatus status, Pageable pageable);
    Page<Course> findByStatusAndCategoryIgnoreCase(Course.CourseStatus status, String category, Pageable pageable);
    Page<Course> findByStatusAndTitleContainingIgnoreCase(Course.CourseStatus status, String title, Pageable pageable);
    Page<Course> findByInstructorId(String instructorId, Pageable pageable);
    List<Course> findByInstructorId(String instructorId);
    long countByStatus(Course.CourseStatus status);
    long countByInstructorId(String instructorId);
    boolean existsByCode(String code);
    Optional<Course> findByCode(String code);
}
