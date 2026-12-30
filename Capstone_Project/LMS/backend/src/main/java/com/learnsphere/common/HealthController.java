package com.learnsphere.common;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.Instant;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/health")
public class HealthController {

    @Value("${spring.application.name:learnsphere-backend}")
    private String appName;

    @Value("${spring.data.mongodb.database:learnsphere_db}")
    private String database;

    @Value("${app.ai.api-key:}")
    private String aiApiKey;

    @Value("${app.code-runner.url:}")
    private String codeRunnerUrl;

    @GetMapping
    public ResponseEntity<ApiResponse<Map<String, Object>>> health() {
        boolean aiConfigured = aiApiKey != null && !aiApiKey.isBlank();
        return ResponseEntity.ok(ApiResponse.ok(Map.of(
                "service", appName,
                "status", "UP",
                "database", database,
                "aiProviderConfigured", aiConfigured,
                "codeRunnerConfigured", codeRunnerUrl != null && !codeRunnerUrl.isBlank(),
                "timestamp", Instant.now().toString()
        )));
    }
}
