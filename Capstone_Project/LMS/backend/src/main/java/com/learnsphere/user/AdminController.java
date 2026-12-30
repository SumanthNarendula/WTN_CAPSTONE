package com.learnsphere.user;

import com.learnsphere.common.ApiException;
import com.learnsphere.common.ApiResponse;
import com.learnsphere.common.PageResponse;
import jakarta.validation.Valid;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/admin")
@PreAuthorize("hasRole('ADMIN')")
@RequiredArgsConstructor
public class AdminController {

    private final UserRepository userRepository;
    private final AuditLogRepository auditLogRepository;
    private final PlatformSettingsRepository settingsRepository;
    private final NotificationService notificationService;

    @GetMapping("/users")
    public ResponseEntity<ApiResponse<PageResponse<UserView>>> listUsers(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) Role role,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        PageRequest pr = PageRequest.of(page, Math.min(size, 100));
        Page<User> users;
        if (q != null && !q.isBlank()) {
            users = userRepository.findByFullNameContainingIgnoreCaseOrEmailContainingIgnoreCase(q.trim(), q.trim(), pr);
        } else if (role != null) {
            users = userRepository.findByRole(role, pr);
        } else {
            users = userRepository.findAll(pr);
        }
        return ResponseEntity.ok(ApiResponse.ok(PageResponse.from(users.map(UserView::from))));
    }

    @PatchMapping("/users/{id}/role")
    public ResponseEntity<ApiResponse<UserView>> updateRole(
            @PathVariable String id, @Valid @RequestBody UpdateRoleRequest req) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> ApiException.notFound("User not found."));
        Role oldRole = user.getRole();
        user.setRole(req.getRole());
        user = userRepository.save(user);
        notificationService.logAction("USER_ROLE_CHANGED", "USER", id,
                "Changed role of " + user.getEmail() + " from " + oldRole + " to " + req.getRole(),
                Map.of("oldRole", oldRole.name(), "newRole", req.getRole().name()));
        notificationService.notifyUser(id, "Account Role Updated",
                "Your account role has been updated to " + req.getRole() + ".", "SYSTEM", "/profile");
        return ResponseEntity.ok(ApiResponse.ok("Role updated", UserView.from(user)));
    }

    @PatchMapping("/users/{id}/status")
    public ResponseEntity<ApiResponse<UserView>> updateStatus(
            @PathVariable String id, @Valid @RequestBody UpdateStatusRequest req) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> ApiException.notFound("User not found."));
        UserStatus oldStatus = user.getStatus();
        user.setStatus(req.getStatus());
        user = userRepository.save(user);
        notificationService.logAction("USER_STATUS_CHANGED", "USER", id,
                "Changed status of " + user.getEmail() + " from " + oldStatus + " to " + req.getStatus(),
                Map.of("oldStatus", oldStatus.name(), "newStatus", req.getStatus().name()));
        return ResponseEntity.ok(ApiResponse.ok("Status updated", UserView.from(user)));
    }

    @GetMapping("/audit-logs")
    public ResponseEntity<ApiResponse<PageResponse<AuditLog>>> auditLogs(
            @RequestParam(required = false) String action,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "30") int size) {
        PageRequest pr = PageRequest.of(page, Math.min(size, 100));
        Page<AuditLog> logs = (action != null && !action.isBlank())
                ? auditLogRepository.findByActionContainingIgnoreCaseOrderByCreatedAtDesc(action.trim(), pr)
                : auditLogRepository.findAllByOrderByCreatedAtDesc(pr);
        return ResponseEntity.ok(ApiResponse.ok(PageResponse.from(logs)));
    }

    @GetMapping("/settings")
    public ResponseEntity<ApiResponse<PlatformSettings>> getSettings() {
        PlatformSettings s = settingsRepository.findByKey("default")
                .orElseGet(() -> settingsRepository.save(PlatformSettings.builder().key("default").build()));
        return ResponseEntity.ok(ApiResponse.ok(s));
    }

    @PutMapping("/settings")
    public ResponseEntity<ApiResponse<PlatformSettings>> updateSettings(@RequestBody PlatformSettings req) {
        PlatformSettings s = settingsRepository.findByKey("default")
                .orElseGet(() -> PlatformSettings.builder().key("default").build());
        if (req.getPlatformName() != null) s.setPlatformName(req.getPlatformName());
        s.setAllowPublicRegistration(req.isAllowPublicRegistration());
        s.setAllowInstructorSelfSignup(req.isAllowInstructorSelfSignup());
        s.setDefaultAttendanceWindowMinutes(Math.max(1, Math.min(180, req.getDefaultAttendanceWindowMinutes())));
        s.setMaxUploadSizeMb(Math.max(1, Math.min(100, req.getMaxUploadSizeMb())));
        s.setAiFeaturesEnabled(req.isAiFeaturesEnabled());
        if (req.getSupportEmail() != null) s.setSupportEmail(req.getSupportEmail());
        if (req.getAnnouncementBanner() != null) s.setAnnouncementBanner(req.getAnnouncementBanner());
        s = settingsRepository.save(s);
        notificationService.logAction("SETTINGS_UPDATED", "SETTINGS", s.getId(), "Updated platform settings", null);
        return ResponseEntity.ok(ApiResponse.ok("Settings saved", s));
    }

    @Data
    public static class UpdateRoleRequest {
        private Role role;
    }

    @Data
    public static class UpdateStatusRequest {
        private UserStatus status;
    }

    @Data
    @lombok.Builder
    public static class UserView {
        private String id;
        private String fullName;
        private String email;
        private Role role;
        private UserStatus status;
        private String department;
        private java.time.Instant createdAt;

        public static UserView from(User u) {
            return UserView.builder()
                    .id(u.getId())
                    .fullName(u.getFullName())
                    .email(u.getEmail())
                    .role(u.getRole())
                    .status(u.getStatus())
                    .department(u.getDepartment())
                    .createdAt(u.getCreatedAt())
                    .build();
        }
    }
}
