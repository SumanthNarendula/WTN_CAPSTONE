package com.learnsphere.ai;

import com.learnsphere.common.BaseDocument;
import lombok.*;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;
import java.util.ArrayList;
import java.util.List;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
@EqualsAndHashCode(callSuper = true)
@Document(collection = "knowledge_documents")
public class KnowledgeDocument extends BaseDocument {
    private String title;
    private String content;
    @Indexed
    private String scope; // PLATFORM, COURSE, PRIVATE_NOTE
    @Indexed
    private String courseId;
    @Indexed
    private String ownerId;
    @Builder.Default
    private List<String> tags = new ArrayList<>();
}
