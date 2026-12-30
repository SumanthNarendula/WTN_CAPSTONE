package com.learnsphere.questionbank;

import com.learnsphere.common.BaseDocument;
import lombok.*;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;
import java.util.ArrayList;
import java.util.List;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
@EqualsAndHashCode(callSuper = true)
@Document(collection = "questions")
public class Question extends BaseDocument {
    @Indexed
    private String bankId;
    @Indexed
    private String courseId;
    @Indexed
    private String topic;
    @Indexed
    private QuestionType type;
    @Indexed
    private Difficulty difficulty;
    private String text;
    @Builder.Default
    private List<String> options = new ArrayList<>();
    @Builder.Default
    private List<String> correctAnswers = new ArrayList<>();
    @Builder.Default
    private double marks = 1.0;
    private String explanation;
    private String starterCode;
    private String language;
    @Builder.Default
    private List<TestCase> testCases = new ArrayList<>();
    @Indexed
    private String createdBy;

    public enum QuestionType { MCQ, MULTI_SELECT, APTITUDE, CODING, DESCRIPTIVE }
    public enum Difficulty { EASY, MEDIUM, HARD }

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class TestCase {
        private String input;
        private String expectedOutput;
        private boolean hidden;
    }
}
