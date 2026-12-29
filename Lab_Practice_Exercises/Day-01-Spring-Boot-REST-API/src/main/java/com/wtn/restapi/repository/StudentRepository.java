package com.wtn.restapi.repository;

import com.wtn.restapi.model.Student;
import org.springframework.stereotype.Repository;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicLong;

/**
 * In-memory repository for Exercise 01 (before introducing Spring Data JPA & MySQL in Exercise 02).
 */
@Repository
public class StudentRepository {

    private final Map<Long, Student> store = new ConcurrentHashMap<>();
    private final AtomicLong idSequence = new AtomicLong(1);

    public StudentRepository() {
        save(new Student(null, "Aarav Sharma", "CSE", "aarav.sharma@wtn.edu", 88.5));
        save(new Student(null, "Priya Nair", "ECE", "priya.nair@wtn.edu", 91.0));
        save(new Student(null, "Rohan Verma", "IT", "rohan.verma@wtn.edu", 76.0));
        save(new Student(null, "Sneha Reddy", "CSE", "sneha.reddy@wtn.edu", 94.5));
        save(new Student(null, "Karthik Iyer", "MECH", "karthik.iyer@wtn.edu", 69.5));
    }

    public List<Student> findAll() {
        return new ArrayList<>(store.values());
    }

    public Optional<Student> findById(Long id) {
        return Optional.ofNullable(store.get(id));
    }

    public Student save(Student student) {
        if (student.getId() == null) {
            student.setId(idSequence.getAndIncrement());
        }
        store.put(student.getId(), student);
        return student;
    }

    public boolean deleteById(Long id) {
        return store.remove(id) != null;
    }

    public boolean existsById(Long id) {
        return store.containsKey(id);
    }
}
