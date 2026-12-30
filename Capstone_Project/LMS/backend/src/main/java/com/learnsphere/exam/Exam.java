package com.learnsphere.exam;

import com.learnsphere.common.BaseDocument;
import lombok.*;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
@EqualsAndHashCode(callSuper = true)
@Document(collection = "exams")
public class Exam extends BaseDocument {
    @Indexed
    private String courseId;
    private String courseTitle;
    private String title;
    private String instructions;
    @Builder.Default
    private int durationMinutes = 45;
    @Builder.Default
    private double totalMarks = 0;
    @Builder.Default
    private int maxAttempts = 1;
    @Builder.Default
    @Indexed
    private ExamStatus status = ExamStatus.DRAFT; // DRAFT, PENDING_APPROVAL, PUBLISHED, CLOSED
    private Instant availableFrom;
    private Instant availableUntil;
    @Builder.Default
    private boolean resultsReleased = false;
    @Builder.Default
    private boolean paperApproved = false;
    @Builder.Default
    private String questionSnapshotPolicy = "SNAPSHOT_ON_ATTEMPT";
    @Builder.Default
    private List<String> questionIds = new ArrayList<>();
    @Builder.Default
    private List<QuestionSnapshot> paperSnapshot = new ArrayList<>();
    @Builder.Default
    private Map<String, Integer> extraTimeAccommodations = new HashMap<>(); // studentId -> extra minutes
    @Indexed
    private String createdBy;

    public enum ExamStatus { DRAFT, PENDING_APPROVAL, PUBLISHED, CLOSED }

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class QuestionSnapshot {
        private String questionId;
        private String topic;
        private String type;
        private String difficulty;
        private String text;
        private List<String> options;
        private List<String> correctAnswers; // Stripped before sending to students!
        private double marks;
        private String explanation;
        private String starterCode;
        private String language;
    }
}
