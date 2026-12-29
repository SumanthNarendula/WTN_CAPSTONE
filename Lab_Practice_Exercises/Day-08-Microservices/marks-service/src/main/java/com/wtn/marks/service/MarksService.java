
package com.wtn.marks.service;

import com.wtn.marks.entity.Marks;
import com.wtn.marks.exception.ResourceNotFoundException;
import com.wtn.marks.repository.MarksRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class MarksService {
    private final MarksRepository repository;

    public MarksService(MarksRepository repository) { this.repository = repository; }

    public List<Marks> findAll() { return repository.findAll(); }

    public Marks findById(Long id) {
        return repository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Marks record not found with id: " + id));
    }

    public List<Marks> findByStudent(Long studentId) {
        return repository.findByStudentId(studentId);
    }

    public List<Marks> findByCourse(Long courseId) {
        return repository.findByCourseId(courseId);
    }

    public Marks create(Marks marks) { return repository.save(marks); }

    public Marks update(Long id, Marks marks) {
        Marks existing = findById(id);
        existing.setStudentId(marks.getStudentId());
        existing.setCourseId(marks.getCourseId());
        existing.setScore(marks.getScore());
        return repository.save(existing);
    }

    public void delete(Long id) {
        if (!repository.existsById(id)) throw new ResourceNotFoundException("Marks record not found with id: " + id);
        repository.deleteById(id);
    }
}
