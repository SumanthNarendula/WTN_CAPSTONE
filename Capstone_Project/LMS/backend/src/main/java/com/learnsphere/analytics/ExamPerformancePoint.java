package com.learnsphere.analytics;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ExamPerformancePoint {
    private String examId;
    private String examTitle;
    private String courseId;
    private String courseTitle;
    private String status;
    private long results;
    private double averagePercentage;
    private double passRate;
}
