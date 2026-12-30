package com.learnsphere.batch;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class BatchResponse {
    private String id;
    private String code;
    private String name;
    private String departmentId;
    private String departmentName;
    private String academicYear;
    private String instructorId;
    private String instructorName;
    private int capacity;
    private List<String> studentIds;
    private List<UserSummary> students;
    private long studentCount;
    private int availableSeats;
    private boolean active;
    private Instant createdAt;
    private Instant updatedAt;
}
