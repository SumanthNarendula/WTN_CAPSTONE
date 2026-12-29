
package com.wtn.client.client;

import com.wtn.client.model.Student;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

@FeignClient(
        name = "student-service",
        url = "${demo.student-service-url:http://localhost:8081}"
)
public interface StudentClient {
    @GetMapping("/api/students/{id}")
    Student getStudent(@PathVariable("id") Long id);
}
