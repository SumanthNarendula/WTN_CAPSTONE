
package com.wtn.course.service;

import com.wtn.course.entity.Course;
import com.wtn.course.exception.DuplicateCourseException;
import com.wtn.course.exception.ResourceNotFoundException;
import com.wtn.course.repository.CourseRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class CourseService {
    private final CourseRepository repository;

    public CourseService(CourseRepository repository) {
        this.repository = repository;
    }

    public List<Course> findAll() { return repository.findAll(); }

    public Course findById(Long id) {
        return repository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Course not found with id: " + id));
    }

    public Course create(Course course) {
        if (repository.findByCourseCode(course.getCourseCode()).isPresent()) {
            throw new DuplicateCourseException("Course with code " + course.getCourseCode() + " already exists");
        }
        return repository.save(course);
    }

    public Course update(Long id, Course course) {
        Course existing = findById(id);
        existing.setCourseCode(course.getCourseCode());
        existing.setCourseName(course.getCourseName());
        existing.setCredits(course.getCredits());
        existing.setDepartment(course.getDepartment());
        return repository.save(existing);
    }

    public void delete(Long id) {
        if (!repository.existsById(id)) throw new ResourceNotFoundException("Course not found with id: " + id);
        repository.deleteById(id);
    }
}
