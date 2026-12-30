package com.learnsphere.assessment;

import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface ExamEventRepository extends MongoRepository<ExamEvent, String> {
    List<ExamEvent> findByAttemptIdOrderByCreatedAtAsc(String attemptId);
    long countByAttemptIdAndEventType(String attemptId, String eventType);
}
