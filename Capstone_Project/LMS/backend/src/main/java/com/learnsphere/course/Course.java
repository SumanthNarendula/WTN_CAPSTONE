package com.learnsphere.course;

import com.learnsphere.common.BaseDocument;
import lombok.*;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;
import java.util.ArrayList;
import java.util.List;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
@EqualsAndHashCode(callSuper = true)
@Document(collection = "courses")
public class Course extends BaseDocument {
    @Indexed
    private String title;
    private String code;
    private String description;
    @Indexed
    private String category;
    private String level; // BEGINNER, INTERMEDIATE, ADVANCED
    private String thumbnailUrl;

    @Indexed
    private String instructorId;
    private String instructorName;

    @Builder.Default
    @Indexed
    private CourseStatus status = CourseStatus.DRAFT;

    @Builder.Default
    private List<String> tags = new ArrayList<>();
    @Builder.Default
    private List<String> learningOutcomes = new ArrayList<>();
    @Builder.Default
    private List<String> sections = new ArrayList<>();
    @Builder.Default
    private int estimatedHours = 10;
    @Builder.Default
    private long enrolledCount = 0;

    public enum CourseStatus { DRAFT, PUBLISHED, ARCHIVED }
}
