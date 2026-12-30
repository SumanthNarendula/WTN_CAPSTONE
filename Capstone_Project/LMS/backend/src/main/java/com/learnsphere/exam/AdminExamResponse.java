package com.learnsphere.exam;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AdminExamResponse {
    private String id;
    private String title;
    private String courseId;
    private String courseTitle;
    private Exam.ExamStatus status;
    private int durationMinutes;
    private int maxAttempts;
    private boolean paperApproved;
    private boolean resultsReleased;
    private double totalMarks;
    private int questionCount;
    private String createdBy;
    private Instant createdAt;
    private Instant availableUntil;

    public static AdminExamResponse from(Exam exam) {
        return AdminExamResponse.builder()
                .id(exam.getId())
                .title(exam.getTitle())
                .courseId(exam.getCourseId())
                .courseTitle(exam.getCourseTitle())
                .status(exam.getStatus())
                .durationMinutes(exam.getDurationMinutes())
                .maxAttempts(exam.getMaxAttempts())
                .paperApproved(exam.isPaperApproved())
                .resultsReleased(exam.isResultsReleased())
                .totalMarks(exam.getTotalMarks())
                .questionCount(exam.getPaperSnapshot() == null ? 0 : exam.getPaperSnapshot().size())
                .createdBy(exam.getCreatedBy())
                .createdAt(exam.getCreatedAt())
                .availableUntil(exam.getAvailableUntil())
                .build();
    }
}
