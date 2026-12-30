package com.learnsphere.enrollment;

import com.learnsphere.common.BaseDocument;
import lombok.*;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
@EqualsAndHashCode(callSuper = true)
@Document(collection = "lesson_progress")
@CompoundIndex(name = "uniq_student_lesson", def = "{'studentId': 1, 'lessonId': 1}", unique = true)
public class LessonProgress extends BaseDocument {
    @Indexed
    private String studentId;
    @Indexed
    private String courseId;
    @Indexed
    private String lessonId;
    @Builder.Default
    private boolean completed = false;
    private Instant completedAt;
}
