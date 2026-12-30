package com.learnsphere.certificate;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CertificateVerifyResponse {
    private boolean found;
    private CertificateResponse certificate;
}
