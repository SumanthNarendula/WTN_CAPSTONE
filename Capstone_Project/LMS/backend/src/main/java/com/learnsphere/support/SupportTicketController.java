package com.learnsphere.support;

import com.learnsphere.common.ApiResponse;
import com.learnsphere.common.PageResponse;
import com.learnsphere.user.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/admin/support-tickets")
@PreAuthorize("hasRole('ADMIN')")
@RequiredArgsConstructor
public class SupportTicketController {

    private final SupportTicketService ticketService;
    private final NotificationService notificationService;

    @GetMapping
    public ResponseEntity<ApiResponse<PageResponse<TicketResponse>>> list(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) TicketStatus status,
            @RequestParam(required = false) TicketPriority priority,
            @RequestParam(required = false) String assigneeId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(ApiResponse.ok(
                ticketService.list(q, status, priority, assigneeId, page, size)));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<TicketResponse>> create(@RequestBody SupportTicketRequest request) {
        TicketResponse response = ticketService.create(request, com.learnsphere.security.SecurityUtils.currentUserId());
        notificationService.logAction("TICKET_CREATED", "SUPPORT_TICKET", response.getId(),
                "Created ticket " + response.getTicketNumber() + " - " + response.getSubject(),
                Map.of("priority", response.getPriority().name(), "status", response.getStatus().name()));
        return ResponseEntity.ok(ApiResponse.ok("Ticket created", response));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<TicketResponse>> get(@PathVariable String id) {
        return ResponseEntity.ok(ApiResponse.ok(ticketService.get(id)));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<ApiResponse<TicketResponse>> updateStatus(@PathVariable String id,
                                                                    @RequestBody StatusUpdateRequest request) {
        TicketResponse response = ticketService.updateStatus(id, request.getStatus());
        notificationService.logAction("TICKET_STATUS_CHANGED", "SUPPORT_TICKET", id,
                "Ticket " + response.getTicketNumber() + " set to " + response.getStatus(),
                Map.of("status", response.getStatus().name()));
        return ResponseEntity.ok(ApiResponse.ok("Ticket status updated", response));
    }

    @PatchMapping("/{id}/assign")
    public ResponseEntity<ApiResponse<TicketResponse>> assign(@PathVariable String id,
                                                              @RequestBody AssignRequest request) {
        TicketResponse response = ticketService.assign(id, request.getAssigneeId());
        notificationService.logAction("TICKET_ASSIGNED", "SUPPORT_TICKET", id,
                "Ticket " + response.getTicketNumber() + " assigned to " + response.getAssigneeName(),
                Map.of("assigneeId", response.getAssigneeId()));
        return ResponseEntity.ok(ApiResponse.ok("Ticket assigned", response));
    }

    @PostMapping("/{id}/reply")
    public ResponseEntity<ApiResponse<TicketResponse>> reply(@PathVariable String id,
                                                             @RequestBody ReplyRequest request) {
        TicketResponse response = ticketService.reply(id, request.getMessage());
        notificationService.logAction("TICKET_REPLIED", "SUPPORT_TICKET", id,
                "Replied to ticket " + response.getTicketNumber(),
                Map.of("replyCount", response.getReplies().size()));
        return ResponseEntity.ok(ApiResponse.ok("Reply added", response));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable String id) {
        ticketService.delete(id);
        notificationService.logAction("TICKET_DELETED", "SUPPORT_TICKET", id, "Deleted ticket", Map.of());
        return ResponseEntity.ok(ApiResponse.ok("Ticket deleted", (Void) null));
    }

    @GetMapping("/assignees")
    public ResponseEntity<ApiResponse<List<AssigneeResponse>>> assignees() {
        return ResponseEntity.ok(ApiResponse.ok(ticketService.assignees()));
    }
}
