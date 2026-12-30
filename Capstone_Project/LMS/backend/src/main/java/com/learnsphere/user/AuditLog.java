package com.learnsphere.user;

import com.learnsphere.common.BaseDocument;
import lombok.*;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;
import java.util.Map;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
@EqualsAndHashCode(callSuper = true)
@Document(collection = "audit_logs")
public class AuditLog extends BaseDocument {
    @Indexed
    private String actorId;
    private String actorEmail;
    private String actorRole;
    @Indexed
    private String action;
    private String targetType;
    private String targetId;
    private String summary;
    private Map<String, Object> metadata;
}
