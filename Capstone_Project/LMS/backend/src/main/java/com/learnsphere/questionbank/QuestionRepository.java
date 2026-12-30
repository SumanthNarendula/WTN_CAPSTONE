package com.learnsphere.questionbank;

import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;

public interface QuestionRepository extends MongoRepository<Question, String> {
    List<Question> findByCourseId(String courseId);
    List<Question> findByBankId(String bankId);
    List<Question> findByCourseIdAndTopicIn(String courseId, List<String> topics);
    long countByCourseId(String courseId);
    long countByBankId(String bankId);
}
