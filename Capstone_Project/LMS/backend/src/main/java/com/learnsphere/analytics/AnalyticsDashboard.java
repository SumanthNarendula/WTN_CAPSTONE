package com.learnsphere.analytics;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AnalyticsDashboard {
    private AnalyticsSummary summary;
    private List<GrowthPoint> growth;
    private List<CourseEnrollmentPoint> courseEnrollment;
    private List<ExamPerformancePoint> examPerformance;
}
