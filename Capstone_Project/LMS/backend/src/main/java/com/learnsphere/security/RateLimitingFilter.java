package com.learnsphere.security;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.learnsphere.common.ApiResponse;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;

/**
 * Lightweight sliding-window in-memory rate limiter for sensitive endpoints
 * (auth, AI, uploads, code submissions). For multi-instance production scaling,
 * replace backing store with Redis.
 */
@Component
public class RateLimitingFilter extends OncePerRequestFilter {

    private static final long WINDOW_MS = 60_000L;
    private final Map<String, Bucket> buckets = new ConcurrentHashMap<>();
    private final ObjectMapper objectMapper = new ObjectMapper();

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain) throws ServletException, IOException {
        String uri = request.getRequestURI();
        int limit = resolveLimit(uri);
        if (limit <= 0) {
            filterChain.doFilter(request, response);
            return;
        }

        String clientKey = resolveClientKey(request) + ":" + bucketGroup(uri);
        long now = System.currentTimeMillis();
        Bucket bucket = buckets.compute(clientKey, (k, existing) -> {
            if (existing == null || now - existing.windowStart >= WINDOW_MS) {
                return new Bucket(now, new AtomicInteger(1));
            }
            existing.count.incrementAndGet();
            return existing;
        });

        if (bucket.count.get() > limit) {
            response.setStatus(429);
            response.setContentType(MediaType.APPLICATION_JSON_VALUE);
            objectMapper.findAndRegisterModules();
            objectMapper.writeValue(response.getWriter(),
                    ApiResponse.error("RATE_LIMIT_EXCEEDED", "Too many requests. Please slow down and try again shortly."));
            return;
        }

        filterChain.doFilter(request, response);
    }

    private int resolveLimit(String uri) {
        if (uri.startsWith("/api/v1/auth/login") || uri.startsWith("/api/v1/auth/register")
                || uri.startsWith("/api/v1/auth/forgot-password")) {
            return 25;
        }
        if (uri.startsWith("/api/v1/ai/")) {
            return 40;
        }
        if (uri.contains("/upload")) {
            return 20;
        }
        if (uri.contains("/submit") && uri.contains("/challenges/")) {
            return 30;
        }
        return -1;
    }

    private String bucketGroup(String uri) {
        if (uri.startsWith("/api/v1/auth/")) return "auth";
        if (uri.startsWith("/api/v1/ai/")) return "ai";
        if (uri.contains("/upload")) return "upload";
        return "code";
    }

    private String resolveClientKey(HttpServletRequest request) {
        String forwarded = request.getHeader("X-Forwarded-For");
        if (forwarded != null && !forwarded.isBlank()) {
            return forwarded.split(",")[0].trim();
        }
        return request.getRemoteAddr();
    }

    private record Bucket(long windowStart, AtomicInteger count) {}
}
