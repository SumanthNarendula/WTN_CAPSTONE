package com.learnsphere.support;

import com.learnsphere.common.BaseDocument;
import lombok.*;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode(callSuper = true)
@Document(collection = "support_tickets")
public class SupportTicket extends BaseDocument {
    private String ticketNumber;
    private String subject;
    private String description;
    private String category;
    private String userId;
    private String userEmail;
    private String userName;
    private String assigneeId;
    private String assigneeName;
    @Builder.Default
    private TicketStatus status = TicketStatus.OPEN;
    @Builder.Default
    private TicketPriority priority = TicketPriority.MEDIUM;
    private Instant resolvedAt;
    @Builder.Default
    private List<Reply> replies = new ArrayList<>();

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Reply {
        private String id;
        private String message;
        private String authorId;
        private String authorName;
        private String authorRole;
        private Instant createdAt;
    }
}
