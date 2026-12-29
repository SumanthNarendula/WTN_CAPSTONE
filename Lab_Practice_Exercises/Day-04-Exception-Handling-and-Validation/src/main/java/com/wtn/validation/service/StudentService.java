package com.wtn.validation.service;

import com.wtn.validation.entity.Student;
import com.wtn.validation.exception.DuplicateStudentException;
import com.wtn.validation.exception.InvalidMarksException;
import com.wtn.validation.exception.StudentNotFoundException;
import com.wtn.validation.repository.StudentRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class StudentService {

    private final StudentRepository studentRepository;

    public StudentService(StudentRepository studentRepository) {
        this.studentRepository = studentRepository;
    }

    public List<Student> getAllStudents() {
        return studentRepository.findAll();
    }

    public Student getStudentById(Long id) {
        return studentRepository.findById(id)
                .orElseThrow(() -> new StudentNotFoundException(id));
    }

    public Student createStudent(Student student) {
        validateMarks(student.getMarks());
        if (studentRepository.existsByEmailIgnoreCase(student.getEmail())) {
            throw new DuplicateStudentException(student.getEmail());
        }
        return studentRepository.save(student);
    }

    public Student updateMarks(Long id, Double marks) {
        validateMarks(marks);
        Student student = getStudentById(id);
        student.setMarks(marks);
        return studentRepository.save(student);
    }

    public void deleteStudent(Long id) {
        if (!studentRepository.existsById(id)) {
            throw new StudentNotFoundException(id);
        }
        studentRepository.deleteById(id);
    }

    private void validateMarks(Double marks) {
        if (marks == null || marks < 0.0 || marks > 100.0) {
            throw new InvalidMarksException(marks);
        }
    }
}
