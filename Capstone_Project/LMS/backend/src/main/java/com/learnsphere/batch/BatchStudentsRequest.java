package com.learnsphere.batch;

import lombok.Data;

import java.util.List;

@Data
public class BatchStudentsRequest {
    private List<String> studentIds;
}
