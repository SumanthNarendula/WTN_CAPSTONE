package com.learnsphere.questionbank;

import com.learnsphere.common.BaseDocument;
import lombok.*;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;
import java.util.ArrayList;
import java.util.List;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
@EqualsAndHashCode(callSuper = true)
@Document(collection = "question_banks")
public class QuestionBank extends BaseDocument {
    private String name;
    private String description;
    @Indexed
    private String courseId;
    @Indexed
    private String createdBy;
    @Builder.Default
    private List<String> topics = new ArrayList<>();
}
