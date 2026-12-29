
package com.wtn.marks.controller;

import com.wtn.marks.entity.Marks;
import com.wtn.marks.service.MarksService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/marks")
@CrossOrigin(origins = "*")
public class MarksController {
    private final MarksService service;

    public MarksController(MarksService service) { this.service = service; }

    @GetMapping
    public List<Marks> findAll() { return service.findAll(); }

    @GetMapping("/{id}")
    public Marks findById(@PathVariable Long id) { return service.findById(id); }

    @GetMapping("/student/{studentId}")
    public List<Marks> findByStudent(@PathVariable Long studentId) { return service.findByStudent(studentId); }

    @GetMapping("/course/{courseId}")
    public List<Marks> findByCourse(@PathVariable Long courseId) { return service.findByCourse(courseId); }

    @PostMapping
    public ResponseEntity<Marks> create(@Valid @RequestBody Marks marks) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.create(marks));
    }

    @PutMapping("/{id}")
    public Marks update(@PathVariable Long id, @Valid @RequestBody Marks marks) { return service.update(id, marks); }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) { service.delete(id); return ResponseEntity.noContent().build(); }
}
