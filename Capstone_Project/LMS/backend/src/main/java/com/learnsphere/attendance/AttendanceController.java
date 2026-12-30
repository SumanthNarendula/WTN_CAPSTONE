package com.learnsphere.attendance;

import com.learnsphere.common.ApiException;
import com.learnsphere.common.ApiResponse;
import com.learnsphere.course.Course;
import com.learnsphere.course.CourseRepository;
import com.learnsphere.course.CourseService;
import com.learnsphere.enrollment.Enrollment;
import com.learnsphere.enrollment.EnrollmentRepository;
import com.learnsphere.user.User;
import com.learnsphere.user.UserRepository;
import com.learnsphere.security.SecurityUtils;
import com.learnsphere.user.NotificationService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.security.SecureRandom;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.*;

@RestController
@RequestMapping("/api/v1/attendance")
@RequiredArgsConstructor
public class AttendanceController {

    private final AttendanceRepositories.SessionRepo sessionRepo;
    private final AttendanceRepositories.RecordRepo recordRepo;
    private final AttendanceRepositories.ParticipationRepo participationRepo;
    private final CourseRepository courseRepository;
    private final CourseService courseService;
    private final EnrollmentRepository enrollmentRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;
    private final SecureRandom random = new SecureRandom();

    @PostMapping("/sessions")
    @PreAuthorize("hasAnyRole('INSTRUCTOR','ADMIN')")
    public ResponseEntity<ApiResponse<AttendanceDocuments.ClassSession>> createSession(@Valid @RequestBody CreateSessionRequest req) {
        Course course = courseRepository.findById(req.getCourseId())
                .orElseThrow(() -> ApiException.notFound("Course not found."));
        courseService.verifyOwnerOrAdmin(course);

        int windowMinutes = req.getWindowMinutes() > 0 ? Math.min(180, req.getWindowMinutes()) : 15;
        String code = String.format("%06d", random.nextInt(1_000_000));
        Instant now = Instant.now();

        AttendanceDocuments.ClassSession session = sessionRepo.save(AttendanceDocuments.ClassSession.builder()
                .courseId(course.getId())
                .courseTitle(course.getTitle())
                .title(req.getTitle().trim())
                .instructorId(SecurityUtils.currentUserId())
                .sessionCode(code)
                .startsAt(now)
                .expiresAt(now.plus(windowMinutes, ChronoUnit.MINUTES))
                .active(true)
                .build());
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok("Attendance session created", session));
    }

    @GetMapping("/sessions")
    public ResponseEntity<ApiResponse<List<AttendanceDocuments.ClassSession>>> listSessions(
            @RequestParam(required = false) String courseId) {
        if (SecurityUtils.isInstructorOrAdmin()) {
            if (courseId != null && !courseId.isBlank()) {
                Course course = courseRepository.findById(courseId)
                        .orElseThrow(() -> ApiException.notFound("Course not found."));
                courseService.verifyOwnerOrAdmin(course);
                return ResponseEntity.ok(ApiResponse.ok(sessionRepo.findByCourseIdOrderByCreatedAtDesc(courseId)));
            }
            return ResponseEntity.ok(ApiResponse.ok(SecurityUtils.isAdmin()
                    ? sessionRepo.findAll()
                    : sessionRepo.findByInstructorIdOrderByCreatedAtDesc(SecurityUtils.currentUserId())));
        }
        // Student sees sessions of enrolled courses WITHOUT the secret sessionCode!
        List<String> courseIds = enrollmentRepository.findByStudentId(SecurityUtils.currentUserId()).stream()
                .map(Enrollment::getCourseId).toList();
        List<AttendanceDocuments.ClassSession> sessions = new ArrayList<>();
        for (String cid : courseIds) {
            if (courseId == null || courseId.equals(cid)) {
                sessions.addAll(sessionRepo.findByCourseIdOrderByCreatedAtDesc(cid));
            }
        }
        sessions.forEach(s -> s.setSessionCode(null));
        return ResponseEntity.ok(ApiResponse.ok(sessions));
    }

    @PostMapping("/sessions/{id}/mark")
    public ResponseEntity<ApiResponse<AttendanceDocuments.AttendanceRecord>> markByCode(
            @PathVariable String id, @Valid @RequestBody MarkRequest req) {
        var user = SecurityUtils.currentUser();
        AttendanceDocuments.ClassSession session = sessionRepo.findById(id)
                .orElseThrow(() -> ApiException.notFound("Attendance session not found."));
        if (!enrollmentRepository.existsByStudentIdAndCourseId(user.getId(), session.getCourseId())) {
            throw ApiException.forbidden("You are not enrolled in this course.");
        }
        if (!session.isActive() || Instant.now().isAfter(session.getExpiresAt())) {
            throw ApiException.badRequest("SESSION_CLOSED", "This attendance session has closed or expired.");
        }
        if (!session.getSessionCode().equals(req.getSessionCode().trim())) {
            throw ApiException.badRequest("INVALID_CODE", "Invalid attendance session code.");
        }
        if (recordRepo.existsBySessionIdAndStudentId(id, user.getId())) {
            throw ApiException.conflict("Attendance has already been recorded for this session.");
        }

        AttendanceDocuments.AttendanceRecord record = recordRepo.save(AttendanceDocuments.AttendanceRecord.builder()
                .sessionId(id)
                .courseId(session.getCourseId())
                .studentId(user.getId())
                .studentName(user.getFullName())
                .status("PRESENT")
                .method("CODE")
                .markedAt(Instant.now())
                .build());
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok("Attendance marked", record));
    }

    @PostMapping("/sessions/{id}/close")
    @PreAuthorize("hasAnyRole('INSTRUCTOR','ADMIN')")
    public ResponseEntity<ApiResponse<AttendanceDocuments.ClassSession>> closeSession(@PathVariable String id) {
        AttendanceDocuments.ClassSession session = sessionRepo.findById(id)
                .orElseThrow(() -> ApiException.notFound("Session not found."));
        Course course = courseRepository.findById(session.getCourseId())
                .orElseThrow(() -> ApiException.notFound("Course not found."));
        courseService.verifyOwnerOrAdmin(course);
        session.setActive(false);
        return ResponseEntity.ok(ApiResponse.ok("Session closed", sessionRepo.save(session)));
    }

    @PostMapping("/records/manual")
    @PreAuthorize("hasAnyRole('INSTRUCTOR','ADMIN')")
    public ResponseEntity<ApiResponse<AttendanceDocuments.AttendanceRecord>> manualMark(@RequestBody ManualMarkRequest req) {
        AttendanceDocuments.ClassSession session = sessionRepo.findById(req.getSessionId())
                .orElseThrow(() -> ApiException.notFound("Session not found."));
        Course course = courseRepository.findById(session.getCourseId())
                .orElseThrow(() -> ApiException.notFound("Course not found."));
        courseService.verifyOwnerOrAdmin(course);

        AttendanceDocuments.AttendanceRecord rec = recordRepo.findBySessionIdAndStudentId(req.getSessionId(), req.getStudentId())
                .orElseGet(() -> AttendanceDocuments.AttendanceRecord.builder()
                        .sessionId(req.getSessionId())
                        .courseId(session.getCourseId())
                        .studentId(req.getStudentId())
                        .studentName(req.getStudentName())
                        .build());
        rec.setStatus(req.getStatus().toUpperCase());
        rec.setMethod("INSTRUCTOR_MANUAL");
        rec.setMarkedAt(Instant.now());
        rec.setCorrectionNote(req.getCorrectionNote());
        rec = recordRepo.save(rec);
        notificationService.logAction("ATTENDANCE_CORRECTED", "ATTENDANCE", rec.getId(),
                "Manual attendance " + rec.getStatus() + " for student " + req.getStudentId(), null);
        return ResponseEntity.ok(ApiResponse.ok("Attendance record saved", rec));
    }

    @GetMapping("/me")
    public ResponseEntity<ApiResponse<Map<String, Object>>> myAttendance() {
        String uid = SecurityUtils.currentUserId();
        List<AttendanceDocuments.AttendanceRecord> records = recordRepo.findByStudentIdOrderByMarkedAtDesc(uid);
        List<String> enrolledCourseIds = enrollmentRepository.findByStudentId(uid).stream()
                .map(Enrollment::getCourseId).toList();
        long totalSessions = 0;
        for (String cid : enrolledCourseIds) {
            totalSessions += sessionRepo.countByCourseId(cid);
        }
        long present = records.stream().filter(r -> "PRESENT".equals(r.getStatus()) || "LATE".equals(r.getStatus())).count();
        double pct = totalSessions == 0 ? 0.0 : Math.round((present * 1000.0) / totalSessions) / 10.0;
        return ResponseEntity.ok(ApiResponse.ok(Map.of(
                "totalSessions", totalSessions,
                "attendedSessions", present,
                "attendancePercentage", pct,
                "records", records,
                "participation", participationRepo.findByStudentIdOrderByCreatedAtDesc(uid)
        )));
    }

    @GetMapping("/sessions/{id}/roster")
    @PreAuthorize("hasAnyRole('INSTRUCTOR','ADMIN')")
    public ResponseEntity<ApiResponse<AttendanceDocuments.SessionRoster>> roster(@PathVariable String id) {
        AttendanceDocuments.ClassSession session = sessionRepo.findById(id)
                .orElseThrow(() -> ApiException.notFound("Attendance session not found."));
        Course course = courseRepository.findById(session.getCourseId())
                .orElseThrow(() -> ApiException.notFound("Course not found."));
        courseService.verifyOwnerOrAdmin(course);

        List<AttendanceDocuments.AttendanceRecord> records = recordRepo.findBySessionId(id);
        Map<String, AttendanceDocuments.AttendanceRecord> byStudent = new HashMap<>();
        for (AttendanceDocuments.AttendanceRecord record : records) {
            byStudent.put(record.getStudentId(), record);
        }

        List<AttendanceDocuments.RosterStudent> students = new ArrayList<>();
        for (Enrollment enrollment : enrollmentRepository.findByCourseId(session.getCourseId())) {
            if ("DROPPED".equals(enrollment.getStatus())) continue;
            User user = userRepository.findById(enrollment.getStudentId()).orElse(null);
            AttendanceDocuments.AttendanceRecord record = byStudent.get(enrollment.getStudentId());
            String status = record == null ? "ABSENT" : normalizeStatus(record.getStatus());
            students.add(AttendanceDocuments.RosterStudent.builder()
                    .id(enrollment.getStudentId())
                    .name(user != null ? user.getFullName() : enrollment.getStudentId())
                    .email(user != null ? user.getEmail() : "")
                    .status(status)
                    .method(record != null ? record.getMethod() : null)
                    .markedAt(record != null ? record.getMarkedAt() : null)
                    .build());
        }
        students.sort(Comparator.comparing(AttendanceDocuments.RosterStudent::getName, String.CASE_INSENSITIVE_ORDER));

        long total = students.size();
        long present = students.stream().filter(s -> "PRESENT".equals(s.getStatus())).count();
        long absent = total - present;
        double percentage = total == 0 ? 0.0 : Math.round(present * 1000.0 / total) / 10.0;

        AttendanceDocuments.SessionRoster body = AttendanceDocuments.SessionRoster.builder()
                .id(session.getId())
                .courseId(session.getCourseId())
                .courseTitle(session.getCourseTitle())
                .title(session.getTitle())
                .startsAt(session.getStartsAt())
                .expiresAt(session.getExpiresAt())
                .active(session.isActive())
                .students(students)
                .totals(AttendanceDocuments.RosterTotals.builder()
                        .total(total)
                        .present(present)
                        .absent(absent)
                        .percentage(percentage)
                        .build())
                .build();
        return ResponseEntity.ok(ApiResponse.ok("Attendance roster loaded", body));
    }

    private static String normalizeStatus(String status) {
        if (status == null) return "ABSENT";
        return switch (status.toUpperCase()) {
            case "PRESENT", "LATE" -> "PRESENT";
            default -> "ABSENT";
        };
    }

    @GetMapping("/courses/{courseId}/report")
    @PreAuthorize("hasAnyRole('INSTRUCTOR','ADMIN')")
    public ResponseEntity<ApiResponse<Map<String, Object>>> courseReport(@PathVariable String courseId) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> ApiException.notFound("Course not found."));
        courseService.verifyOwnerOrAdmin(course);
        var sessions = sessionRepo.findByCourseIdOrderByCreatedAtDesc(courseId);
        var records = recordRepo.findByCourseId(courseId);
        return ResponseEntity.ok(ApiResponse.ok(Map.of(
                "courseId", courseId,
                "courseTitle", course.getTitle(),
                "totalSessions", sessions.size(),
                "sessions", sessions,
                "records", records
        )));
    }

    @Data public static class CreateSessionRequest {
        @NotBlank(message = "Course ID is required") private String courseId;
        @NotBlank(message = "Session title is required") private String title;
        private int windowMinutes = 15;
    }
    @Data public static class MarkRequest {
        @NotBlank(message = "Session code is required") private String sessionCode;
    }
    @Data public static class ManualMarkRequest {
        private String sessionId;
        private String studentId;
        private String studentName;
        private String status = "PRESENT";
        private String correctionNote;
    }
}
