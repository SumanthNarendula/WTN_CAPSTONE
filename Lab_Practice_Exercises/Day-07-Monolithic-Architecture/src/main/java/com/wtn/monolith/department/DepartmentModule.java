package com.wtn.monolith.department;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

interface DepartmentRepository extends JpaRepository<Department, Long> {}

@Service
class DepartmentService {
    private final DepartmentRepository repo;
    DepartmentService(DepartmentRepository repo) { this.repo = repo; }
    public List<Department> findAll() { return repo.findAll(); }
    public Department findById(Long id) {
        return repo.findById(id).orElseThrow(() -> new IllegalArgumentException("Department not found: " + id));
    }
    public Department save(Department d) { return repo.save(d); }
    public Department update(Long id, Department d) {
        Department existing = findById(id);
        existing.setCode(d.getCode());
        existing.setName(d.getName());
        existing.setHeadOfDepartment(d.getHeadOfDepartment());
        return repo.save(existing);
    }
    public void delete(Long id) { repo.deleteById(id); }
}

@RestController
@RequestMapping("/api/departments")
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:3000", "http://localhost:4200"})
class DepartmentController {
    private final DepartmentService service;
    DepartmentController(DepartmentService service) { this.service = service; }

    @GetMapping public List<Department> getAll() { return service.findAll(); }
    @GetMapping("/{id}") public Department getById(@PathVariable Long id) { return service.findById(id); }
    @PostMapping public ResponseEntity<Department> create(@RequestBody Department d) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.save(d));
    }
    @PutMapping("/{id}") public Department update(@PathVariable Long id, @RequestBody Department d) {
        return service.update(id, d);
    }
    @DeleteMapping("/{id}") public ResponseEntity<Map<String, String>> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.ok(Map.of("message", "Deleted department id: " + id));
    }
}
