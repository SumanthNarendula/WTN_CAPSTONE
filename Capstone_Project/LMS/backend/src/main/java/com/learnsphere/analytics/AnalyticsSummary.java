package com.learnsphere.analytics;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AnalyticsSummary {
    private long totalStudents;
    private long totalInstructors;
    private long totalAdmins;
    private long totalCourses;
    private long publishedCourses;
    private long totalExams;
    private long publishedExams;
    private long totalEnrollments;
    private long completedEnrollments;
    private long totalCertificates;
    private long verifiedCertificates;
    private long revokedCertificates;
    private long openTickets;
    private long inProgressTickets;
    private long resolvedTickets;
    private long closedTickets;
    private double averageCompletion;
    private double averageExamPercentage;
}
