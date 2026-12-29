package com.wtn.restapi.model;

/**
 * Domain model representing a Student record.
 */
public class Student {

    private Long id;
    private String studentName;
    private String department;
    private String email;
    private Double marks;

    public Student() {
    }

    public Student(Long id, String studentName, String department, String email, Double marks) {
        this.id = id;
        this.studentName = studentName;
        this.department = department;
        this.email = email;
        this.marks = marks;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getStudentName() {
        return studentName;
    }

    public void setStudentName(String studentName) {
        this.studentName = studentName;
    }

    public String getDepartment() {
        return department;
    }

    public void setDepartment(String department) {
        this.department = department;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public Double getMarks() {
        return marks;
    }

    public void setMarks(Double marks) {
        this.marks = marks;
    }
}
