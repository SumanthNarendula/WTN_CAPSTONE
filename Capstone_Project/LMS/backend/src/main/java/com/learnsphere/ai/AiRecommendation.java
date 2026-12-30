package com.learnsphere.ai;

import com.learnsphere.common.BaseDocument;
import lombok.*;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
@EqualsAndHashCode(callSuper = true)
@Document(collection = "ai_recommendations")
public class AiRecommendation extends BaseDocument {
    @Indexed
    private String userId;
    private String type; // COURSE, LESSON, REVISION, CHALLENGE
    private String title;
    private String reason;
    private String targetId;
    @Builder.Default
    private boolean dismissed = false;
}
