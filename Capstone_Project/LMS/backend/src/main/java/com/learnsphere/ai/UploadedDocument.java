package com.learnsphere.ai;

import com.learnsphere.common.BaseDocument;
import lombok.*;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
@EqualsAndHashCode(callSuper = true)
@Document(collection = "uploaded_documents")
public class UploadedDocument extends BaseDocument {
    @Indexed
    private String ownerId;
    private String originalFilename;
    private String contentType;
    private long fileSizeBytes;
    private String storageKey;
    private String courseId;
    private String purpose; // NOTES, RESUME
    @Builder.Default
    private String status = "UPLOADED"; // UPLOADED, PROCESSING, COMPLETED, FAILED
    private String errorMessage;
    private String extractedTextPreview;
    private int characterCount;
}
