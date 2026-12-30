package com.learnsphere.exam;

import com.learnsphere.common.ApiResponse;
import com.learnsphere.common.PageResponse;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/admin/exams")
@PreAuthorize("hasRole('ADMIN')")
@RequiredArgsConstructor
public class AdminExamController {

    private final AdminExamService examService;

    @GetMapping
    public ResponseEntity<ApiResponse<PageResponse<AdminExamResponse>>> list(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String courseId,
            @RequestParam(required = false) Exam.ExamStatus status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(ApiResponse.ok(
                examService.list(q, courseId, status, page, size)));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<ApiResponse<AdminExamResponse>> changeStatus(
            @PathVariable String id, @Valid @RequestBody ExamStatusRequest request) {
        return ResponseEntity.ok(ApiResponse.ok("Exam status updated",
                examService.changeStatus(id, request.getStatus())));
    }

    @PostMapping("/{id}/release-results")
    public ResponseEntity<ApiResponse<AdminExamResponse>> releaseResults(
            @PathVariable String id, @RequestBody ReleaseRequest request) {
        boolean released = request.getReleased() == null || request.getReleased();
        return ResponseEntity.ok(ApiResponse.ok("Results release updated",
                examService.releaseResults(id, released)));
    }

    @Data
    public static class ExamStatusRequest {
        @NotNull(message = "Exam status is required")
        private Exam.ExamStatus status;
    }

    @Data
    public static class ReleaseRequest {
        private Boolean released;
    }
}
