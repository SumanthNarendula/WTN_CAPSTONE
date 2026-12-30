package com.learnsphere.exam;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;

public interface ExamRepository extends MongoRepository<Exam, String> {
    List<Exam> findByCourseId(String courseId);
    List<Exam> findByCourseIdInAndStatus(List<String> courseIds, Exam.ExamStatus status);
    List<Exam> findByCreatedBy(String createdBy);
    List<Exam> findByStatus(Exam.ExamStatus status);
    long countByStatus(Exam.ExamStatus status);

    Page<Exam> findByCourseId(String courseId, Pageable pageable);
    Page<Exam> findByStatus(Exam.ExamStatus status, Pageable pageable);
    Page<Exam> findByTitleContainingIgnoreCaseOrCourseTitleContainingIgnoreCase(
            String title, String courseTitle, Pageable pageable);
    Page<Exam> findByTitleContainingIgnoreCaseOrCourseTitleContainingIgnoreCaseAndCourseId(
            String title, String courseTitle, String courseId, Pageable pageable);
    Page<Exam> findByTitleContainingIgnoreCaseOrCourseTitleContainingIgnoreCaseAndStatus(
            String title, String courseTitle, Exam.ExamStatus status, Pageable pageable);
    Page<Exam> findByTitleContainingIgnoreCaseOrCourseTitleContainingIgnoreCaseAndCourseIdAndStatus(
            String title, String courseTitle, String courseId, Exam.ExamStatus status, Pageable pageable);
    Page<Exam> findByCourseIdAndStatus(String courseId, Exam.ExamStatus status, Pageable pageable);
}
