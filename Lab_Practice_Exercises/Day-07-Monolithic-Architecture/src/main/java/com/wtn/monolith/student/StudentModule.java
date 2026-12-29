package com.wtn.monolith.student;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

interface StudentRepository extends JpaRepository<Student, Long> {
    List<Student> findByDepartmentIgnoreCase(String department);
}

@Service
class StudentService {
    private final StudentRepository repo;
    StudentService(StudentRepository repo) { this.repo = repo; }
    public List<Student> findAll() { return repo.findAll(); }
    public Student findById(Long id) {
        return repo.findById(id).orElseThrow(() -> new IllegalArgumentException("Student not found: " + id));
    }
    public Student save(Student s) { return repo.save(s); }
    public Student update(Long id, Student s) {
        Student existing = findById(id);
        existing.setStudentName(s.getStudentName());
        existing.setDepartment(s.getDepartment());
        existing.setEmail(s.getEmail());
        existing.setMarks(s.getMarks());
        return repo.save(existing);
    }
    public void delete(Long id) { repo.deleteById(id); }
    public List<Student> findByDepartment(String dept) { return repo.findByDepartmentIgnoreCase(dept); }
}

@RestController
@RequestMapping("/api/students")
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:3000", "http://localhost:4200"})
class StudentController {
    private final StudentService service;
    StudentController(StudentService service) { this.service = service; }

    @GetMapping public List<Student> getAll() { return service.findAll(); }
    @GetMapping("/{id}") public Student getById(@PathVariable Long id) { return service.findById(id); }
    @GetMapping("/department/{dept}") public List<Student> byDept(@PathVariable String dept) {
        return service.findByDepartment(dept);
    }
    @PostMapping public ResponseEntity<Student> create(@RequestBody Student s) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.save(s));
    }
    @PutMapping("/{id}") public Student update(@PathVariable Long id, @RequestBody Student s) {
        return service.update(id, s);
    }
    @DeleteMapping("/{id}") public ResponseEntity<Map<String, String>> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.ok(Map.of("message", "Deleted student id: " + id));
    }
}
