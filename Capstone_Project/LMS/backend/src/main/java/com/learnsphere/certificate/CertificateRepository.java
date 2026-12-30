package com.learnsphere.certificate;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface CertificateRepository extends MongoRepository<Certificate, String> {
    Page<Certificate> findByCertificateNumberContainingIgnoreCaseOrStudentNameContainingIgnoreCaseOrCourseTitleContainingIgnoreCase(
            String certificateNumber, String studentName, String courseTitle, Pageable pageable);

    Page<Certificate> findByStudentId(String studentId, Pageable pageable);

    Page<Certificate> findByCourseId(String courseId, Pageable pageable);

    Page<Certificate> findByStatusAndCourseId(CertificateStatus status, String courseId, Pageable pageable);

    Page<Certificate> findByStatus(CertificateStatus status, Pageable pageable);

    boolean existsByCertificateNumber(String certificateNumber);

    java.util.Optional<Certificate> findByCertificateNumber(String certificateNumber);
}
