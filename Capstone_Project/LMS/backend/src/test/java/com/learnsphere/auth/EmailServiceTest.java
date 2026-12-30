package com.learnsphere.auth;

import org.junit.jupiter.api.Test;
import org.springframework.mail.javamail.JavaMailSender;

import java.lang.reflect.Field;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.mock;

class EmailServiceTest {

    @Test
    void requiresHostUsernamePasswordAndFromAddress() throws Exception {
        EmailService service = new EmailService(mock(JavaMailSender.class));

        set(service, "host", "smtp.gmail.com");
        set(service, "username", "");
        set(service, "password", "app-password");
        set(service, "from", "user@gmail.com");
        assertFalse(service.isConfigured(), "missing SMTP username should not count as configured");

        set(service, "username", "user@gmail.com");
        assertTrue(service.isConfigured());

        set(service, "password", "");
        assertFalse(service.isConfigured(), "missing SMTP password should not count as configured");

        set(service, "password", "app-password");
        set(service, "host", "");
        assertFalse(service.isConfigured(), "missing SMTP host should not count as configured");
    }

    private static void set(Object target, String field, Object value) throws Exception {
        Field declared = target.getClass().getDeclaredField(field);
        declared.setAccessible(true);
        declared.set(target, value);
    }
}