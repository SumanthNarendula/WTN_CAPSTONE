package com.learnsphere.lesson;

import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;

public interface LessonRepository extends MongoRepository<Lesson, String> {
    List<Lesson> findByCourseIdOrderByOrderIndexAscCreatedAtAsc(String courseId);
    long countByCourseId(String courseId);
    void deleteByCourseId(String courseId);
}
