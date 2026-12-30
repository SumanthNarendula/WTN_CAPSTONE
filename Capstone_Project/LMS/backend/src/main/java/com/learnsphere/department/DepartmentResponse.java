package com.learnsphere.department;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DepartmentResponse {
    private String id;
    private String code;
    private String name;
    private String description;
    private String headUserId;
    private String headName;
    private boolean active;
    private long studentCount;
    private long instructorCount;
    private long batchCount;
    private Instant createdAt;
    private Instant updatedAt;
}
