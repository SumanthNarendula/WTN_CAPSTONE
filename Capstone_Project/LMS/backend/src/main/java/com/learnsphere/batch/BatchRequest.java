package com.learnsphere.batch;

import lombok.Data;

import java.util.List;

@Data
public class BatchRequest {
    private String code;
    private String name;
    private String departmentId;
    private String academicYear;
    private String instructorId;
    private String instructorName;
    private Integer capacity;
    private Boolean active;
    private List<String> studentIds;
}
