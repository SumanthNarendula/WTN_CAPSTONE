package com.wtn.advjpa.config;

import com.wtn.advjpa.entity.*;
import com.wtn.advjpa.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.List;

@Configuration
public class DataSeeder {

    @Bean
    CommandLineRunner seedData(
            DepartmentRepository deptRepo,
            CourseRepository courseRepo,
            StudentRepository studentRepo) {
        return args -> {
            if (studentRepo.count() > 0) return;

            Department cse = deptRepo.save(new Department("CSE", "Computer Science"));
            Department ece = deptRepo.save(new Department("ECE", "Electronics & Communication"));
            Department it = deptRepo.save(new Department("IT", "Information Technology"));

            Course javaCourse = courseRepo.save(new Course("CS101", "Java & Spring Boot", 4));
            Course reactCourse = courseRepo.save(new Course("CS102", "React Full Stack", 3));
            Course dbCourse = courseRepo.save(new Course("CS103", "Database Engineering", 4));

            Student s1 = new Student("Aarav Sharma", "aarav@wtn.edu", 88.5,
                    new Address("12 MG Road", "Bengaluru", "KA", "560001"), cse);
            s1.enrollCourse(javaCourse);
            s1.enrollCourse(reactCourse);

            Student s2 = new Student("Priya Nair", "priya@wtn.edu", 93.0,
                    new Address("45 Anna Salai", "Chennai", "TN", "600002"), ece);
            s2.enrollCourse(javaCourse);
            s2.enrollCourse(dbCourse);

            Student s3 = new Student("Rohan Verma", "rohan@wtn.edu", 74.5,
                    new Address("8 FC Road", "Pune", "MH", "411004"), it);
            s3.enrollCourse(reactCourse);

            Student s4 = new Student("Sneha Reddy", "sneha@wtn.edu", 96.0,
                    new Address("21 Banjara Hills", "Hyderabad", "TS", "500034"), cse);
            s4.enrollCourse(javaCourse);
            s4.enrollCourse(reactCourse);
            s4.enrollCourse(dbCourse);

            Student s5 = new Student("Karthik Iyer", "karthik@wtn.edu", 68.0,
                    new Address("9 Park Street", "Kolkata", "WB", "700016"), ece);
            s5.enrollCourse(dbCourse);

            studentRepo.saveAll(List.of(s1, s2, s3, s4, s5));
        };
    }
}
