package com.learnsphere.skill;

import com.learnsphere.common.BaseDocument;
import lombok.*;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;
import java.util.ArrayList;
import java.util.List;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
@EqualsAndHashCode(callSuper = true)
@Document(collection = "challenges")
public class Challenge extends BaseDocument {
    @Indexed
    private String title;
    private String description;
    private String difficulty; // EASY, MEDIUM, HARD
    private String topic;
    private String constraints;
    @Builder.Default
    private List<String> supportedLanguages = List.of("java", "python", "javascript", "cpp");
    @Builder.Default
    private List<Example> examples = new ArrayList<>();
    @Builder.Default
    private List<TestCase> testCases = new ArrayList<>();
    private String starterCode;
    @Indexed
    private String createdBy;

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class Example {
        private String input;
        private String output;
        private String explanation;
    }

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class TestCase {
        private String input;
        private String expectedOutput;
        private boolean hidden;
    }
}
