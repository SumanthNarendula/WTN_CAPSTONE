package com.learnsphere.user;

import com.learnsphere.common.BaseDocument;
import lombok.*;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
@EqualsAndHashCode(callSuper = true)
@Document(collection = "notifications")
public class Notification extends BaseDocument {
    @Indexed
    private String userId;
    private String title;
    private String message;
    private String type;
    private String link;
    @Builder.Default
    private boolean read = false;
}
