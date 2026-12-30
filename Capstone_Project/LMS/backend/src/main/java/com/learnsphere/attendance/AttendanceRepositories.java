package com.learnsphere.attendance;

import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;
import java.util.Optional;

public interface AttendanceRepositories {
    interface SessionRepo extends MongoRepository<AttendanceDocuments.ClassSession, String> {
        List<AttendanceDocuments.ClassSession> findByCourseIdOrderByCreatedAtDesc(String courseId);
        List<AttendanceDocuments.ClassSession> findByInstructorIdOrderByCreatedAtDesc(String instructorId);
        long countByCourseId(String courseId);
    }
    interface RecordRepo extends MongoRepository<AttendanceDocuments.AttendanceRecord, String> {
        Optional<AttendanceDocuments.AttendanceRecord> findBySessionIdAndStudentId(String sessionId, String studentId);
        boolean existsBySessionIdAndStudentId(String sessionId, String studentId);
        List<AttendanceDocuments.AttendanceRecord> findByStudentIdOrderByMarkedAtDesc(String studentId);
        List<AttendanceDocuments.AttendanceRecord> findByCourseId(String courseId);
        List<AttendanceDocuments.AttendanceRecord> findBySessionId(String sessionId);
        long countByStudentIdAndStatus(String studentId, String status);
    }
    interface ParticipationRepo extends MongoRepository<AttendanceDocuments.ParticipationRecord, String> {
        List<AttendanceDocuments.ParticipationRecord> findByStudentIdOrderByCreatedAtDesc(String studentId);
        List<AttendanceDocuments.ParticipationRecord> findByCourseId(String courseId);
    }
}
