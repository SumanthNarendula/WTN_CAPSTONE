package com.learnsphere.revision;

import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;

public interface StudyPlanRepository extends MongoRepository<StudyPlan, String> {
    List<StudyPlan> findByStudentIdOrderByCreatedAtDesc(String studentId);
}
