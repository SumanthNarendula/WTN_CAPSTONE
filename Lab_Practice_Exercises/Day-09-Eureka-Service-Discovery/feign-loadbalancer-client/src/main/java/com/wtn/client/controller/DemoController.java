
package com.wtn.client.controller;

import com.wtn.client.client.StudentClient;
import com.wtn.client.model.Student;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/demo")
public class DemoController {
    private final StudentClient studentClient;

    public DemoController(StudentClient studentClient) {
        this.studentClient = studentClient;
    }

    @GetMapping("/students/{id}")
    public Student getStudent(@PathVariable Long id) {
        return studentClient.getStudent(id);
    }
}
