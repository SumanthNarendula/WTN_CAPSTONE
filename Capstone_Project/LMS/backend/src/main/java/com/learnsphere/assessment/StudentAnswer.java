package com.learnsphere.assessment;

import com.learnsphere.common.BaseDocument;
import lombok.*;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;
import java.util.ArrayList;
import java.util.List;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
@EqualsAndHashCode(callSuper = true)
@Document(collection = "student_answers")
@CompoundIndex(name = "uniq_attempt_question", def = "{'attemptId': 1, 'questionId': 1}", unique = true)
public class StudentAnswer extends BaseDocument {
    @Indexed
    private String attemptId;
    private String questionId;
    private String studentId;
    @Builder.Default
    private List<String> selectedOptions = new ArrayList<>();
    private String textAnswer;
    private String codeAnswer;
    private Double marksAwarded;
    private Boolean isCorrect;
    private String instructorFeedback;
    @Builder.Default
    private boolean manuallyGraded = false;
}
