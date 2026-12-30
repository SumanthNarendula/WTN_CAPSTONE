package com.learnsphere.assessment;

import com.learnsphere.common.BaseDocument;
import lombok.*;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;
import java.util.HashMap;
import java.util.Map;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
@EqualsAndHashCode(callSuper = true)
@Document(collection = "exam_results")
public class ExamResult extends BaseDocument {
    @Indexed(unique = true)
    private String attemptId;
    @Indexed
    private String examId;
    private String examTitle;
    @Indexed
    private String courseId;
    @Indexed
    private String studentId;
    private String studentName;
    private double totalMarks;
    private double obtainedMarks;
    private double percentage;
    private boolean pendingManualReview;
    @Builder.Default
    private boolean released = false;
    @Builder.Default
    private Map<String, Double> topicScores = new HashMap<>(); // topic -> accuracy percentage
    private String grade;
}
