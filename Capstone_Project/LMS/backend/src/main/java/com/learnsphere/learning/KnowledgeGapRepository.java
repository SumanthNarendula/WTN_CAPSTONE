package com.learnsphere.learning;

import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;

public interface KnowledgeGapRepository extends MongoRepository<KnowledgeGap, String> {
    List<KnowledgeGap> findByStudentIdOrderByAccuracyPercentAsc(String studentId);
    void deleteByStudentId(String studentId);
}
