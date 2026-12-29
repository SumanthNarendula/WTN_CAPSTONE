package com.wtn.advjpa.service;

import com.wtn.advjpa.entity.Student;
import com.wtn.advjpa.repository.StudentRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class StudentQueryService {

    private final StudentRepository studentRepository;

    public StudentQueryService(StudentRepository studentRepository) {
        this.studentRepository = studentRepository;
    }

    public Page<Student> getPagedStudents(int page, int size, String sortBy, String direction, String department) {
        Sort.Direction sortDir = "desc".equalsIgnoreCase(direction) ? Sort.Direction.DESC : Sort.Direction.ASC;
        String safeSort = "marks".equalsIgnoreCase(sortBy) ? "marks" : "studentName";
        Pageable pageable = PageRequest.of(page, size, Sort.by(sortDir, safeSort));

        if (department != null && !department.isBlank()) {
            return studentRepository.findByDepartment_Code(department, pageable);
        }
        return studentRepository.findAll(pageable);
    }

    public List<Student> findByMarksRange(Double min, Double max) {
        return studentRepository.findStudentsByMarksRange(min, max);
    }

    public List<Student> findByCourseCode(String courseCode) {
        return studentRepository.findStudentsEnrolledInCourse(courseCode);
    }

    public List<Student> searchByKeyword(String keyword) {
        return studentRepository.searchByNameKeyword(keyword);
    }

    public Map<String, Double> getDepartmentAverages() {
        Map<String, Double> result = new LinkedHashMap<>();
        for (Object[] row : studentRepository.findAverageMarksByDepartment()) {
            result.put((String) row[0], Math.round(((Double) row[1]) * 100.0) / 100.0);
        }
        return result;
    }
}
