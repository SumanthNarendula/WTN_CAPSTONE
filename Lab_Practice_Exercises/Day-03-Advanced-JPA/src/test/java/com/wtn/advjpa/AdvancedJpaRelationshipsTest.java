package com.wtn.advjpa;

import com.wtn.advjpa.entity.*;
import com.wtn.advjpa.repository.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

@DataJpaTest
class AdvancedJpaRelationshipsTest {

    @Autowired private DepartmentRepository deptRepo;
    @Autowired private CourseRepository courseRepo;
    @Autowired private StudentRepository studentRepo;

    @BeforeEach
    void setup() {
        Department cse = deptRepo.save(new Department("CSE", "Computer Science"));
        Department ece = deptRepo.save(new Department("ECE", "Electronics"));

        Course c1 = courseRepo.save(new Course("CS101", "Spring Boot", 4));
        Course c2 = courseRepo.save(new Course("CS102", "Angular", 3));

        Student s1 = new Student("Aarav", "aarav@wtn.edu", 90.0,
                new Address("1 St", "BLR", "KA", "560001"), cse);
        s1.enrollCourse(c1);
        s1.enrollCourse(c2);

        Student s2 = new Student("Zara", "zara@wtn.edu", 75.0,
                new Address("2 St", "HYD", "TS", "500001"), cse);
        s2.enrollCourse(c1);

        Student s3 = new Student("Vikram", "vikram@wtn.edu", 82.0,
                new Address("3 St", "MAA", "TN", "600001"), ece);
        s3.enrollCourse(c2);

        studentRepo.saveAll(List.of(s1, s2, s3));
    }

    @Test
    void shouldSupportPaginationAndSortingByMarksAndName() {
        Page<Student> page = studentRepo.findAll(PageRequest.of(0, 2, Sort.by(Sort.Direction.DESC, "marks")));
        assertEquals(3, page.getTotalElements());
        assertEquals(2, page.getTotalPages());
        assertEquals("Aarav", page.getContent().get(0).getStudentName());

        Page<Student> csePage = studentRepo.findByDepartment_Code("CSE",
                PageRequest.of(0, 5, Sort.by("studentName").ascending()));
        assertEquals(2, csePage.getTotalElements());
    }

    @Test
    void shouldVerifyRelationshipsAndJpqlQueries() {
        List<Student> inSpring = studentRepo.findStudentsEnrolledInCourse("CS101");
        assertEquals(2, inSpring.size());

        List<Student> range = studentRepo.findStudentsByMarksRange(80.0, 95.0);
        assertEquals(2, range.size());

        List<Student> cseJpql = studentRepo.findByDepartmentCodeJpql("cse");
        assertEquals(2, cseJpql.size());

        assertEquals(2, studentRepo.findAverageMarksByDepartment().size());
        assertEquals("BLR", inSpring.get(0).getAddress().getCity());
    }
}
