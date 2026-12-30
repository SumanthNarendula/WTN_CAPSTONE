package com.learnsphere.skill;

import com.learnsphere.common.BaseDocument;
import lombok.*;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;
import java.util.ArrayList;
import java.util.List;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
@EqualsAndHashCode(callSuper = true)
@Document(collection = "challenge_submissions")
public class ChallengeSubmission extends BaseDocument {
    @Indexed
    private String challengeId;
    private String challengeTitle;
    @Indexed
    private String studentId;
    private String language;
    private String sourceCode;
    private String normalizedSignature;
    @Builder.Default
    private String status = "PENDING_RUNNER"; // ACCEPTED, WRONG_ANSWER, ERROR, PENDING_RUNNER, RUNNER_UNAVAILABLE
    private int passedTests;
    private int totalTests;
    private Long executionTimeMs;
    private String outputMessage;
    @Builder.Default
    private List<TestResult> testResults = new ArrayList<>();

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class TestResult {
        private int index;
        private boolean passed;
        private String actualOutput;
        private String error;
    }
}
