package com.learnsphere.analytics;

import com.learnsphere.assessment.ExamResult;
import com.learnsphere.assessment.ExamResultRepository;
import com.learnsphere.attendance.AttendanceRepositories;
import com.learnsphere.common.ApiResponse;
import com.learnsphere.course.Course;
import com.learnsphere.course.CourseRepository;
import com.learnsphere.enrollment.Enrollment;
import com.learnsphere.enrollment.EnrollmentRepository;
import com.learnsphere.exam.Exam;
import com.learnsphere.exam.ExamRepository;
import com.learnsphere.forum.ForumRepositories;
import com.learnsphere.learning.KnowledgeGapRepository;
import com.learnsphere.placement.PlacementRepositories;
import com.learnsphere.revision.RevisionTaskRepository;
import com.learnsphere.security.SecurityUtils;
import com.learnsphere.user.NotificationRepository;
import com.learnsphere.user.Role;
import com.learnsphere.user.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.util.*;

@RestController
@RequestMapping("/api/v1/analytics")
@RequiredArgsConstructor
public class AnalyticsController {

    private final UserRepository userRepo;
    private final CourseRepository courseRepo;
    private final EnrollmentRepository enrollmentRepo;
    private final ExamRepository examRepo;
    private final ExamResultRepository resultRepo;
    private final RevisionTaskRepository taskRepo;
    private final KnowledgeGapRepository gapRepo;
    private final AttendanceRepositories.SessionRepo sessionRepo;
    private final AttendanceRepositories.RecordRepo recordRepo;
    private final NotificationRepository notificationRepo;
    private final ForumRepositories.ReportRepo reportRepo;
    private final PlacementRepositories.SkillGapReportRepo skillGapRepo;
    private final PlacementRepositories.AssessmentRepo placementAssessmentRepo;

    @GetMapping("/student")
    public ResponseEntity<ApiResponse<Map<String, Object>>> studentDashboard() {
        String uid = SecurityUtils.currentUserId();
        List<Enrollment> enrollments = enrollmentRepo.findByStudentId(uid);
        double avgProgress = enrollments.isEmpty() ? 0.0
                : Math.round(enrollments.stream().mapToDouble(Enrollment::getProgressPercent).average().orElse(0.0) * 10.0) / 10.0;

        List<String> enrolledIds = enrollments.stream().map(Enrollment::getCourseId).toList();
        List<Exam> upcomingExams = enrolledIds.isEmpty() ? List.of()
                : examRepo.findByCourseIdInAndStatus(enrolledIds, Exam.ExamStatus.PUBLISHED);
        upcomingExams.forEach(e -> { e.setPaperSnapshot(List.of()); e.setExtraTimeAccommodations(Map.of()); });

        List<ExamResult> results = resultRepo.findByStudentIdOrderByCreatedAtDesc(uid);
        List<ExamResult> visibleResults = new ArrayList<>();
        for (ExamResult r : results) {
            Exam exam = examRepo.findById(r.getExamId()).orElse(null);
            if (exam != null && exam.isResultsReleased()) {
                r.setReleased(true);
                visibleResults.add(r);
            }
        }

        long totalSessions = 0;
        for (String cid : enrolledIds) totalSessions += sessionRepo.countByCourseId(cid);
        long present = recordRepo.countByStudentIdAndStatus(uid, "PRESENT") + recordRepo.countByStudentIdAndStatus(uid, "LATE");
        double attendancePct = totalSessions == 0 ? 0.0 : Math.round((present * 1000.0) / totalSessions) / 10.0;

        var todayTasks = taskRepo.findByStudentIdAndDueDateLessThanEqualAndStatusOrderByDueDateAsc(uid, LocalDate.now(), "PENDING");
        var recommendedCourses = courseRepo.findByStatus(Course.CourseStatus.PUBLISHED, PageRequest.of(0, 4)).getContent();
        long unreadNotifications = notificationRepo.countByUserIdAndReadFalse(uid);

        var pAssessments = placementAssessmentRepo.findByStudentIdOrderByCreatedAtDesc(uid);
        var gapReports = skillGapRepo.findByStudentIdOrderByCreatedAtDesc(uid);
        double placementProgress = gapReports.isEmpty() ? 0.0 : gapReports.get(0).getMatchPercentage();

        Map<String, Object> data = new LinkedHashMap<>();
        data.put("enrolledCoursesCount", enrollments.size());
        data.put("averageCompletionPercent", avgProgress);
        data.put("enrollments", enrollments);
        data.put("upcomingExams", upcomingExams);
        data.put("recentResults", visibleResults.stream().limit(5).toList());
        data.put("dailyRevisionTasks", todayTasks);
        data.put("attendancePercentage", attendancePct);
        data.put("knowledgeGaps", gapRepo.findByStudentIdOrderByAccuracyPercentAsc(uid));
        data.put("recommendedCourses", recommendedCourses);
        data.put("placementProgressPercent", placementProgress);
        data.put("placementAssessmentsCount", pAssessments.size());
        data.put("unreadNotifications", unreadNotifications);
        return ResponseEntity.ok(ApiResponse.ok(data));
    }

    @GetMapping("/instructor")
    @PreAuthorize("hasAnyRole('INSTRUCTOR','ADMIN')")
    public ResponseEntity<ApiResponse<Map<String, Object>>> instructorDashboard() {
        String uid = SecurityUtils.currentUserId();
        List<Course> courses = SecurityUtils.isAdmin() ? courseRepo.findAll() : courseRepo.findByInstructorId(uid);
        long totalStudents = 0;
        double sumCompletion = 0;
        int enrollmentRecords = 0;
        List<Map<String, Object>> courseStats = new ArrayList<>();

        for (Course c : courses) {
            List<Enrollment> enr = enrollmentRepo.findByCourseId(c.getId());
            totalStudents += enr.size();
            double avgC = enr.isEmpty() ? 0.0
                    : Math.round(enr.stream().mapToDouble(Enrollment::getProgressPercent).average().orElse(0.0) * 10.0) / 10.0;
            for (Enrollment e : enr) { sumCompletion += e.getProgressPercent(); enrollmentRecords++; }
            courseStats.add(Map.of(
                    "courseId", c.getId(),
                    "title", c.getTitle(),
                    "status", c.getStatus(),
                    "enrolledCount", enr.size(),
                    "avgCompletion", avgC,
                    "attendanceSessions", sessionRepo.countByCourseId(c.getId())
            ));
        }
        List<Exam> exams = SecurityUtils.isAdmin() ? examRepo.findAll() : examRepo.findByCreatedBy(uid);
        double avgOverall = enrollmentRecords == 0 ? 0.0 : Math.round((sumCompletion / enrollmentRecords) * 10.0) / 10.0;

        return ResponseEntity.ok(ApiResponse.ok(Map.of(
                "totalCourses", courses.size(),
                "totalEnrollments", totalStudents,
                "averageCompletionPercent", avgOverall,
                "totalExams", exams.size(),
                "upcomingExams", exams.stream().limit(5).toList(),
                "courseStats", courseStats
        )));
    }

    @GetMapping("/admin")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Map<String, Object>>> adminDashboard() {
        long totalUsers = userRepo.count();
        long totalStudents = userRepo.countByRole(Role.STUDENT);
        long totalInstructors = userRepo.countByRole(Role.INSTRUCTOR);
        long totalCourses = courseRepo.count();
        long publishedCourses = courseRepo.countByStatus(Course.CourseStatus.PUBLISHED);
        long totalExams = examRepo.count();
        long openReports = reportRepo.findByStatusOrderByCreatedAtDesc("OPEN").size();

        return ResponseEntity.ok(ApiResponse.ok(Map.of(
                "totalUsers", totalUsers,
                "totalStudents", totalStudents,
                "totalInstructors", totalInstructors,
                "totalAdmins", userRepo.countByRole(Role.ADMIN),
                "totalCourses", totalCourses,
                "publishedCourses", publishedCourses,
                "totalExams", totalExams,
                "openModerationReports", openReports
        )));
    }
}
