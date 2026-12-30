package com.learnsphere.auth;

import com.learnsphere.common.ApiException;
import com.learnsphere.security.JwtService;
import com.learnsphere.user.AuditLog;
import com.learnsphere.user.AuditLogRepository;
import com.learnsphere.user.PlatformSettings;
import com.learnsphere.user.PlatformSettingsRepository;
import com.learnsphere.user.Role;
import com.learnsphere.user.User;
import com.learnsphere.user.UserProfile;
import com.learnsphere.user.UserProfileRepository;
import com.learnsphere.user.UserRepository;
import com.learnsphere.user.UserStatus;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Instant;
import java.util.Base64;
import java.util.HexFormat;
import java.util.Map;

@Slf4j
@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final UserProfileRepository profileRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final PasswordResetTokenRepository resetTokenRepository;
    private final PlatformSettingsRepository settingsRepository;
    private final AuditLogRepository auditLogRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;
    private final EmailService emailService;
    private final ResetProperties resetProperties;
    private final SecureRandom secureRandom = new SecureRandom();

    public AuthDtos.AuthResponse register(AuthDtos.RegisterRequest request) {
        PlatformSettings settings = settingsRepository.findByKey("default")
                .orElseGet(() -> PlatformSettings.builder().build());
        if (!settings.isAllowPublicRegistration()) {
            throw ApiException.forbidden("Public registration is currently disabled.");
        }

        String normalizedEmail = request.getEmail().trim().toLowerCase();
        if (userRepository.existsByEmail(normalizedEmail)) {
            throw ApiException.conflict("An account with this email already exists.");
        }

        Role requestedRole = request.getRole() == null ? Role.STUDENT : request.getRole();
        // Security: Never allow public self-registration as ADMIN.
        if (requestedRole == Role.ADMIN) {
            throw ApiException.forbidden("Administrator accounts cannot be self-registered.");
        }
        if (requestedRole == Role.INSTRUCTOR && !settings.isAllowInstructorSelfSignup()) {
            requestedRole = Role.STUDENT;
        }

        User user = User.builder()
                .fullName(request.getFullName().trim())
                .email(normalizedEmail)
                .passwordHash(passwordEncoder.encode(request.getPassword()))
                .role(requestedRole)
                .status(UserStatus.ACTIVE)
                .department(request.getDepartment())
                .build();
        user = userRepository.save(user);

        UserProfile profile = UserProfile.builder()
                .userId(user.getId())
                .build();
        profileRepository.save(profile);

        auditLogRepository.save(AuditLog.builder()
                .actorId(user.getId())
                .actorEmail(user.getEmail())
                .actorRole(user.getRole().name())
                .action("USER_REGISTERED")
                .targetType("USER")
                .targetId(user.getId())
                .summary("New user registered with role " + user.getRole())
                .build());

        return issueTokens(user);
    }

    public AuthDtos.AuthResponse login(AuthDtos.LoginRequest request) {
        String normalizedEmail = request.getEmail().trim().toLowerCase();
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(normalizedEmail, request.getPassword()));

        User user = userRepository.findByEmail(normalizedEmail)
                .orElseThrow(() -> ApiException.unauthorized("Invalid email or password."));
        if (user.getStatus() != UserStatus.ACTIVE) {
            throw ApiException.forbidden("Your account is " + user.getStatus().name().toLowerCase() + ". Contact an administrator.");
        }
        return issueTokens(user);
    }

    public AuthDtos.AuthResponse refresh(AuthDtos.RefreshRequest request) {
        String hash = sha256(request.getRefreshToken());
        RefreshToken stored = refreshTokenRepository.findByTokenHash(hash)
                .orElseThrow(() -> ApiException.unauthorized("Invalid refresh token."));
        if (stored.isRevoked() || stored.getExpiresAt().isBefore(Instant.now())) {
            throw ApiException.unauthorized("Refresh token has expired or been revoked.");
        }
        User user = userRepository.findById(stored.getUserId())
                .orElseThrow(() -> ApiException.unauthorized("User no longer exists."));
        if (user.getStatus() != UserStatus.ACTIVE) {
            throw ApiException.forbidden("Account is not active.");
        }
        // Rotate refresh token
        stored.setRevoked(true);
        refreshTokenRepository.save(stored);
        return issueTokens(user);
    }

    public void logout(String refreshToken) {
        if (refreshToken == null || refreshToken.isBlank()) return;
        refreshTokenRepository.findByTokenHash(sha256(refreshToken)).ifPresent(token -> {
            token.setRevoked(true);
            refreshTokenRepository.save(token);
        });
    }

    public Map<String, Object> forgotPassword(AuthDtos.ForgotPasswordRequest request) {
        String email = request.getEmail().trim().toLowerCase();

        // Never reveal whether an account exists. When SMTP is not configured we report that
        // once, for every request, so the response depends on configuration only.
        if (!emailService.isConfigured()) {
            log.warn("Password reset requested but SMTP is not configured; no email was sent.");
            return Map.of(
                    "message", "Email delivery is not configured on this server. Please contact your institution's administrator.",
                    "deliveryConfigured", false
            );
        }

        userRepository.findByEmail(email).ifPresent(user -> {
            String rawToken = generateOpaqueToken();
            resetTokenRepository.save(PasswordResetToken.builder()
                    .tokenHash(sha256(rawToken))
                    .userId(user.getId())
                    .expiresAt(Instant.now().plusMillis(resetProperties.expirationMinutes() * 60_000L))
                    .build());

            String link = resetProperties.frontendUrl() + "/reset-password?token=" + rawToken;
            try {
                emailService.sendPasswordReset(user.getEmail(), link, (int) resetProperties.expirationMinutes());
                log.info("Password reset link sent to userId={}", user.getId());
            } catch (Exception ex) {
                // Keep the public response generic; log the delivery failure server-side.
                log.error("Failed to send password reset email to userId={}", user.getId(), ex);
            }
        });

        return Map.of(
                "message", "If an account with that email exists, password reset instructions have been issued.",
                "deliveryConfigured", true
        );
    }

    public void resetPassword(AuthDtos.ResetPasswordRequest request) {
        if (request.getToken() == null || request.getToken().isBlank()) {
            throw ApiException.badRequest("INVALID_TOKEN", "Invalid or expired password reset token.");
        }
        if (request.getNewPassword() == null || request.getNewPassword().length() < 8) {
            throw ApiException.badRequest("VALIDATION_ERROR", "Password must be at least 8 characters");
        }

        PasswordResetToken resetToken = resetTokenRepository.findByTokenHash(sha256(request.getToken()))
                .orElseThrow(() -> ApiException.badRequest("INVALID_TOKEN", "Invalid or expired password reset token."));
        if (resetToken.isUsed() || resetToken.getExpiresAt().isBefore(Instant.now())) {
            throw ApiException.badRequest("EXPIRED_TOKEN", "Reset token has expired or already been used.");
        }
        User user = userRepository.findById(resetToken.getUserId())
                .orElseThrow(() -> ApiException.notFound("User not found."));
        if (user.getStatus() != UserStatus.ACTIVE) {
            throw ApiException.forbidden("Account is not active. Contact an administrator.");
        }

        user.setPasswordHash(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);

        // Single use: consume this token and invalidate any other outstanding links.
        resetToken.setUsed(true);
        resetTokenRepository.save(resetToken);
        resetTokenRepository.findByUserIdAndUsedFalse(user.getId())
                .stream()
                .filter(other -> !other.getId().equals(resetToken.getId()))
                .forEach(other -> {
                    other.setUsed(true);
                    resetTokenRepository.save(other);
                });

        // Kill all refresh tokens so other devices must sign in again.
        refreshTokenRepository.deleteByUserId(user.getId());

        auditLogRepository.save(AuditLog.builder()
                .actorId(user.getId())
                .actorEmail(user.getEmail())
                .actorRole(user.getRole().name())
                .action("PASSWORD_RESET")
                .targetType("USER")
                .targetId(user.getId())
                .summary("Password reset completed with a single-use email token")
                .build());
    }

    private AuthDtos.AuthResponse issueTokens(User user) {
        String accessToken = jwtService.generateAccessToken(user.getId(), user.getEmail(), user.getRole());
        String rawRefresh = generateOpaqueToken();
        refreshTokenRepository.save(RefreshToken.builder()
                .tokenHash(sha256(rawRefresh))
                .userId(user.getId())
                .expiresAt(Instant.now().plusMillis(jwtService.getRefreshExpirationMs()))
                .build());

        return AuthDtos.AuthResponse.builder()
                .accessToken(accessToken)
                .refreshToken(rawRefresh)
                .expiresInMs(jwtService.getAccessExpirationMs())
                .user(AuthDtos.UserSummary.builder()
                        .id(user.getId())
                        .fullName(user.getFullName())
                        .email(user.getEmail())
                        .role(user.getRole())
                        .status(user.getStatus())
                        .department(user.getDepartment())
                        .avatarUrl(user.getAvatarUrl())
                        .build())
                .build();
    }

    private String generateOpaqueToken() {
        byte[] bytes = new byte[48];
        secureRandom.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }

    private String sha256(String value) {
        try {
            MessageDigest md = MessageDigest.getInstance("SHA-256");
            return HexFormat.of().formatHex(md.digest(value.getBytes(StandardCharsets.UTF_8)));
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException("SHA-256 not available", e);
        }
    }
}
