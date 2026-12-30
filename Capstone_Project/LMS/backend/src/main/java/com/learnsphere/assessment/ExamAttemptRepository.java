package com.learnsphere.assessment;

import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;
import java.util.Optional;

public interface ExamAttemptRepository extends MongoRepository<ExamAttempt, String> {
    List<ExamAttempt> findByExamIdAndStudentId(String examId, String studentId);
    List<ExamAttempt> findByStudentIdOrderByCreatedAtDesc(String studentId);
    List<ExamAttempt> findByExamIdOrderByCreatedAtDesc(String examId);
    Optional<ExamAttempt> findByIdAndStudentId(String id, String studentId);
    long countByExamIdAndStudentId(String examId, String studentId);
}
