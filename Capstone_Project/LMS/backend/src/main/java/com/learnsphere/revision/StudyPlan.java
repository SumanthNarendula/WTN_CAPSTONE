package com.learnsphere.revision;

import com.learnsphere.common.BaseDocument;
import lombok.*;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
@EqualsAndHashCode(callSuper = true)
@Document(collection = "study_plans")
public class StudyPlan extends BaseDocument {
    @Indexed
    private String studentId;
    private String title;
    private LocalDate startDate;
    private LocalDate endDate;
    @Builder.Default
    private int dailyMinutes = 60;
    @Builder.Default
    private List<String> focusTopics = new ArrayList<>();
}
