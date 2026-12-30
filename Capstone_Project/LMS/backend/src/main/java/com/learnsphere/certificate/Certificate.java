package com.learnsphere.certificate;

import com.learnsphere.common.BaseDocument;
import lombok.*;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode(callSuper = true)
@Document(collection = "certificates")
public class Certificate extends BaseDocument {
    @Indexed(unique = true)
    private String certificateNumber;
    private String studentId;
    private String studentName;
    private String studentEmail;
    private String courseId;
    private String courseTitle;
    private String batchId;
    private String batchName;
    private String issueReason;
    @Builder.Default
    private CertificateStatus status = CertificateStatus.VERIFIED;
    private Instant issuedAt;
    private String revokedReason;
    private Instant revokedAt;
    private String revokedBy;
}
