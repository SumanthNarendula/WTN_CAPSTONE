package com.learnsphere.questionbank;

import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;

public interface QuestionBankRepository extends MongoRepository<QuestionBank, String> {
    List<QuestionBank> findByCourseId(String courseId);
    List<QuestionBank> findByCreatedBy(String createdBy);
}
