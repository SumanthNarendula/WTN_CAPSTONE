package com.wtn.jpa;

import com.wtn.jpa.entity.Student;
import com.wtn.jpa.repository.StudentRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;

@DataJpaTest
class StudentRepositoryTest {

    @Autowired
    private StudentRepository studentRepository;

    @Test
    void shouldSaveFindAndRunDerivedQueries() {
        Student s1 = studentRepository.save(new Student("Ananya Rao", "CSE", "ananya@wtn.edu", 92.0));
        studentRepository.save(new Student("Vikram Das", "ECE", "vikram@wtn.edu", 74.0));
        studentRepository.save(new Student("Divya Menon", "CSE", "divya@wtn.edu", 85.0));

        assertNotNull(s1.getId());
        assertEquals(3, studentRepository.findAll().size());

        Optional<Student> fetched = studentRepository.findById(s1.getId());
        assertTrue(fetched.isPresent());
        assertEquals("Ananya Rao", fetched.get().getStudentName());

        List<Student> cseStudents = studentRepository.findByDepartment("CSE");
        assertEquals(2, cseStudents.size());

        List<Student> named = studentRepository.findByStudentName("Vikram Das");
        assertEquals(1, named.size());

        List<Student> toppers = studentRepository.findByMarksGreaterThan(80.0);
        assertEquals(2, toppers.size());

        studentRepository.deleteById(s1.getId());
        assertFalse(studentRepository.findById(s1.getId()).isPresent());
    }
}
