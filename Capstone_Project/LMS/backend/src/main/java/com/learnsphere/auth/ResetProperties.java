package com.learnsphere.auth;

import org.springframework.boot.context.properties.ConfigurationProperties;

/**
 * Password-reset configuration bound from {@code app.reset.*}.
 * Defaults keep local development working without extra environment variables.
 */
@ConfigurationProperties(prefix = "app.reset")
public record ResetProperties(String frontendUrl, long expirationMinutes) {

    public ResetProperties {
        if (frontendUrl == null || frontendUrl.isBlank()) {
            frontendUrl = "http://localhost:5173";
        }
        if (expirationMinutes <= 0) {
            expirationMinutes = 30;
        }
        frontendUrl = frontendUrl.replaceAll("/+$", "");
    }
}
