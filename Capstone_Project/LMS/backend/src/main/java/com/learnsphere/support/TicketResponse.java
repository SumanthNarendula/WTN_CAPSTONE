package com.learnsphere.support;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TicketResponse {
    private String id;
    private String ticketNumber;
    private String subject;
    private String description;
    private String category;
    private String userId;
    private String userEmail;
    private String userName;
    private String assigneeId;
    private String assigneeName;
    private TicketStatus status;
    private TicketPriority priority;
    private Instant resolvedAt;
    private List<SupportTicket.Reply> replies;
    private Instant createdAt;
    private Instant updatedAt;
}
