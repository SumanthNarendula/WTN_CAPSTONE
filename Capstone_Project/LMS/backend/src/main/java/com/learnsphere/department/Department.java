package com.learnsphere.department;

import com.learnsphere.common.BaseDocument;
import lombok.*;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode(callSuper = true)
@Document(collection = "departments")
public class Department extends BaseDocument {
    @Indexed(unique = true)
    private String code;
    private String name;
    private String description;
    private String headUserId;
    private String headName;
    @Builder.Default
    private boolean active = true;
}
