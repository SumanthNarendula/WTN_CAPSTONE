package com.learnsphere.ai;

import com.learnsphere.common.BaseDocument;
import lombok.*;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;
import java.util.ArrayList;
import java.util.List;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
@EqualsAndHashCode(callSuper = true)
@Document(collection = "document_summaries")
public class DocumentSummary extends BaseDocument {
    @Indexed(unique = true)
    private String documentId;
    @Indexed
    private String ownerId;
    private String originalFilename;
    private String summary;
    @Builder.Default
    private List<String> keyPoints = new ArrayList<>();
    @Builder.Default
    private List<String> definitions = new ArrayList<>();
    @Builder.Default
    private List<PracticeQuestion> practiceQuestions = new ArrayList<>();
    private String providerUsed; // OPENAI, LOCAL_EXTRACTIVE
    @Builder.Default
    private String verificationNotice = "AI-generated summaries and questions are study drafts. Please verify key concepts against your source material.";

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class PracticeQuestion {
        private String question;
        private List<String> options;
        private String answer;
        private String explanation;
    }
}
