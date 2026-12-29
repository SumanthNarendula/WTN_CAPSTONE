
package com.wtn.resilience.service;

import io.github.resilience4j.circuitbreaker.annotation.CircuitBreaker;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

@Service
public class DownstreamService {
    private final RestClient restClient = RestClient.create();
    private final String downstreamUrl;

    public DownstreamService(com.wtn.resilience.config.DownstreamProperties properties) {
        this.downstreamUrl = properties.url();
    }

    @CircuitBreaker(name = "downstream", fallbackMethod = "fallback")
    public String call() {
        return restClient.get().uri(downstreamUrl).retrieve().body(String.class);
    }

    public String fallback(Throwable throwable) {
        return "FALLBACK: downstream unavailable (" + throwable.getClass().getSimpleName() + ")";
    }
}
