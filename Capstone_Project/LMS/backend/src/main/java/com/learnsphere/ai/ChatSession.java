package com.learnsphere.ai;

import com.learnsphere.common.BaseDocument;
import lombok.*;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
@EqualsAndHashCode(callSuper = true)
@Document(collection = "chat_sessions")
public class ChatSession extends BaseDocument {
    @Indexed
    private String userId;
    private String title;
    private String courseId;
}
