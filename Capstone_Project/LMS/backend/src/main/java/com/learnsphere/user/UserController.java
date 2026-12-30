package com.learnsphere.user;

import com.learnsphere.common.ApiException;
import com.learnsphere.common.ApiResponse;
import com.learnsphere.security.SecurityUtils;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Size;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/users")
@RequiredArgsConstructor
public class UserController {

    private final UserRepository userRepository;
    private final UserProfileRepository profileRepository;
    private final PasswordEncoder passwordEncoder;

    @GetMapping("/me")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getMe() {
        String userId = SecurityUtils.currentUserId();
        User user = userRepository.findById(userId)
                .orElseThrow(() -> ApiException.notFound("User not found."));
        UserProfile profile = profileRepository.findByUserId(userId)
                .orElseGet(() -> profileRepository.save(UserProfile.builder().userId(userId).build()));
        return ResponseEntity.ok(ApiResponse.ok(Map.of(
                "id", user.getId(),
                "fullName", user.getFullName(),
                "email", user.getEmail(),
                "role", user.getRole(),
                "status", user.getStatus(),
                "department", user.getDepartment() == null ? "" : user.getDepartment(),
                "avatarUrl", user.getAvatarUrl() == null ? "" : user.getAvatarUrl(),
                "profile", profile
        )));
    }

    @PatchMapping("/me")
    public ResponseEntity<ApiResponse<Map<String, Object>>> updateMe(@Valid @RequestBody UpdateProfileRequest req) {
        String userId = SecurityUtils.currentUserId();
        User user = userRepository.findById(userId)
                .orElseThrow(() -> ApiException.notFound("User not found."));
        if (req.getFullName() != null && !req.getFullName().isBlank()) user.setFullName(req.getFullName().trim());
        if (req.getDepartment() != null) user.setDepartment(req.getDepartment().trim());
        if (req.getAvatarUrl() != null) user.setAvatarUrl(req.getAvatarUrl().trim());
        userRepository.save(user);

        UserProfile profile = profileRepository.findByUserId(userId)
                .orElseGet(() -> UserProfile.builder().userId(userId).build());
        if (req.getBio() != null) profile.setBio(req.getBio());
        if (req.getPhone() != null) profile.setPhone(req.getPhone());
        if (req.getInstitution() != null) profile.setInstitution(req.getInstitution());
        if (req.getGraduationYear() != null) profile.setGraduationYear(req.getGraduationYear());
        if (req.getTargetRole() != null) profile.setTargetRole(req.getTargetRole());
        if (req.getGithubUrl() != null) profile.setGithubUrl(req.getGithubUrl());
        if (req.getLinkedinUrl() != null) profile.setLinkedinUrl(req.getLinkedinUrl());
        if (req.getSkills() != null) profile.setSkills(req.getSkills());
        if (req.getHighContrastMode() != null) profile.setHighContrastMode(req.getHighContrastMode());
        if (req.getFontScalePercent() != null) {
            profile.setFontScalePercent(Math.max(85, Math.min(150, req.getFontScalePercent())));
        }
        profileRepository.save(profile);

        return ResponseEntity.ok(ApiResponse.ok("Profile updated", Map.of("user", user.getFullName(), "profile", profile)));
    }

    @PutMapping("/me")
    public ResponseEntity<ApiResponse<Map<String, Object>>> replaceMe(@Valid @RequestBody UpdateProfileRequest req) {
        return updateMe(req);
    }

    @PostMapping("/me/change-password")
    public ResponseEntity<ApiResponse<Void>> changePassword(@Valid @RequestBody ChangePasswordRequest req) {
        User user = userRepository.findById(SecurityUtils.currentUserId())
                .orElseThrow(() -> ApiException.notFound("User not found."));
        if (!passwordEncoder.matches(req.getCurrentPassword(), user.getPasswordHash())) {
            throw ApiException.badRequest("INVALID_PASSWORD", "Current password is incorrect.");
        }
        user.setPasswordHash(passwordEncoder.encode(req.getNewPassword()));
        userRepository.save(user);
        return ResponseEntity.ok(ApiResponse.ok("Password updated successfully", null));
    }

    @Data
    public static class UpdateProfileRequest {
        @Size(max = 100) private String fullName;
        @Size(max = 100) private String department;
        private String avatarUrl;
        @Size(max = 1000) private String bio;
        private String phone;
        private String institution;
        private String graduationYear;
        private String targetRole;
        private String githubUrl;
        private String linkedinUrl;
        private List<String> skills;
        private Boolean highContrastMode;
        private Integer fontScalePercent;
    }

    @Data
    public static class ChangePasswordRequest {
        private String currentPassword;
        @Size(min = 8, max = 100, message = "New password must be at least 8 characters")
        private String newPassword;
    }
}
