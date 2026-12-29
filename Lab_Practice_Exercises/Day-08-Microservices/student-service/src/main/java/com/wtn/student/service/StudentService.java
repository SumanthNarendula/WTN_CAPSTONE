
package com.wtn.student.service;

import com.wtn.student.entity.Student;
import com.wtn.student.exception.DuplicateStudentException;
import com.wtn.student.exception.ResourceNotFoundException;
import com.wtn.student.repository.StudentRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class StudentService {
    private final StudentRepository repository;

    public StudentService(StudentRepository repository) {
        this.repository = repository;
    }

    public List<Student> findAll() {
        return repository.findAll();
    }

    public Student findById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found with id: " + id));
    }

    public Student create(Student student) {
        if (repository.findByEmail(student.getEmail()).stream().findAny().isPresent()) {
            throw new DuplicateStudentException("Student with email " + student.getEmail() + " already exists");
        }
        return repository.save(student);
    }

    public Student update(Long id, Student student) {
        Student existing = findById(id);
        existing.setStudentName(student.getStudentName());
        existing.setDepartment(student.getDepartment());
        existing.setEmail(student.getEmail());
        existing.setMarks(student.getMarks());
        return repository.save(existing);
    }

    public void delete(Long id) {
        if (!repository.existsById(id)) {
            throw new ResourceNotFoundException("Student not found with id: " + id);
        }
        repository.deleteById(id);
    }
}
