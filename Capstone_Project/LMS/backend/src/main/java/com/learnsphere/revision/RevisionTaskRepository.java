package com.learnsphere.revision;

import org.springframework.data.mongodb.repository.MongoRepository;
import java.time.LocalDate;
import java.util.List;

public interface RevisionTaskRepository extends MongoRepository<RevisionTask, String> {
    List<RevisionTask> findByStudentIdOrderByDueDateAsc(String studentId);
    List<RevisionTask> findByStudentIdAndDueDateLessThanEqualAndStatusOrderByDueDateAsc(String studentId, LocalDate date, String status);
    List<RevisionTask> findByStudentIdAndDueDateBetweenOrderByDueDateAsc(String studentId, LocalDate start, LocalDate end);
    long countByStudentIdAndStatus(String studentId, String status);
}
