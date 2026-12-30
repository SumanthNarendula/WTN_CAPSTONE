package com.learnsphere.ai;

import com.learnsphere.common.BaseDocument;
import lombok.*;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;
import java.util.ArrayList;
import java.util.List;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
@EqualsAndHashCode(callSuper = true)
@Document(collection = "chat_messages")
public class ChatMessage extends BaseDocument {
    @Indexed
    private String sessionId;
    @Indexed
    private String userId;
    private String role; // USER, ASSISTANT
    private String content;
    @Builder.Default
    private List<String> sources = new ArrayList<>();
    private String providerUsed;
    @Builder.Default
    private boolean flaggedIncomplete = false;
}
