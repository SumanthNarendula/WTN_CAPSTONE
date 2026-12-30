package com.learnsphere.assessment;

import com.learnsphere.common.BaseDocument;
import lombok.*;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;


/**
 * A privacy-preserving monitoring event for an exam attempt.
 * Only metadata is stored (no audio/video); events are used for instructor review
 * and are driven by explicit, consent-based browser permission checks.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode(callSuper = true)
@Document(collection = "exam_events")
public class ExamEvent extends BaseDocument {
    @Indexed
    private String attemptId;

    private String studentId;

    private String eventType; // FULLSCREEN_EXIT, TAB_SWITCH, WINDOW_BLUR, CAMERA_DENIED,
                             // MIC_DENIED, PERMISSION_UNAVAILABLE, WARNING, POLICY_NOTICE

    private String details;

}
