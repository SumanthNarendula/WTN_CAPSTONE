package com.learnsphere.analytics;

import com.learnsphere.assessment.ExamResult;
import com.learnsphere.assessment.ExamResultRepository;
import com.learnsphere.certificate.Certificate;
import com.learnsphere.certificate.CertificateRepository;
import com.learnsphere.certificate.CertificateStatus;
import com.learnsphere.course.Course;
import com.learnsphere.course.CourseRepository;
import com.learnsphere.enrollment.Enrollment;
import com.learnsphere.enrollment.EnrollmentRepository;
import com.learnsphere.exam.Exam;
import com.learnsphere.exam.ExamRepository;
import com.learnsphere.support.SupportTicket;
import com.learnsphere.support.SupportTicketRepository;
import com.learnsphere.user.Role;
import com.learnsphere.user.User;
import com.learnsphere.user.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.time.YearMonth;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AdminAnalyticsService {

    private final UserRepository userRepository;
    private final CourseRepository courseRepository;
    private final EnrollmentRepository enrollmentRepository;
    private final ExamRepository examRepository;
    private final ExamResultRepository examResultRepository;
    private final CertificateRepository certificateRepository;
    private final SupportTicketRepository supportTicketRepository;

    public AnalyticsSummary summary() {
        List<User> users = userRepository.findAll();
        List<Course> courses = courseRepository.findAll();
        List<Exam> exams = examRepository.findAll();
        List<Enrollment> enrollments = enrollmentRepository.findAll();
        List<ExamResult> results = examResultRepository.findAll();
        List<Certificate> certificates = certificateRepository.findAll();
        List<SupportTicket> tickets = supportTicketRepository.findAll();

        double averageCompletion = enrollments.stream()
                .mapToDouble(Enrollment::getProgressPercent)
                .average()
                .orElse(0);
        double averageExamPercentage = results.stream()
                .mapToDouble(ExamResult::getPercentage)
                .average()
                .orElse(0);

        return AnalyticsSummary.builder()
                .totalStudents(users.stream().filter(u -> u.getRole() == Role.STUDENT).count())
                .totalInstructors(users.stream().filter(u -> u.getRole() == Role.INSTRUCTOR).count())
                .totalAdmins(users.stream().filter(u -> u.getRole() == Role.ADMIN).count())
                .totalCourses(courses.size())
                .publishedCourses(courses.stream().filter(c -> c.getStatus() == Course.CourseStatus.PUBLISHED).count())
                .totalExams(exams.size())
                .publishedExams(exams.stream().filter(e -> e.getStatus() == Exam.ExamStatus.PUBLISHED).count())
                .totalEnrollments(enrollments.size())
                .completedEnrollments(enrollments.stream()
                        .filter(e -> "COMPLETED".equals(e.getStatus())).count())
                .totalCertificates(certificates.size())
                .verifiedCertificates(certificates.stream()
                        .filter(c -> c.getStatus() == CertificateStatus.VERIFIED).count())
                .revokedCertificates(certificates.stream()
                        .filter(c -> c.getStatus() == CertificateStatus.REVOKED).count())
                .openTickets(tickets.stream()
                        .filter(t -> t.getStatus() == com.learnsphere.support.TicketStatus.OPEN).count())
                .inProgressTickets(tickets.stream()
                        .filter(t -> t.getStatus() == com.learnsphere.support.TicketStatus.IN_PROGRESS).count())
                .resolvedTickets(tickets.stream()
                        .filter(t -> t.getStatus() == com.learnsphere.support.TicketStatus.RESOLVED).count())
                .closedTickets(tickets.stream()
                        .filter(t -> t.getStatus() == com.learnsphere.support.TicketStatus.CLOSED).count())
                .averageCompletion(averageCompletion)
                .averageExamPercentage(averageExamPercentage)
                .build();
    }

    public List<GrowthPoint> growth(int months) {
        int count = Math.max(1, Math.min(months, 24));
        YearMonth start = YearMonth.now().minusMonths(count - 1);
        Map<YearMonth, GrowthPoint> points = new LinkedHashMap<>();
        for (int i = 0; i < count; i++) {
            YearMonth month = start.plusMonths(i);
            points.put(month, GrowthPoint.builder().month(month.toString()).build());
        }

        Instant since = start.atDay(1).atStartOfDay(ZoneId.systemDefault()).toInstant();
        userRepository.findAll().stream()
                .filter(u -> u.getRole() == Role.STUDENT && u.getCreatedAt() != null && u.getCreatedAt().isAfter(since.minusSeconds(1)))
                .forEach(u -> add(points, u.getCreatedAt(), point -> point.setNewStudents(point.getNewStudents() + 1)));
        enrollmentRepository.findAll().stream()
                .filter(e -> e.getCreatedAt() != null && e.getCreatedAt().isAfter(since.minusSeconds(1)))
                .forEach(e -> add(points, e.getCreatedAt(), point -> point.setNewEnrollments(point.getNewEnrollments() + 1)));
        examRepository.findAll().stream()
                .filter(e -> e.getCreatedAt() != null && e.getCreatedAt().isAfter(since.minusSeconds(1)))
                .forEach(e -> add(points, e.getCreatedAt(), point -> point.setNewExams(point.getNewExams() + 1)));

        return new ArrayList<>(points.values());
    }

    private void add(Map<YearMonth, GrowthPoint> points, Instant timestamp,
                     java.util.function.Consumer<GrowthPoint> modifier) {
        YearMonth month = YearMonth.from(timestamp.atZone(ZoneId.systemDefault()).toLocalDate());
        GrowthPoint point = points.get(month);
        if (point != null) modifier.accept(point);
    }

    public List<CourseEnrollmentPoint> courseEnrollment() {
        List<Course> courses = courseRepository.findAll();
        List<Enrollment> enrollments = enrollmentRepository.findAll();
        List<Certificate> certificates = certificateRepository.findAll();

        Map<String, List<Enrollment>> enrollmentsByCourse = enrollments.stream()
                .collect(Collectors.groupingBy(Enrollment::getCourseId));
        Map<String, Long> certificatesByCourse = certificates.stream()
                .collect(Collectors.groupingBy(Certificate::getCourseId, Collectors.counting()));

        return courses.stream().map(course -> {
            List<Enrollment> courseEnrollments = enrollmentsByCourse.getOrDefault(course.getId(), List.of());
            double average = courseEnrollments.stream()
                    .mapToDouble(Enrollment::getProgressPercent)
                    .average()
                    .orElse(0);
            long completed = courseEnrollments.stream()
                    .filter(e -> "COMPLETED".equals(e.getStatus()))
                    .count();
            return CourseEnrollmentPoint.builder()
                    .courseId(course.getId())
                    .courseTitle(course.getTitle())
                    .enrolled(courseEnrollments.size())
                    .completed(completed)
                    .averageProgress(average)
                    .certificatesIssued(certificatesByCourse.getOrDefault(course.getId(), 0L))
                    .build();
        }).sorted((a, b) -> Long.compare(b.getEnrolled(), a.getEnrolled())).toList();
    }

    public List<ExamPerformancePoint> examPerformance() {
        List<Exam> exams = examRepository.findAll();
        List<ExamResult> results = examResultRepository.findAll();

        Map<String, List<ExamResult>> resultsByExam = results.stream()
                .collect(Collectors.groupingBy(ExamResult::getExamId));

        return exams.stream().map(exam -> {
            List<ExamResult> examResults = resultsByExam.getOrDefault(exam.getId(), List.of());
            double average = examResults.stream()
                    .mapToDouble(ExamResult::getPercentage)
                    .average()
                    .orElse(0);
            double passRate = examResults.isEmpty() ? 0
                    : examResults.stream().filter(r -> r.getPercentage() >= 40).count()
                    * 100.0 / examResults.size();
            return ExamPerformancePoint.builder()
                    .examId(exam.getId())
                    .examTitle(exam.getTitle())
                    .courseId(exam.getCourseId())
                    .courseTitle(exam.getCourseTitle())
                    .status(exam.getStatus().name())
                    .results(examResults.size())
                    .averagePercentage(average)
                    .passRate(passRate)
                    .build();
        }).sorted((a, b) -> Long.compare(b.getResults(), a.getResults())).toList();
    }

    public AnalyticsDashboard dashboard(int months) {
        return AnalyticsDashboard.builder()
                .summary(summary())
                .growth(growth(months))
                .courseEnrollment(courseEnrollment())
                .examPerformance(examPerformance())
                .build();
    }

    public String exportCsv(String type) {
        StringBuilder csv = new StringBuilder();
        if ("all".equalsIgnoreCase(type) || "summary".equalsIgnoreCase(type)) {
            csv.append("Metric,Value\n");
            AnalyticsSummary summary = summary();
            csv.append("Total Students,").append(summary.getTotalStudents()).append('\n');
            csv.append("Total Instructors,").append(summary.getTotalInstructors()).append('\n');
            csv.append("Total Admins,").append(summary.getTotalAdmins()).append('\n');
            csv.append("Total Courses,").append(summary.getTotalCourses()).append('\n');
            csv.append("Published Courses,").append(summary.getPublishedCourses()).append('\n');
            csv.append("Total Exams,").append(summary.getTotalExams()).append('\n');
            csv.append("Published Exams,").append(summary.getPublishedExams()).append('\n');
            csv.append("Total Enrollments,").append(summary.getTotalEnrollments()).append('\n');
            csv.append("Completed Enrollments,").append(summary.getCompletedEnrollments()).append('\n');
            csv.append("Total Certificates,").append(summary.getTotalCertificates()).append('\n');
            csv.append("Verified Certificates,").append(summary.getVerifiedCertificates()).append('\n');
            csv.append("Revoked Certificates,").append(summary.getRevokedCertificates()).append('\n');
            csv.append("Open Tickets,").append(summary.getOpenTickets()).append('\n');
            csv.append("In Progress Tickets,").append(summary.getInProgressTickets()).append('\n');
            csv.append("Resolved Tickets,").append(summary.getResolvedTickets()).append('\n');
            csv.append("Closed Tickets,").append(summary.getClosedTickets()).append('\n');
            csv.append("Average Completion,").append(round(summary.getAverageCompletion())).append('\n');
            csv.append("Average Exam Percentage,").append(round(summary.getAverageExamPercentage())).append('\n');
        }
        if ("all".equalsIgnoreCase(type) || "growth".equalsIgnoreCase(type)) {
            csv.append("Month,New Students,New Enrollments,New Exams\n");
            growth(12).forEach(point -> csv.append(point.getMonth())
                    .append(',').append(point.getNewStudents())
                    .append(',').append(point.getNewEnrollments())
                    .append(',').append(point.getNewExams()).append('\n'));
        }
        if ("all".equalsIgnoreCase(type) || "enrollment".equalsIgnoreCase(type)) {
            csv.append("Course ID,Course Title,Enrolled,Completed,Average Progress,Certificates Issued\n");
            courseEnrollment().forEach(point -> csv.append(escape(point.getCourseId()))
                    .append(',').append(escape(point.getCourseTitle()))
                    .append(',').append(point.getEnrolled())
                    .append(',').append(point.getCompleted())
                    .append(',').append(round(point.getAverageProgress()))
                    .append(',').append(point.getCertificatesIssued()).append('\n'));
        }
        if ("all".equalsIgnoreCase(type) || "exams".equalsIgnoreCase(type)) {
            csv.append("Exam ID,Exam Title,Course ID,Course Title,Status,Results,Average Percentage,Pass Rate\n");
            examPerformance().forEach(point -> csv.append(escape(point.getExamId()))
                    .append(',').append(escape(point.getExamTitle()))
                    .append(',').append(escape(point.getCourseId()))
                    .append(',').append(escape(point.getCourseTitle()))
                    .append(',').append(escape(point.getStatus()))
                    .append(',').append(point.getResults())
                    .append(',').append(round(point.getAveragePercentage()))
                    .append(',').append(round(point.getPassRate())).append('\n'));
        }
        return csv.toString();
    }

    private double round(double value) {
        return Math.round(value * 100.0) / 100.0;
    }

    private String escape(String value) {
        if (value == null) return "";
        if (value.contains(",") || value.contains("\"") || value.contains("\n")) {
            return "\"" + value.replace("\"", "\"\"") + "\"";
        }
        return value;
    }
}
