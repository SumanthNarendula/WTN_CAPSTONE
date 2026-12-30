package com.learnsphere.learning;

import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;

public interface LearningPathRepository extends MongoRepository<LearningPath, String> {
    List<LearningPath> findByStudentIdOrderByCreatedAtDesc(String studentId);
}
