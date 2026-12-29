package com.wtn.monolith.marks;

import jakarta.persistence.*;

@Entity
@Table(name = "marks")
public class Marks {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Long studentId;

    @Column(nullable = false)
    private Long courseId;

    @Column(nullable = false)
    private Double score;

    private String grade;

    public Marks() {}
    public Marks(Long studentId, Long courseId, Double score) {
        this.studentId = studentId;
        this.courseId = courseId;
        this.score = score;
        this.grade = computeGrade(score);
    }

    public static String computeGrade(Double score) {
        if (score == null) return "N/A";
        if (score >= 90) return "A+";
        if (score >= 80) return "A";
        if (score >= 70) return "B";
        if (score >= 60) return "C";
        if (score >= 40) return "D";
        return "F";
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Long getStudentId() { return studentId; }
    public void setStudentId(Long studentId) { this.studentId = studentId; }
    public Long getCourseId() { return courseId; }
    public void setCourseId(Long courseId) { this.courseId = courseId; }
    public Double getScore() { return score; }
    public void setScore(Double score) {
        this.score = score;
        this.grade = computeGrade(score);
    }
    public String getGrade() { return grade; }
    public void setGrade(String grade) { this.grade = grade; }
}
