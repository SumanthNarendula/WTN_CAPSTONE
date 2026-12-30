package com.learnsphere.exam;

import com.learnsphere.common.BaseDocument;
import lombok.*;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;
import java.util.ArrayList;
import java.util.List;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
@EqualsAndHashCode(callSuper = true)
@Document(collection = "exam_sections")
public class ExamSection extends BaseDocument {
    @Indexed
    private String examId;
    private String title;
    private String instructions;
    private int orderIndex;
    private double sectionMarks;
    @Builder.Default
    private List<String> questionIds = new ArrayList<>();
}
