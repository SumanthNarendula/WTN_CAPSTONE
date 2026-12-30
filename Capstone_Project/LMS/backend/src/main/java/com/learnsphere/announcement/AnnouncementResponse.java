package com.learnsphere.announcement;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AnnouncementResponse {
    private String id;
    private String title;
    private String message;
    private Audience audience;
    private String courseId;
    private String courseTitle;
    private boolean published;
    private Instant publishedAt;
    private String authorId;
    private String authorName;
    private Instant createdAt;
    private Instant updatedAt;
}
