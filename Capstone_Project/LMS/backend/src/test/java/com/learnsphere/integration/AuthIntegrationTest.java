package com.learnsphere.integration;

import com.learnsphere.auth.PasswordResetToken;
import com.learnsphere.auth.RefreshToken;
import com.learnsphere.user.Role;
import com.learnsphere.user.User;
import com.fasterxml.jackson.databind.JsonNode;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.MediaType;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.Instant;
import java.util.HexFormat;
import java.util.Optional;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class AuthIntegrationTest extends ApiIntegrationTestBase {

    private static String sha256(String value) {
        try {
            MessageDigest md = MessageDigest.getInstance("SHA-256");
            return HexFormat.of().formatHex(md.digest(value.getBytes(StandardCharsets.UTF_8)));
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException(e);
        }
    }

    @Test
    void loginIssuesJwtThatAuthenticatesProtectedRequest() throws Exception {
        User student = student("u-s1");

        Session session = session(student);

        mockMvc.perform(bearer(get("/api/v1/users/me"), session.accessToken()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.email").value("u-s1@student.test"))
                .andExpect(jsonPath("$.data.role").value("STUDENT"))
                .andDo(org.springframework.test.web.servlet.result.MockMvcResultHandlers.print());
    }

    @Test
    void protectedEndpointWithoutTokenReturns401() throws Exception {
        mockMvc.perform(get("/api/v1/users/me"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.errorCode").value("UNAUTHORIZED"));
    }

    @Test
    void wrongPasswordReturns401() throws Exception {
        User student = student("u-s2");
        when(userRepository.findByEmail("u-s2@student.test")).thenReturn(Optional.of(student));

        mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .header("X-Forwarded-For", uniqueIp())
                        .content("{\"email\":\"u-s2@student.test\",\"password\":\"WrongPassword123\"}"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void studentCannotAccessAdminEndpoint() throws Exception {
        Session session = session(student("u-s3"));

        mockMvc.perform(bearer(get("/api/v1/admin/users"), session.accessToken()))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.errorCode").value("FORBIDDEN"));
    }

    @Test
    void adminCanAccessAdminEndpoint() throws Exception {
        Session session = session(admin("u-a1"));
        when(userRepository.findAll(any(Pageable.class))).thenReturn(Page.empty());

        mockMvc.perform(bearer(get("/api/v1/admin/users"), session.accessToken()))
                .andExpect(status().isOk())
                                .andExpect(jsonPath("$.data.items").isArray());
    }

    @Test
    void adminSelfRegistrationIsRejected() throws Exception {
        stubSettings(true, false);
        when(userRepository.existsByEmail("admin-new@test.test")).thenReturn(false);

        mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .header("X-Forwarded-For", uniqueIp())
                        .content("{\"fullName\":\"Admin New\",\"email\":\"admin-new@test.test\""
                                + ",\"password\":\"" + PASSWORD + "\",\"role\":\"ADMIN\"}"))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.errorCode").value("FORBIDDEN"));

        verify(userRepository, never()).save(any(User.class));
    }

    @Test
    void instructorRegistrationIsDowngradedWhenSelfSignupIsDisabled() throws Exception {
        stubSettings(true, false);

        String response = mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .header("X-Forwarded-For", uniqueIp())
                        .content("{\"fullName\":\"Instr\",\"email\":\"instr@test.test\""
                                + ",\"password\":\"" + PASSWORD + "\",\"role\":\"INSTRUCTOR\"}"))
                .andExpect(status().isCreated())
                .andDo(org.springframework.test.web.servlet.result.MockMvcResultHandlers.print())
                .andReturn()
                .getResponse()
                .getContentAsString();

        JsonNode user = objectMapper.readTree(response).get("data").get("user");
        org.junit.jupiter.api.Assertions.assertEquals("STUDENT", user.get("role").asText());
    }

    @Test
    void refreshRotatesTokenAndRevokesPreviousRefreshToken() throws Exception {
        User student = student("u-s4");
        Session session = session(student);

        when(refreshTokenRepository.findByTokenHash(eq(sha256(session.refreshToken()))))
                .thenReturn(Optional.of(RefreshToken.builder()
                        .tokenHash(sha256(session.refreshToken()))
                        .userId(student.getId())
                        .expiresAt(Instant.now().plusSeconds(600))
                        .build()));

        mockMvc.perform(post("/api/v1/auth/refresh")
                        .contentType(MediaType.APPLICATION_JSON)
                        .header("X-Forwarded-For", uniqueIp())
                        .content("{\"refreshToken\":\"" + session.refreshToken() + "\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.accessToken").isNotEmpty())
                .andExpect(jsonPath("$.data.refreshToken").isNotEmpty());

        verify(refreshTokenRepository).save(org.mockito.ArgumentMatchers.argThat(RefreshToken::isRevoked));
    }

    @Test
    void logoutRevokesRefreshToken() throws Exception {
        User student = student("u-s5");
        Session session = session(student);

        RefreshToken stored = RefreshToken.builder()
                .tokenHash(sha256(session.refreshToken()))
                .userId(student.getId())
                .expiresAt(Instant.now().plusSeconds(600))
                .build();
        when(refreshTokenRepository.findByTokenHash(eq(sha256(session.refreshToken()))))
                .thenReturn(Optional.of(stored));

        mockMvc.perform(post("/api/v1/auth/logout")
                        .contentType(MediaType.APPLICATION_JSON)
                        .header("X-Forwarded-For", uniqueIp())
                        .content("{\"refreshToken\":\"" + session.refreshToken() + "\"}"))
                .andExpect(status().isOk());

        verify(refreshTokenRepository).save(org.mockito.ArgumentMatchers.argThat(RefreshToken::isRevoked));
    }

    @Test
    void forgotPasswordWithoutSmtpReportsMissingConfigurationAndDoesNothing() throws Exception {
        when(emailService.isConfigured()).thenReturn(false);

        mockMvc.perform(post("/api/v1/auth/forgot-password")
                        .contentType(MediaType.APPLICATION_JSON)
                        .header("X-Forwarded-For", uniqueIp())
                        .content("{\"email\":\"nobody@test.test\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.deliveryConfigured").value(false))
                .andExpect(jsonPath("$.data.message").value(
                        "Email delivery is not configured on this server. Please contact your institution's administrator."));

        verify(resetTokenRepository, never()).save(any());
        verify(emailService, never()).sendPasswordReset(any(), any(), anyInt());
    }

    @Test
    void forgotPasswordAndResetUseHashedSingleUseTokenAndRevokeSessions() throws Exception {
        User student = student("u-s6");
        when(emailService.isConfigured()).thenReturn(true);
        when(userRepository.findByEmail("u-s6@student.test")).thenReturn(Optional.of(student));

        mockMvc.perform(post("/api/v1/auth/forgot-password")
                        .contentType(MediaType.APPLICATION_JSON)
                        .header("X-Forwarded-For", uniqueIp())
                        .content("{\"email\":\"u-s6@student.test\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.deliveryConfigured").value(true));

        ArgumentCaptor<PasswordResetToken> tokenCaptor =
                org.mockito.ArgumentCaptor.forClass(PasswordResetToken.class);
        verify(resetTokenRepository).save(tokenCaptor.capture());
        PasswordResetToken token = tokenCaptor.getValue();

        org.mockito.ArgumentCaptor<String> linkCaptor =
                org.mockito.ArgumentCaptor.forClass(String.class);
        verify(emailService).sendPasswordReset(eq("u-s6@student.test"), linkCaptor.capture(), eq(30));

        String link = linkCaptor.getValue();
        String rawToken = link.substring(link.indexOf("token=") + "token=".length());
        org.junit.jupiter.api.Assertions.assertEquals(64, token.getTokenHash().length());
        org.junit.jupiter.api.Assertions.assertNotEquals(rawToken, token.getTokenHash());
        org.junit.jupiter.api.Assertions.assertEquals(sha256(rawToken), token.getTokenHash());

        when(resetTokenRepository.findByTokenHash(any())).thenReturn(Optional.of(token));

        mockMvc.perform(post("/api/v1/auth/reset-password")
                        .contentType(MediaType.APPLICATION_JSON)
                        .header("X-Forwarded-For", uniqueIp())
                        .content("{\"token\":\"" + rawToken + "\",\"newPassword\":\"NewPassword456\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));

        org.mockito.ArgumentCaptor<User> userCaptor = org.mockito.ArgumentCaptor.forClass(User.class);
        verify(userRepository).save(userCaptor.capture());
        org.junit.jupiter.api.Assertions.assertTrue(
                passwordEncoder.matches("NewPassword456", userCaptor.getValue().getPasswordHash()));
        verify(refreshTokenRepository).deleteByUserId(student.getId());
        verify(resetTokenRepository, times(2)).save(any(PasswordResetToken.class));
        org.junit.jupiter.api.Assertions.assertTrue(token.isUsed());

        // Reuse must fail
        mockMvc.perform(post("/api/v1/auth/reset-password")
                        .contentType(MediaType.APPLICATION_JSON)
                        .header("X-Forwarded-For", uniqueIp())
                        .content("{\"token\":\"" + rawToken + "\",\"newPassword\":\"AnotherPass789\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errorCode").value("EXPIRED_TOKEN"));
    }

    @Test
    void resetPasswordWithUnknownTokenIsInvalid() throws Exception {
        when(resetTokenRepository.findByTokenHash(any())).thenReturn(Optional.empty());

        mockMvc.perform(post("/api/v1/auth/reset-password")
                        .contentType(MediaType.APPLICATION_JSON)
                        .header("X-Forwarded-For", uniqueIp())
                        .content("{\"token\":\"unknown-token\",\"newPassword\":\"AnotherPass789\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errorCode").value("INVALID_TOKEN"));
    }

    @Test
    void resetPasswordWithExpiredTokenIsRejected() throws Exception {
        PasswordResetToken expired = PasswordResetToken.builder()
                .tokenHash(sha256("expired-token"))
                .userId("u-s7")
                .expiresAt(Instant.now().minusSeconds(1))
                .build();
        when(resetTokenRepository.findByTokenHash(any())).thenReturn(Optional.of(expired));

        mockMvc.perform(post("/api/v1/auth/reset-password")
                        .contentType(MediaType.APPLICATION_JSON)
                        .header("X-Forwarded-For", uniqueIp())
                        .content("{\"token\":\"expired-token\",\"newPassword\":\"AnotherPass789\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errorCode").value("EXPIRED_TOKEN"));

        verify(userRepository, never()).save(any(User.class));
    }

    @Test
    void resetPasswordWithInactiveAccountIsForbidden() throws Exception {
        User inactive = student("u-s8");
        inactive.setStatus(com.learnsphere.user.UserStatus.SUSPENDED);
        when(userRepository.findByEmail("u-s8@student.test")).thenReturn(Optional.of(inactive));

        PasswordResetToken token = PasswordResetToken.builder()
                .tokenHash(sha256("inactive-token"))
                .userId(inactive.getId())
                .expiresAt(Instant.now().plusSeconds(300))
                .build();
        when(resetTokenRepository.findByTokenHash(any())).thenReturn(Optional.of(token));
        when(userRepository.findById(inactive.getId())).thenReturn(Optional.of(inactive));

        mockMvc.perform(post("/api/v1/auth/reset-password")
                        .contentType(MediaType.APPLICATION_JSON)
                        .header("X-Forwarded-For", uniqueIp())
                        .content("{\"token\":\"inactive-token\",\"newPassword\":\"AnotherPass789\"}"))
                .andExpect(status().isForbidden());
    }
}
