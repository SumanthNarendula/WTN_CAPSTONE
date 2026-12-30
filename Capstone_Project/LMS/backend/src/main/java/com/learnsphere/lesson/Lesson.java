package com.learnsphere.lesson;

import com.learnsphere.common.BaseDocument;
import lombok.*;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;
import java.util.ArrayList;
import java.util.List;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
@EqualsAndHashCode(callSuper = true)
@Document(collection = "lessons")
public class Lesson extends BaseDocument {
    @Indexed
    private String courseId;
    private String sectionTitle;
    private String title;
    private String description;
    private String content;
    private String contentType; // TEXT, VIDEO, PDF, LINK
    private String videoUrl;
    private String resourceUrl;
    private String storageKey;
    private String originalFilename;
    @Builder.Default
    private int orderIndex = 0;
    @Builder.Default
    private int durationMinutes = 15;
    @Builder.Default
    private List<String> topics = new ArrayList<>();
    @Builder.Default
    private List<String> learningObjectives = new ArrayList<>();
    private String summary;
    private String exercises;
    @Builder.Default
    private List<String> codeExamples = new ArrayList<>();
    @Builder.Default
    private List<QuizQuestion> quiz = new ArrayList<>();

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class QuizQuestion {
        private String question;
        private List<String> options = new ArrayList<>();
        private int correctIndex;
        private String explanation;
    }
}
