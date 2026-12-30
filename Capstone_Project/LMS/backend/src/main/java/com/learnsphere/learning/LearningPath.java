package com.learnsphere.learning;

import com.learnsphere.common.BaseDocument;
import lombok.*;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;
import java.util.ArrayList;
import java.util.List;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
@EqualsAndHashCode(callSuper = true)
@Document(collection = "learning_paths")
public class LearningPath extends BaseDocument {
    @Indexed
    private String studentId;
    private String title;
    private String goal;
    @Builder.Default
    private List<PathStep> steps = new ArrayList<>();
    @Builder.Default
    private String disclaimer = "Recommendations are guidance based on available activity and exam data, not guaranteed predictions.";

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class PathStep {
        private int order;
        private String topic;
        private String title;
        private String resourceType; // COURSE, LESSON, REVISION, PRACTICE
        private String resourceId;
        private String reason;
        @Builder.Default
        private boolean completed = false;
    }
}
