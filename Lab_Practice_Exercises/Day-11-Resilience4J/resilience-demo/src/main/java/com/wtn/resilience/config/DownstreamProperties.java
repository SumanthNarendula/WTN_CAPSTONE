
package com.wtn.resilience.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "demo")
public record DownstreamProperties(String url) {
}
