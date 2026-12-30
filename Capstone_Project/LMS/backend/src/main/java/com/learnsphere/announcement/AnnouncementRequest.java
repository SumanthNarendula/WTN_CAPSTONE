package com.learnsphere.announcement;

import lombok.Data;

@Data
public class AnnouncementRequest {
    private String title;
    private String message;
    private Audience audience;
    private String courseId;
    private Boolean published;
}
