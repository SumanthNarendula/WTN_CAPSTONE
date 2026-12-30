package com.learnsphere.announcement;

import com.learnsphere.common.BaseDocument;
import lombok.*;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode(callSuper = true)
@Document(collection = "announcements")
public class Announcement extends BaseDocument {
    private String title;
    private String message;
    private Audience audience;
    private String courseId;
    private String courseTitle;
    @Builder.Default
    private boolean published = false;
    private Instant publishedAt;
    private String authorId;
    private String authorName;
}
