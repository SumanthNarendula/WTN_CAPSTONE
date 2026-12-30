package com.learnsphere.analytics;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CourseEnrollmentPoint {
    private String courseId;
    private String courseTitle;
    private long enrolled;
    private long completed;
    private double averageProgress;
    private long certificatesIssued;
}
