package com.learnsphere.analytics;

import com.learnsphere.common.ApiResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;

@RestController
@RequestMapping("/api/v1/admin/analytics")
@PreAuthorize("hasRole('ADMIN')")
@RequiredArgsConstructor
public class AdminAnalyticsController {

    private final AdminAnalyticsService analyticsService;

    @GetMapping("/summary")
    public ResponseEntity<ApiResponse<AnalyticsSummary>> summary() {
        return ResponseEntity.ok(ApiResponse.ok(analyticsService.summary()));
    }

    @GetMapping("/growth")
    public ResponseEntity<ApiResponse<java.util.List<GrowthPoint>>> growth(
            @RequestParam(defaultValue = "12") int months) {
        return ResponseEntity.ok(ApiResponse.ok(analyticsService.growth(months)));
    }

    @GetMapping("/enrollment")
    public ResponseEntity<ApiResponse<java.util.List<CourseEnrollmentPoint>>> enrollment() {
        return ResponseEntity.ok(ApiResponse.ok(analyticsService.courseEnrollment()));
    }

    @GetMapping("/exams")
    public ResponseEntity<ApiResponse<java.util.List<ExamPerformancePoint>>> exams() {
        return ResponseEntity.ok(ApiResponse.ok(analyticsService.examPerformance()));
    }

    @GetMapping("/dashboard")
    public ResponseEntity<ApiResponse<AnalyticsDashboard>> dashboard(
            @RequestParam(defaultValue = "12") int months) {
        return ResponseEntity.ok(ApiResponse.ok(analyticsService.dashboard(months)));
    }

    @GetMapping("/export")
    public ResponseEntity<String> export(@RequestParam(defaultValue = "all") String type) {
        String csv = analyticsService.exportCsv(type);
        return ResponseEntity.ok()
                .contentType(org.springframework.http.MediaType.TEXT_PLAIN)
                .header("Content-Disposition", "attachment; filename=\"learnsphere-analytics-"
                        + URLEncoder.encode(type + "-" + java.time.LocalDate.now(), StandardCharsets.UTF_8) + ".csv\"")
                .body(csv);
    }
}
