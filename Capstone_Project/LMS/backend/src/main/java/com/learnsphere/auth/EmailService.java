package com.learnsphere.auth;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

/**
 * Sends transactional email through the configured SMTP server.
 *
 * <p>When SMTP host, username, password or the From address is not configured the service reports
 * {@link #isConfigured()} as false; callers must not claim delivery in that case. Gmail requires
 * an app password, so a host-only configuration is treated as incomplete.
 */
@Service
@RequiredArgsConstructor
public class EmailService {

    private final JavaMailSender mailSender;

    @Value("${app.mail.from:no-reply@learnsphere.local}")
    private String from;

    @Value("${spring.mail.host:}")
    private String host;

    @Value("${spring.mail.username:}")
    private String username;

    @Value("${spring.mail.password:}")
    private String password;

    private static boolean isConfiguredValue(String value) {
        return value != null && !value.isBlank();
    }

    public boolean isConfigured() {
        return isConfiguredValue(host) && isConfiguredValue(username)
                && isConfiguredValue(password) && isConfiguredValue(from);
    }

    public void sendPasswordReset(String to, String resetLink, int expirationMinutes) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setFrom(from);
            helper.setTo(to);
            helper.setSubject("LearnSphere: reset your password");
            helper.setText(html(resetLink, expirationMinutes), true);
            mailSender.send(message);
        } catch (MessagingException | IllegalArgumentException ex) {
            throw new IllegalStateException("Unable to send password reset email", ex);
        }
    }

    private String html(String resetLink, int expirationMinutes) {
        return """
                <div style="font-family:Arial,Helvetica,sans-serif;color:#0f172a;line-height:1.55;max-width:560px;margin:0 auto">
                  <h2 style="margin:0 0 12px;font-size:20px">Reset your LearnSphere password</h2>
                  <p>We received a request to reset the password for your LearnSphere account.</p>
                  <p style="margin:24px 0">
                    <a href="%s" style="display:inline-block;background:#4f46e5;color:#ffffff;text-decoration:none;padding:12px 20px;border-radius:10px;font-weight:600">Reset my password</a>
                  </p>
                  <p>This link expires in %d minutes and can be used once. If you did not request this, you can ignore this email — your password will not change.</p>
                  <p style="font-size:12px;color:#64748b">LearnSphere</p>
                </div>
                """.formatted(resetLink, expirationMinutes);
    }
}
