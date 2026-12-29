package com.wtn.advjpa.controller;

import com.wtn.advjpa.entity.Student;
import com.wtn.advjpa.service.StudentQueryService;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/students")
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:3000", "http://localhost:4200"})
public class StudentQueryController {

    private final StudentQueryService queryService;

    public StudentQueryController(StudentQueryService queryService) {
        this.queryService = queryService;
    }

    @GetMapping("/paged")
    public ResponseEntity<Page<Student>> getPagedStudents(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "5") int size,
            @RequestParam(defaultValue = "studentName") String sortBy,
            @RequestParam(defaultValue = "asc") String direction,
            @RequestParam(required = false) String department) {
        return ResponseEntity.ok(queryService.getPagedStudents(page, size, sortBy, direction, department));
    }

    @GetMapping("/marks-range")
    public ResponseEntity<List<Student>> getByMarksRange(
            @RequestParam Double min,
            @RequestParam Double max) {
        return ResponseEntity.ok(queryService.findByMarksRange(min, max));
    }

    @GetMapping("/course/{courseCode}")
    public ResponseEntity<List<Student>> getByCourse(@PathVariable String courseCode) {
        return ResponseEntity.ok(queryService.findByCourseCode(courseCode));
    }

    @GetMapping("/search")
    public ResponseEntity<List<Student>> search(@RequestParam String keyword) {
        return ResponseEntity.ok(queryService.searchByKeyword(keyword));
    }

    @GetMapping("/stats/department-averages")
    public ResponseEntity<Map<String, Double>> getDepartmentAverages() {
        return ResponseEntity.ok(queryService.getDepartmentAverages());
    }
}
