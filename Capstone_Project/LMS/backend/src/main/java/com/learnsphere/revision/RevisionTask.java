package com.learnsphere.revision;

import com.learnsphere.common.BaseDocument;
import lombok.*;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;
import java.time.LocalDate;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
@EqualsAndHashCode(callSuper = true)
@Document(collection = "revision_tasks")
public class RevisionTask extends BaseDocument {
    @Indexed
    private String studentId;
    private String studyPlanId;
    private String topic;
    private String title;
    private String description;
    @Indexed
    private LocalDate dueDate;
    @Builder.Default
    private String priority = "MEDIUM"; // HIGH, MEDIUM, LOW
    @Builder.Default
    private String status = "PENDING"; // PENDING, COMPLETED, POSTPONED, SKIPPED
    @Builder.Default
    private int estimatedMinutes = 30;
}
