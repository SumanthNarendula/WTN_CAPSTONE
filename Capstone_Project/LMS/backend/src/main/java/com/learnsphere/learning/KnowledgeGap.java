package com.learnsphere.learning;

import com.learnsphere.common.BaseDocument;
import lombok.*;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;
import java.util.ArrayList;
import java.util.List;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
@EqualsAndHashCode(callSuper = true)
@Document(collection = "knowledge_gaps")
public class KnowledgeGap extends BaseDocument {
    @Indexed
    private String studentId;
    private String courseId;
    private String topic;
    private double accuracyPercent;
    private String severity; // HIGH, MEDIUM, LOW
    private String recommendedAction;
    @Builder.Default
    private List<String> recommendedCourseIds = new ArrayList<>();
}
