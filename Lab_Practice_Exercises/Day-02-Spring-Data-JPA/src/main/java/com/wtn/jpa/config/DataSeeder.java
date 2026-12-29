package com.wtn.jpa.config;

import com.wtn.jpa.entity.Student;
import com.wtn.jpa.repository.StudentRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.List;

@Configuration
public class DataSeeder {

    @Bean
    CommandLineRunner seedStudents(StudentRepository studentRepository) {
        return args -> {
            if (studentRepository.count() == 0) {
                studentRepository.saveAll(List.of(
                        new Student("Aarav Sharma", "CSE", "aarav.sharma@wtn.edu", 88.5),
                        new Student("Priya Nair", "ECE", "priya.nair@wtn.edu", 91.0),
                        new Student("Rohan Verma", "IT", "rohan.verma@wtn.edu", 76.0),
                        new Student("Sneha Reddy", "CSE", "sneha.reddy@wtn.edu", 94.5),
                        new Student("Karthik Iyer", "MECH", "karthik.iyer@wtn.edu", 69.5)
                ));
            }
        };
    }
}
