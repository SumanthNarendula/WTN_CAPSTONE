package com.learnsphere.department;

import com.learnsphere.common.ApiException;
import com.learnsphere.common.ApiResponse;
import com.learnsphere.common.PageResponse;
import com.learnsphere.user.NotificationService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/admin/departments")
@PreAuthorize("hasRole('ADMIN')")
@RequiredArgsConstructor
public class DepartmentController {

    private final DepartmentService departmentService;
    private final NotificationService notificationService;

    @GetMapping
    public ResponseEntity<ApiResponse<PageResponse<DepartmentResponse>>> list(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) Boolean active,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(ApiResponse.ok(
                departmentService.list(q, active, page, size)));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<DepartmentResponse>> create(
            @Valid @RequestBody DepartmentRequest request) {
        DepartmentResponse response = departmentService.create(request);
        notificationService.logAction("DEPARTMENT_CREATED", "DEPARTMENT", response.getId(),
                "Created department " + response.getCode() + " - " + response.getName(),
                Map.of("code", response.getCode(), "name", response.getName()));
        return ResponseEntity.ok(ApiResponse.ok("Department created", response));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<DepartmentResponse>> update(
            @PathVariable String id, @Valid @RequestBody DepartmentRequest request) {
        DepartmentResponse response = departmentService.update(id, request);
        notificationService.logAction("DEPARTMENT_UPDATED", "DEPARTMENT", id,
                "Updated department " + response.getCode() + " - " + response.getName(),
                Map.of("code", response.getCode()));
        return ResponseEntity.ok(ApiResponse.ok("Department updated", response));
    }

    @PatchMapping("/{id}/active")
    public ResponseEntity<ApiResponse<DepartmentResponse>> setActive(
            @PathVariable String id, @RequestBody ActiveRequest request) {
        DepartmentResponse response = departmentService.setActive(id, request.isActive());
        notificationService.logAction("DEPARTMENT_STATUS_CHANGED", "DEPARTMENT", id,
                "Department " + response.getCode() + " set to " + response.isActive(),
                Map.of("active", response.isActive()));
        return ResponseEntity.ok(ApiResponse.ok("Department status updated", response));
    }

    @Data
    public static class ActiveRequest {
        private boolean active;
    }
}
