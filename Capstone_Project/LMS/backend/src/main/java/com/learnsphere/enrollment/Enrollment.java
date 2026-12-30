package com.learnsphere.enrollment;

import com.learnsphere.common.BaseDocument;
import lombok.*;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
@EqualsAndHashCode(callSuper = true)
@Document(collection = "enrollments")
@CompoundIndex(name = "uniq_student_course", def = "{'studentId': 1, 'courseId': 1}", unique = true)
public class Enrollment extends BaseDocument {
    @Indexed
    private String studentId;
    @Indexed
    private String courseId;
    private String courseTitle;
    @Builder.Default
    private String status = "ACTIVE"; // ACTIVE, COMPLETED, DROPPED
    @Builder.Default
    private double progressPercent = 0.0;
    @Builder.Default
    private int completedLessons = 0;
    @Builder.Default
    private int totalLessons = 0;
    private Instant completedAt;
}
