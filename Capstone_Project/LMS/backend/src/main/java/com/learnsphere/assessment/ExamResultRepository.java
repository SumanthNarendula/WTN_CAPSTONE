package com.learnsphere.assessment;

import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;
import java.util.Optional;

public interface ExamResultRepository extends MongoRepository<ExamResult, String> {
    Optional<ExamResult> findByAttemptId(String attemptId);
    List<ExamResult> findByStudentIdOrderByCreatedAtDesc(String studentId);
    List<ExamResult> findByExamIdOrderByCreatedAtDesc(String examId);
    List<ExamResult> findByStudentIdAndCourseId(String studentId, String courseId);
}
