package com.learnsphere.assessment;

import com.learnsphere.common.BaseDocument;
import com.learnsphere.exam.Exam;
import lombok.*;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
@EqualsAndHashCode(callSuper = true)
@Document(collection = "exam_attempts")
public class ExamAttempt extends BaseDocument {
    @Indexed
    private String examId;
    private String examTitle;
    @Indexed
    private String courseId;
    @Indexed
    private String studentId;
    private Instant startedAt;
    private Instant deadlineAt;
    private Instant submittedAt;
    private int extraMinutesApplied;
    @Builder.Default
    @Indexed
    private String status = "IN_PROGRESS"; // IN_PROGRESS, SUBMITTED, AUTO_SUBMITTED, EVALUATED
    @Builder.Default
    private List<Exam.QuestionSnapshot> questionsSnapshot = new ArrayList<>();
}
