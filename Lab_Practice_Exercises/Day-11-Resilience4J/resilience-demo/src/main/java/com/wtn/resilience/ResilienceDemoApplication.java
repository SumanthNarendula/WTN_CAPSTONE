
package com.wtn.resilience;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import com.wtn.resilience.config.DownstreamProperties;

@SpringBootApplication
@EnableConfigurationProperties(DownstreamProperties.class)
public class ResilienceDemoApplication {
    public static void main(String[] args) {
        SpringApplication.run(ResilienceDemoApplication.class, args);
    }
}
