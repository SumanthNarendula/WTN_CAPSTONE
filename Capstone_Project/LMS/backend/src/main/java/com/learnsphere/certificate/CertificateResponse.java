package com.learnsphere.certificate;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CertificateResponse {
    private String id;
    private String certificateNumber;
    private String studentId;
    private String studentName;
    private String studentEmail;
    private String courseId;
    private String courseTitle;
    private String batchId;
    private String batchName;
    private String issueReason;
    private CertificateStatus status;
    private Instant issuedAt;
    private String revokedReason;
    private Instant revokedAt;
    private String revokedBy;
    private Instant createdAt;
    private Instant updatedAt;
}
