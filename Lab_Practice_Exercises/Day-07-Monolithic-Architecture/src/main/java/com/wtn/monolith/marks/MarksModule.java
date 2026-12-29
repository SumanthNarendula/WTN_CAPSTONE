package com.wtn.monolith.marks;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

interface MarksRepository extends JpaRepository<Marks, Long> {
    List<Marks> findByStudentId(Long studentId);
}

@Service
class MarksService {
    private final MarksRepository repo;
    MarksService(MarksRepository repo) { this.repo = repo; }
    public List<Marks> findAll() { return repo.findAll(); }
    public List<Marks> findByStudentId(Long studentId) { return repo.findByStudentId(studentId); }
    public Marks findById(Long id) {
        return repo.findById(id).orElseThrow(() -> new IllegalArgumentException("Marks record not found: " + id));
    }
    public Marks save(Marks m) {
        m.setGrade(Marks.computeGrade(m.getScore()));
        return repo.save(m);
    }
    public Marks update(Long id, Marks m) {
        Marks existing = findById(id);
        existing.setStudentId(m.getStudentId());
        existing.setCourseId(m.getCourseId());
        existing.setScore(m.getScore());
        return repo.save(existing);
    }
    public void delete(Long id) { repo.deleteById(id); }
}

@RestController
@RequestMapping("/api/marks")
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:3000", "http://localhost:4200"})
class MarksController {
    private final MarksService service;
    MarksController(MarksService service) { this.service = service; }

    @GetMapping public List<Marks> getAll() { return service.findAll(); }
    @GetMapping("/{id}") public Marks getById(@PathVariable Long id) { return service.findById(id); }
    @GetMapping("/student/{studentId}") public List<Marks> byStudent(@PathVariable Long studentId) {
        return service.findByStudentId(studentId);
    }
    @PostMapping public ResponseEntity<Marks> create(@RequestBody Marks m) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.save(m));
    }
    @PutMapping("/{id}") public Marks update(@PathVariable Long id, @RequestBody Marks m) {
        return service.update(id, m);
    }
    @DeleteMapping("/{id}") public ResponseEntity<Map<String, String>> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.ok(Map.of("message", "Deleted marks id: " + id));
    }
}
