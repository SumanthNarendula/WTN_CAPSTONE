package com.learnsphere.auth;

import com.learnsphere.common.ApiException;
import com.learnsphere.security.JwtService;
import com.learnsphere.user.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.Instant;
import java.util.HexFormat;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock UserRepository userRepository;
    @Mock UserProfileRepository profileRepository;
    @Mock RefreshTokenRepository refreshTokenRepository;
    @Mock PasswordResetTokenRepository resetTokenRepository;
    @Mock PlatformSettingsRepository settingsRepository;
    @Mock AuditLogRepository auditLogRepository;
    @Mock PasswordEncoder passwordEncoder;
    @Mock AuthenticationManager authenticationManager;
    @Mock EmailService emailService;

    private AuthService authService;
    private final ResetProperties resetProperties = new ResetProperties("http://localhost:5173", 30);

    @BeforeEach
    void setUp() {
        JwtService jwtService = new JwtService("test-secret-key-at-least-32-bytes-long-12345", 3600000, 604800000);
        authService = new AuthService(
                userRepository, profileRepository, refreshTokenRepository, resetTokenRepository,
                settingsRepository, auditLogRepository, passwordEncoder, jwtService, authenticationManager,
                emailService, resetProperties);
    }

    @Test
    void registerBlocksAdminSelfRegistration() {
        when(settingsRepository.findByKey("default")).thenReturn(Optional.of(PlatformSettings.builder().allowPublicRegistration(true).build()));
        when(userRepository.existsByEmail("hacker@example.com")).thenReturn(false);

        var req = new AuthDtos.RegisterRequest("Hacker", "hacker@example.com", "Password123!", Role.ADMIN, "CS");
        ApiException ex = assertThrows(ApiException.class, () -> authService.register(req));
        assertEquals("FORBIDDEN", ex.getErrorCode());
        verify(userRepository, never()).save(any());
    }

    @Test
    void registerRejectsDuplicateEmail() {
        when(settingsRepository.findByKey("default")).thenReturn(Optional.of(PlatformSettings.builder().allowPublicRegistration(true).build()));
        when(userRepository.existsByEmail("dup@example.com")).thenReturn(true);

        var req = new AuthDtos.RegisterRequest("Student", "dup@example.com", "Password123!", Role.STUDENT, "CS");
        ApiException ex = assertThrows(ApiException.class, () -> authService.register(req));
        assertEquals("CONFLICT", ex.getErrorCode());
    }

    @Test
    void registerCreatesStudentAndIssuesJwt() {
        when(settingsRepository.findByKey("default")).thenReturn(Optional.of(PlatformSettings.builder().allowPublicRegistration(true).build()));
        when(userRepository.existsByEmail("new@example.com")).thenReturn(false);
        when(passwordEncoder.encode("Password123!")).thenReturn("hashed");
        when(userRepository.save(any(User.class))).thenAnswer(inv -> {
            User u = inv.getArgument(0);
            u.setId("u-1");
            return u;
        });

        var req = new AuthDtos.RegisterRequest("Aarav", "New@Example.com", "Password123!", Role.STUDENT, "CSE");
        var resp = authService.register(req);

        assertNotNull(resp.getAccessToken());
        assertNotNull(resp.getRefreshToken());
        assertEquals("new@example.com", resp.getUser().getEmail());
        assertEquals(Role.STUDENT, resp.getUser().getRole());
        verify(profileRepository).save(any(UserProfile.class));
        verify(auditLogRepository).save(any(AuditLog.class));
    }

    @Test
    void forgotPasswordWithSmtpConfiguredStoresOnlyHashAndSendsSingleUseLink() {
        when(emailService.isConfigured()).thenReturn(true);
        when(userRepository.findByEmail("student@example.com"))
                .thenReturn(Optional.of(user("u-1", "student@example.com")));

        var response = authService.forgotPassword(new AuthDtos.ForgotPasswordRequest("student@example.com"));

        assertEquals("If an account with that email exists, password reset instructions have been issued.",
                response.get("message"));
        assertEquals(true, response.get("deliveryConfigured"));

        ArgumentCaptor<PasswordResetToken> tokenCaptor = ArgumentCaptor.forClass(PasswordResetToken.class);
        verify(resetTokenRepository).save(tokenCaptor.capture());
        PasswordResetToken stored = tokenCaptor.getValue();
        assertFalse(stored.isUsed());
        assertEquals("u-1", stored.getUserId());
        assertTrue(stored.getTokenHash().matches("[0-9a-f]{64}"));
        assertTrue(stored.getExpiresAt().isAfter(Instant.now().plusSeconds(29 * 60)));
        assertTrue(stored.getExpiresAt().isBefore(Instant.now().plusSeconds(31 * 60)));

        ArgumentCaptor<String> linkCaptor = ArgumentCaptor.forClass(String.class);
        ArgumentCaptor<Integer> minutesCaptor = ArgumentCaptor.forClass(Integer.class);
        verify(emailService).sendPasswordReset(eq("student@example.com"), linkCaptor.capture(), minutesCaptor.capture());

        String link = linkCaptor.getValue();
        assertTrue(link.startsWith("http://localhost:5173/reset-password?token="));
        String rawToken = link.substring(link.indexOf("token=") + "token=".length());
        assertNotEquals(rawToken, stored.getTokenHash());
        assertEquals(stored.getTokenHash(), sha256Hex(rawToken));
        assertEquals(30, minutesCaptor.getValue());
    }

    @Test
    void forgotPasswordForUnknownEmailIsGenericAndSendsNothing() {
        when(emailService.isConfigured()).thenReturn(true);
        when(userRepository.findByEmail("nobody@example.com")).thenReturn(Optional.empty());

        var response = authService.forgotPassword(new AuthDtos.ForgotPasswordRequest("nobody@example.com"));

        assertEquals(true, response.get("deliveryConfigured"));
        assertTrue(response.get("message").toString().contains("If an account with that email exists"));
        verify(resetTokenRepository, never()).save(any());
        verify(emailService, never()).sendPasswordReset(any(), any(), anyInt());
    }

    @Test
    void forgotPasswordWithoutSmtpReportsConfigurationAndDoesNotPersist() {
        when(emailService.isConfigured()).thenReturn(false);

        var response = authService.forgotPassword(new AuthDtos.ForgotPasswordRequest("student@example.com"));

        assertEquals(false, response.get("deliveryConfigured"));
        assertTrue(response.get("message").toString().contains("not configured"));
        verify(userRepository, never()).findByEmail(any());
        verify(resetTokenRepository, never()).save(any());
        verify(emailService, never()).sendPasswordReset(any(), any(), anyInt());
    }

    @Test
    void resetPasswordWithValidTokenUpdatesPasswordRevokesSessionsAndInvalidatesSiblings() {
        User user = user("u-1", "student@example.com");
        String rawToken = "reset-raw-token";
        PasswordResetToken token = PasswordResetToken.builder()
                .id("t-1")
                .tokenHash(sha256Hex(rawToken))
                .userId("u-1")
                .expiresAt(Instant.now().plusSeconds(600))
                .build();
        PasswordResetToken sibling = PasswordResetToken.builder()
                .id("t-2")
                .tokenHash(sha256Hex("other-token"))
                .userId("u-1")
                .expiresAt(Instant.now().plusSeconds(600))
                .build();

        when(resetTokenRepository.findByTokenHash(sha256Hex(rawToken))).thenReturn(Optional.of(token));
        when(userRepository.findById("u-1")).thenReturn(Optional.of(user));
        when(passwordEncoder.encode("NewPassword123")).thenReturn("new-hash");
        when(resetTokenRepository.findByUserIdAndUsedFalse("u-1")).thenReturn(List.of(token, sibling));

        authService.resetPassword(new AuthDtos.ResetPasswordRequest(rawToken, "NewPassword123"));

        assertEquals("new-hash", user.getPasswordHash());
        assertTrue(token.isUsed());
        assertTrue(sibling.isUsed());
        verify(resetTokenRepository).save(token);
        verify(refreshTokenRepository).deleteByUserId("u-1");
        verify(auditLogRepository).save(any(AuditLog.class));
    }

    @Test
    void resetPasswordWithExpiredTokenIsRejected() {
        PasswordResetToken expired = PasswordResetToken.builder()
                .id("t-1")
                .tokenHash(sha256Hex("expired-token"))
                .userId("u-1")
                .expiresAt(Instant.now().minusSeconds(1))
                .build();
        when(resetTokenRepository.findByTokenHash(any())).thenReturn(Optional.of(expired));

        ApiException ex = assertThrows(ApiException.class,
                () -> authService.resetPassword(new AuthDtos.ResetPasswordRequest("expired-token", "NewPassword123")));

        assertEquals("EXPIRED_TOKEN", ex.getErrorCode());
        verify(userRepository, never()).save(any());
        verify(refreshTokenRepository, never()).deleteByUserId(any());
    }

    @Test
    void resetPasswordWithUsedTokenIsRejected() {
        PasswordResetToken used = PasswordResetToken.builder()
                .id("t-1")
                .tokenHash(sha256Hex("used-token"))
                .userId("u-1")
                .expiresAt(Instant.now().plusSeconds(600))
                .used(true)
                .build();
        when(resetTokenRepository.findByTokenHash(any())).thenReturn(Optional.of(used));

        ApiException ex = assertThrows(ApiException.class,
                () -> authService.resetPassword(new AuthDtos.ResetPasswordRequest("used-token", "NewPassword123")));

        assertEquals("EXPIRED_TOKEN", ex.getErrorCode());
        verify(userRepository, never()).save(any());
    }

    @Test
    void resetPasswordWithUnknownTokenIsRejected() {
        when(resetTokenRepository.findByTokenHash(any())).thenReturn(Optional.empty());

        ApiException ex = assertThrows(ApiException.class,
                () -> authService.resetPassword(new AuthDtos.ResetPasswordRequest("unknown-token", "NewPassword123")));

        assertEquals("INVALID_TOKEN", ex.getErrorCode());
        verify(userRepository, never()).save(any());
    }

    @Test
    void resetPasswordWithInactiveAccountIsRejected() {
        User inactive = user("u-1", "student@example.com");
        inactive.setStatus(UserStatus.SUSPENDED);
        PasswordResetToken token = PasswordResetToken.builder()
                .id("t-1")
                .tokenHash(sha256Hex("active-token"))
                .userId("u-1")
                .expiresAt(Instant.now().plusSeconds(600))
                .build();
        when(resetTokenRepository.findByTokenHash(any())).thenReturn(Optional.of(token));
        when(userRepository.findById("u-1")).thenReturn(Optional.of(inactive));

        ApiException ex = assertThrows(ApiException.class,
                () -> authService.resetPassword(new AuthDtos.ResetPasswordRequest("active-token", "NewPassword123")));

        assertEquals("FORBIDDEN", ex.getErrorCode());
        verify(userRepository, never()).save(any());
        verify(refreshTokenRepository, never()).deleteByUserId(any());
    }

    private static User user(String id, String email) {
        User user = User.builder()
                .fullName("Test User")
                .email(email)
                .passwordHash("old-hash")
                .role(Role.STUDENT)
                .status(UserStatus.ACTIVE)
                .build();
        user.setId(id);
        return user;
    }

    private static String sha256Hex(String value) {
        try {
            MessageDigest md = MessageDigest.getInstance("SHA-256");
            return HexFormat.of().formatHex(md.digest(value.getBytes(StandardCharsets.UTF_8)));
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException(e);
        }
    }
}
