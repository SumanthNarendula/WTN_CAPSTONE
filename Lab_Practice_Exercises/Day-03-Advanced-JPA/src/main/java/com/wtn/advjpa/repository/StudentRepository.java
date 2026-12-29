package com.wtn.advjpa.repository;

import com.wtn.advjpa.entity.Student;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface StudentRepository extends JpaRepository<Student, Long> {

    // Pagination + department filter
    Page<Student> findByDepartment_Code(String deptCode, Pageable pageable);

    // JPQL: filter by marks range
    @Query("SELECT s FROM Student s WHERE s.marks BETWEEN :min AND :max ORDER BY s.marks DESC")
    List<Student> findStudentsByMarksRange(@Param("min") Double min, @Param("max") Double max);

    // JPQL: join department and fetch students
    @Query("SELECT s FROM Student s JOIN s.department d WHERE UPPER(d.code) = UPPER(:code)")
    List<Student> findByDepartmentCodeJpql(@Param("code") String code);

    // JPQL: students enrolled in a given course code
    @Query("SELECT DISTINCT s FROM Student s JOIN s.courses c WHERE c.courseCode = :courseCode")
    List<Student> findStudentsEnrolledInCourse(@Param("courseCode") String courseCode);

    // JPQL: aggregate average marks by department
    @Query("SELECT s.department.code, AVG(s.marks) FROM Student s GROUP BY s.department.code")
    List<Object[]> findAverageMarksByDepartment();

    // JPQL: search by partial name (case-insensitive)
    @Query("SELECT s FROM Student s WHERE LOWER(s.studentName) LIKE LOWER(CONCAT('%', :keyword, '%'))")
    List<Student> searchByNameKeyword(@Param("keyword") String keyword);
}
