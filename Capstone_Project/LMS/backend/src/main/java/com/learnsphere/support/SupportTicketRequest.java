package com.learnsphere.support;

import lombok.Data;

@Data
public class SupportTicketRequest {
    private String subject;
    private String description;
    private String category;
    private String userId;
    private TicketPriority priority;
}
