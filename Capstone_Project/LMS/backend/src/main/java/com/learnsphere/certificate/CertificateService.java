package com.learnsphere.certificate;

import com.learnsphere.batch.Batch;
import com.learnsphere.batch.BatchRepository;
import com.learnsphere.common.ApiException;
import com.learnsphere.common.PageResponse;
import com.learnsphere.course.CourseRepository;
import com.learnsphere.user.NotificationService;
import com.learnsphere.user.Role;
import com.learnsphere.user.User;
import com.learnsphere.user.UserRepository;
import com.learnsphere.user.UserStatus;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class CertificateService {

    private final CertificateRepository repository;
    private final UserRepository userRepository;
    private final CourseRepository courseRepository;
    private final BatchRepository batchRepository;
    private final NotificationService notificationService;

    public PageResponse<CertificateResponse> list(String q, CertificateStatus status, String courseId, int page, int size) {
        Pageable pageable = PageRequest.of(page, Math.min(size, 100));
        Page<Certificate> result;
        if (q != null && !q.isBlank()) {
            result = repository.findByCertificateNumberContainingIgnoreCaseOrStudentNameContainingIgnoreCaseOrCourseTitleContainingIgnoreCase(
                    q.trim(), q.trim(), q.trim(), pageable);
        } else if (status != null && courseId != null) {
            result = repository.findByStatusAndCourseId(status, courseId, pageable);
        } else if (status != null) {
            result = repository.findByStatus(status, pageable);
        } else if (courseId != null) {
            result = repository.findByCourseId(courseId, pageable);
        } else {
            result = repository.findAll(pageable);
        }
        return PageResponse.from(result.map(this::toResponse));
    }

    public CertificateResponse issue(CertificateRequest request) {
        User student = userRepository.findById(request.getStudentId())
                .orElseThrow(() -> ApiException.badRequest("Student not found."));
        if (student.getRole() != Role.STUDENT || student.getStatus() != UserStatus.ACTIVE) {
            throw ApiException.badRequest("Only active students can receive certificates.");
        }
        var course = courseRepository.findById(request.getCourseId())
                .orElseThrow(() -> ApiException.badRequest("Course not found."));
        String batchId = request.getBatchId();
        Batch batch = null;
        if (batchId != null && !batchId.isBlank()) {
            batch = batchRepository.findById(batchId)
                    .orElseThrow(() -> ApiException.badRequest("Batch not found."));
        }
        String number;
        do {
            number = "LS-" + LocalDate.now().getYear() + "-" + UUID.randomUUID().toString().substring(0, 6).toUpperCase();
        } while (repository.existsByCertificateNumber(number));
        Certificate certificate = Certificate.builder()
                .certificateNumber(number)
                .studentId(student.getId())
                .studentName(student.getFullName())
                .studentEmail(student.getEmail())
                .courseId(course.getId())
                .courseTitle(course.getTitle())
                .batchId(batchId)
                .batchName(batch == null ? null : batch.getName())
                .issueReason(request.getIssueReason() == null || request.getIssueReason().isBlank()
                        ? "Course completion" : request.getIssueReason().trim())
                .status(CertificateStatus.VERIFIED)
                .issuedAt(Instant.now())
                .build();
        CertificateResponse response = toResponse(repository.save(certificate));
        notificationService.notifyUser(student.getId(),
                "New certificate issued",
                "You have received certificate " + number + " for " + course.getTitle() + ".",
                "CERTIFICATE",
                "/certificates/" + number);
        return response;
    }

    public CertificateVerifyResponse verify(String certificateNumber) {
        Certificate certificate = repository.findByCertificateNumber(certificateNumber).orElse(null);
        if (certificate == null) {
            return CertificateVerifyResponse.builder().found(false).build();
        }
        return CertificateVerifyResponse.builder()
                .found(true)
                .certificate(toResponse(certificate))
                .build();
    }

    public CertificateResponse revoke(String id, String reason) {
        Certificate certificate = repository.findById(id)
                .orElseThrow(() -> ApiException.notFound("Certificate not found."));
        if (certificate.getStatus() == CertificateStatus.REVOKED) {
            throw ApiException.badRequest("Certificate is already revoked.");
        }
        certificate.setStatus(CertificateStatus.REVOKED);
        certificate.setRevokedReason(reason == null || reason.isBlank() ? "Revoked by admin" : reason.trim());
        certificate.setRevokedAt(Instant.now());
        certificate.setRevokedBy(com.learnsphere.security.SecurityUtils.currentUserId());
        CertificateResponse response = toResponse(repository.save(certificate));
        notificationService.notifyUser(certificate.getStudentId(),
                "Certificate revoked",
                "Certificate " + certificate.getCertificateNumber() + " has been revoked: " + response.getRevokedReason() + ".",
                "CERTIFICATE",
                "/certificates/" + certificate.getCertificateNumber());
        return response;
    }

    public CertificateResponse restore(String id) {
        Certificate certificate = repository.findById(id)
                .orElseThrow(() -> ApiException.notFound("Certificate not found."));
        if (certificate.getStatus() == CertificateStatus.VERIFIED) {
            throw ApiException.badRequest("Certificate is already verified.");
        }
        certificate.setStatus(CertificateStatus.VERIFIED);
        certificate.setRevokedReason(null);
        certificate.setRevokedAt(null);
        certificate.setRevokedBy(null);
        return toResponse(repository.save(certificate));
    }

    public CertificateResponse toResponse(Certificate certificate) {
        return CertificateResponse.builder()
                .id(certificate.getId())
                .certificateNumber(certificate.getCertificateNumber())
                .studentId(certificate.getStudentId())
                .studentName(certificate.getStudentName())
                .studentEmail(certificate.getStudentEmail())
                .courseId(certificate.getCourseId())
                .courseTitle(certificate.getCourseTitle())
                .batchId(certificate.getBatchId())
                .batchName(certificate.getBatchName())
                .issueReason(certificate.getIssueReason())
                .status(certificate.getStatus())
                .issuedAt(certificate.getIssuedAt())
                .revokedReason(certificate.getRevokedReason())
                .revokedAt(certificate.getRevokedAt())
                .revokedBy(certificate.getRevokedBy())
                .createdAt(certificate.getCreatedAt())
                .updatedAt(certificate.getUpdatedAt())
                .build();
    }
}
