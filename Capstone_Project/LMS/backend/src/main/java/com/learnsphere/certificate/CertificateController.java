package com.learnsphere.certificate;

import com.learnsphere.common.ApiResponse;
import com.learnsphere.common.PageResponse;
import com.learnsphere.user.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/admin/certificates")
@PreAuthorize("hasRole('ADMIN')")
@RequiredArgsConstructor
public class CertificateController {

    private final CertificateService certificateService;
    private final NotificationService notificationService;

    @GetMapping
    public ResponseEntity<ApiResponse<PageResponse<CertificateResponse>>> list(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) CertificateStatus status,
            @RequestParam(required = false) String courseId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(ApiResponse.ok(
                certificateService.list(q, status, courseId, page, size)));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<CertificateResponse>> issue(
            @RequestBody CertificateRequest request) {
        CertificateResponse response = certificateService.issue(request);
        notificationService.logAction("CERTIFICATE_ISSUED", "CERTIFICATE", response.getId(),
                "Issued certificate " + response.getCertificateNumber() + " to " + response.getStudentName(),
                Map.of("certificateNumber", response.getCertificateNumber(), "studentId", response.getStudentId()));
        return ResponseEntity.ok(ApiResponse.ok("Certificate issued", response));
    }

    @GetMapping("/verify/{number}")
    public ResponseEntity<ApiResponse<CertificateVerifyResponse>> verify(@PathVariable String number) {
        return ResponseEntity.ok(ApiResponse.ok(certificateService.verify(number)));
    }

    @PatchMapping("/{id}/revoke")
    public ResponseEntity<ApiResponse<CertificateResponse>> revoke(@PathVariable String id,
                                                                  @RequestBody RevokeRequest request) {
        CertificateResponse response = certificateService.revoke(id, request.getReason());
        notificationService.logAction("CERTIFICATE_REVOKED", "CERTIFICATE", id,
                "Revoked certificate " + response.getCertificateNumber(),
                Map.of("reason", response.getRevokedReason()));
        return ResponseEntity.ok(ApiResponse.ok("Certificate revoked", response));
    }

    @PatchMapping("/{id}/restore")
    public ResponseEntity<ApiResponse<CertificateResponse>> restore(@PathVariable String id) {
        CertificateResponse response = certificateService.restore(id);
        notificationService.logAction("CERTIFICATE_RESTORED", "CERTIFICATE", id,
                "Restored certificate " + response.getCertificateNumber(),
                Map.of("status", response.getStatus().name()));
        return ResponseEntity.ok(ApiResponse.ok("Certificate restored", response));
    }

    @lombok.Data
    public static class RevokeRequest {
        private String reason;
    }
}
