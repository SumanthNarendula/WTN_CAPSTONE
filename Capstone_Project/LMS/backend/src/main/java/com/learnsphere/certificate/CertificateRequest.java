package com.learnsphere.certificate;

import lombok.Data;

@Data
public class CertificateRequest {
    private String studentId;
    private String courseId;
    private String batchId;
    private String issueReason;
}
