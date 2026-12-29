
package com.wtn.student.repository;

import com.wtn.student.entity.Student;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface StudentRepository extends JpaRepository<Student, Long> {
    List<Student> findByDepartment(String department);
    List<Student> findByMarksGreaterThan(double marks);
    java.util.Optional<Student> findByEmail(String email);
}
