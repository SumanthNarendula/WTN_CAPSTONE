package com.learnsphere.analytics;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class GrowthPoint {
    private String month;
    private long newStudents;
    private long newEnrollments;
    private long newExams;
}
