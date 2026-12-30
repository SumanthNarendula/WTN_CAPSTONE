package com.learnsphere.skill;

import com.learnsphere.common.BaseDocument;
import lombok.*;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;
import java.util.ArrayList;
import java.util.List;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
@EqualsAndHashCode(callSuper = true)
@Document(collection = "student_projects")
public class StudentProject extends BaseDocument {
    @Indexed
    private String userId;
    private String title;
    private String description;
    private String repoUrl;
    private String demoUrl;
    @Builder.Default
    private List<String> techStack = new ArrayList<>();
}
