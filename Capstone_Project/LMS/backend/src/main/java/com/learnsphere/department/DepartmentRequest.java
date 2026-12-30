package com.learnsphere.department;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class DepartmentRequest {
    @NotBlank
    @Size(max = 32)
    private String code;
    @NotBlank
    @Size(max = 120)
    private String name;
    @Size(max = 1000)
    private String description;
    private String headUserId;
    private String headName;
    private Boolean active;
}
