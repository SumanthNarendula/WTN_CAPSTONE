package com.learnsphere.ai;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.util.List;
import java.util.Map;

@Slf4j
@Service
public class AiProviderClient {

    private final RestClient.Builder restClientBuilder;
    private final ObjectMapper objectMapper = new ObjectMapper();

    @Value("${app.ai.api-key:}")
    private String apiKey;

    @Value("${app.ai.base-url:https://api.openai.com/v1}")
    private String baseUrl;

    @Value("${app.ai.model:gpt-4o-mini}")
    private String model;

    public AiProviderClient(RestClient.Builder restClientBuilder) {
        this.restClientBuilder = restClientBuilder;
    }

    public boolean isConfigured() {
        return apiKey != null && !apiKey.isBlank();
    }

    public AiCompletion complete(String systemPrompt, String userPrompt) {
        if (!isConfigured()) {
            return new AiCompletion(false, null, "UNCONFIGURED",
                    "AI API key is not configured. Set OPENAI_API_KEY in backend environment variables to enable LLM responses.");
        }
        try {
            RestClient client = restClientBuilder.baseUrl(baseUrl).build();
            Map<String, Object> body = Map.of(
                    "model", model,
                    "temperature", 0.3,
                    "messages", List.of(
                            Map.of("role", "system", "content", systemPrompt),
                            Map.of("role", "user", "content", userPrompt)
                    )
            );
            String responseBody = client.post()
                    .uri("/chat/completions")
                    .header("Authorization", "Bearer " + apiKey)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(body)
                    .retrieve()
                    .body(String.class);

            JsonNode root = objectMapper.readTree(responseBody);
            String content = root.path("choices").path(0).path("message").path("content").asText("");
            if (content.isBlank()) {
                return new AiCompletion(false, null, "OPENAI_EMPTY", "AI provider returned an empty response.");
            }
            return new AiCompletion(true, content.trim(), "OPENAI:" + model, null);
        } catch (Exception e) {
            log.warn("AI provider call failed: {}", e.getMessage());
            return new AiCompletion(false, null, "OPENAI_ERROR",
                    "External AI provider is temporarily unavailable or rate-limited.");
        }
    }

    public record AiCompletion(boolean success, String content, String provider, String error) {}
}
