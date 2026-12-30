package com.learnsphere.exam;

import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;

public interface ExamSectionRepository extends MongoRepository<ExamSection, String> {
    List<ExamSection> findByExamIdOrderByOrderIndexAsc(String examId);
}
