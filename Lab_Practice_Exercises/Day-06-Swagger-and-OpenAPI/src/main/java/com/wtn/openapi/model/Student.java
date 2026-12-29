package com.wtn.openapi.model;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.*;

@Schema(name = "Student", description = "Represents a student enrolled in the institute")
public class Student {

    @Schema(description = "Unique auto-generated student ID", example = "1", accessMode = Schema.AccessMode.READ_ONLY)
    private Long id;

    @NotBlank(message = "Student name is required")
    @Schema(description = "Full name of the student", example = "Aarav Sharma", requiredMode = Schema.RequiredMode.REQUIRED)
    private String studentName;

    @NotBlank(message = "Department is required")
    @Schema(description = "Academic department code", example = "CSE", requiredMode = Schema.RequiredMode.REQUIRED)
    private String department;

    @NotBlank(message = "Email is required")
    @Email(message = "Invalid email format")
    @Schema(description = "Unique institutional email address", example = "aarav.sharma@wtn.edu", requiredMode = Schema.RequiredMode.REQUIRED)
    private String email;

    @NotNull(message = "Marks are required")
    @DecimalMin(value = "0.0", message = "Marks must be >= 0")
    @DecimalMax(value = "100.0", message = "Marks must be <= 100")
    @Schema(description = "Aggregate percentage marks (0 to 100)", example = "88.5", minimum = "0", maximum = "100")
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

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getStudentName() { return studentName; }
    public void setStudentName(String studentName) { this.studentName = studentName; }

    public String getDepartment() { return department; }
    public void setDepartment(String department) { this.department = department; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public Double getMarks() { return marks; }
    public void setMarks(Double marks) { this.marks = marks; }
}
