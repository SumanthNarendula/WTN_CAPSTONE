package com.learnsphere.batch;

import com.learnsphere.common.ApiResponse;
import com.learnsphere.common.PageResponse;
import com.learnsphere.user.NotificationService;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/admin/batches")
@PreAuthorize("hasRole('ADMIN')")
@RequiredArgsConstructor
public class BatchController {

    private final BatchService batchService;
    private final NotificationService notificationService;

    @GetMapping
    public ResponseEntity<ApiResponse<PageResponse<BatchResponse>>> list(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String departmentId,
            @RequestParam(required = false) Boolean active,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(ApiResponse.ok(
                batchService.list(q, departmentId, active, page, size)));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<BatchResponse>> create(@RequestBody BatchRequest request) {
        BatchResponse response = batchService.create(request);
        notificationService.logAction("BATCH_CREATED", "BATCH", response.getId(),
                "Created batch " + response.getCode() + " - " + response.getName(),
                Map.of("code", response.getCode(), "department", response.getDepartmentName() == null ? "" : response.getDepartmentName()));
        return ResponseEntity.ok(ApiResponse.ok("Batch created", response));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<BatchResponse>> update(@PathVariable String id,
                                                            @RequestBody BatchRequest request) {
        BatchResponse response = batchService.update(id, request);
        notificationService.logAction("BATCH_UPDATED", "BATCH", id,
                "Updated batch " + response.getCode() + " - " + response.getName(),
                Map.of("code", response.getCode()));
        return ResponseEntity.ok(ApiResponse.ok("Batch updated", response));
    }

    @PatchMapping("/{id}/active")
    public ResponseEntity<ApiResponse<BatchResponse>> setActive(@PathVariable String id,
                                                               @RequestBody ActiveRequest request) {
        BatchResponse response = batchService.setActive(id, request.isActive());
        notificationService.logAction("BATCH_STATUS_CHANGED", "BATCH", id,
                "Batch " + response.getCode() + " set to " + response.isActive(),
                Map.of("active", response.isActive()));
        return ResponseEntity.ok(ApiResponse.ok("Batch status updated", response));
    }

    @GetMapping("/students")
    public ResponseEntity<ApiResponse<PageResponse<UserSummary>>> studentOptions(
            @RequestParam(required = false) String q,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(ApiResponse.ok(batchService.studentOptions(q, page, size)));
    }

    @GetMapping("/{id}/students")
    public ResponseEntity<ApiResponse<List<UserSummary>>> students(@PathVariable String id) {
        return ResponseEntity.ok(ApiResponse.ok(batchService.assignedStudents(id)));
    }

    @PutMapping("/{id}/students")
    public ResponseEntity<ApiResponse<BatchResponse>> replaceStudents(@PathVariable String id,
                                                                     @RequestBody BatchStudentsRequest request) {
        BatchResponse response = batchService.replaceStudents(id, request.getStudentIds());
        notificationService.logAction("BATCH_STUDENTS_REPLACED", "BATCH", id,
                "Replaced students in batch " + response.getCode(),
                Map.of("studentCount", response.getStudentCount()));
        return ResponseEntity.ok(ApiResponse.ok("Batch students updated", response));
    }

    @PostMapping("/{id}/students")
    public ResponseEntity<ApiResponse<BatchResponse>> addStudents(@PathVariable String id,
                                                                 @RequestBody BatchStudentsRequest request) {
        BatchResponse response = batchService.addStudents(id, request.getStudentIds());
        notificationService.logAction("BATCH_STUDENTS_ADDED", "BATCH", id,
                "Added students to batch " + response.getCode(),
                Map.of("studentCount", response.getStudentCount()));
        return ResponseEntity.ok(ApiResponse.ok("Students added to batch", response));
    }

    @DeleteMapping("/{id}/students/{studentId}")
    public ResponseEntity<ApiResponse<BatchResponse>> removeStudent(@PathVariable String id,
                                                                   @PathVariable String studentId) {
        BatchResponse response = batchService.removeStudent(id, studentId);
        notificationService.logAction("BATCH_STUDENT_REMOVED", "BATCH", id,
                "Removed student from batch " + response.getCode(),
                Map.of("studentId", studentId, "studentCount", response.getStudentCount()));
        return ResponseEntity.ok(ApiResponse.ok("Student removed from batch", response));
    }

    @Data
    public static class ActiveRequest {
        private boolean active;
    }
}
