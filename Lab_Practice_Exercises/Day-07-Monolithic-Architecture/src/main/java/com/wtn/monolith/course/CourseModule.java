package com.wtn.monolith.course;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

interface CourseRepository extends JpaRepository<Course, Long> {}

@Service
class CourseService {
    private final CourseRepository repo;
    CourseService(CourseRepository repo) { this.repo = repo; }
    public List<Course> findAll() { return repo.findAll(); }
    public Course findById(Long id) {
        return repo.findById(id).orElseThrow(() -> new IllegalArgumentException("Course not found: " + id));
    }
    public Course save(Course c) { return repo.save(c); }
    public Course update(Long id, Course c) {
        Course existing = findById(id);
        existing.setCourseCode(c.getCourseCode());
        existing.setCourseName(c.getCourseName());
        existing.setCredits(c.getCredits());
        existing.setDepartmentCode(c.getDepartmentCode());
        return repo.save(existing);
    }
    public void delete(Long id) { repo.deleteById(id); }
}

@RestController
@RequestMapping("/api/courses")
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:3000", "http://localhost:4200"})
class CourseController {
    private final CourseService service;
    CourseController(CourseService service) { this.service = service; }

    @GetMapping public List<Course> getAll() { return service.findAll(); }
    @GetMapping("/{id}") public Course getById(@PathVariable Long id) { return service.findById(id); }
    @PostMapping public ResponseEntity<Course> create(@RequestBody Course c) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.save(c));
    }
    @PutMapping("/{id}") public Course update(@PathVariable Long id, @RequestBody Course c) {
        return service.update(id, c);
    }
    @DeleteMapping("/{id}") public ResponseEntity<Map<String, String>> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.ok(Map.of("message", "Deleted course id: " + id));
    }
}
