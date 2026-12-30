package com.learnsphere;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;
import org.springframework.data.mongodb.config.EnableMongoAuditing;
import org.springframework.data.mongodb.repository.config.EnableMongoRepositories;
import org.springframework.scheduling.annotation.EnableAsync;

@SpringBootApplication
@ConfigurationPropertiesScan
@EnableMongoRepositories(basePackages = "com.learnsphere", considerNestedRepositories = true)
@EnableMongoAuditing
@EnableAsync
public class LearnSphereApplication {
    public static void main(String[] args) {
        SpringApplication.run(LearnSphereApplication.class, args);
    }
}
