package com.learnsphere.batch;

import com.learnsphere.common.BaseDocument;
import lombok.*;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.util.ArrayList;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode(callSuper = true)
@Document(collection = "batches")
public class Batch extends BaseDocument {
    @Indexed(unique = true)
    private String code;
    private String name;
    private String departmentId;
    private String departmentName;
    private String academicYear;
    private String instructorId;
    private String instructorName;
    @Builder.Default
    private int capacity = 60;
    @Builder.Default
    private List<String> studentIds = new ArrayList<>();
    @Builder.Default
    private boolean active = true;
}
