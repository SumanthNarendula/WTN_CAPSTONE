package com.learnsphere.support;

import com.learnsphere.common.ApiException;
import com.learnsphere.common.PageResponse;
import com.learnsphere.security.SecurityUtils;
import com.learnsphere.user.Role;
import com.learnsphere.user.User;
import com.learnsphere.user.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class SupportTicketService {

    private final SupportTicketRepository repository;
    private final UserRepository userRepository;

    public PageResponse<TicketResponse> list(String q, TicketStatus status, TicketPriority priority,
                                             String assigneeId, int page, int size) {
        Pageable pageable = PageRequest.of(page, Math.min(size, 100));
        Page<SupportTicket> result;
        if (q != null && !q.isBlank()) {
            result = repository.findBySubjectContainingIgnoreCaseOrDescriptionContainingIgnoreCaseOrUserNameContainingIgnoreCase(
                    q.trim(), q.trim(), q.trim(), pageable);
        } else if (status != null && assigneeId != null) {
            result = repository.findByStatusAndAssigneeId(status, assigneeId, pageable);
        } else if (status != null) {
            result = repository.findByStatus(status, pageable);
        } else if (priority != null) {
            result = repository.findByPriority(priority, pageable);
        } else if (assigneeId != null) {
            result = repository.findByAssigneeId(assigneeId, pageable);
        } else {
            result = repository.findAll(pageable);
        }
        return PageResponse.from(result.map(this::toResponse));
    }

    public TicketResponse create(SupportTicketRequest request, String currentUserId) {
        if (request.getSubject() == null || request.getSubject().isBlank()) {
            throw ApiException.badRequest("Subject is required.");
        }
        if (request.getDescription() == null || request.getDescription().isBlank()) {
            throw ApiException.badRequest("Description is required.");
        }
        String userId = request.getUserId() == null || request.getUserId().isBlank()
                ? currentUserId : request.getUserId();
        User user = userRepository.findById(userId)
                .orElseThrow(() -> ApiException.badRequest("Requester not found."));
        String number;
        do {
            number = "TSK-" + LocalDate.now().getYear() + "-" + UUID.randomUUID().toString().substring(0, 6).toUpperCase();
        } while (repository.findByTicketNumber(number).isPresent());
        SupportTicket ticket = SupportTicket.builder()
                .ticketNumber(number)
                .subject(request.getSubject().trim())
                .description(request.getDescription().trim())
                .category(request.getCategory())
                .userId(user.getId())
                .userEmail(user.getEmail())
                .userName(user.getFullName())
                .status(TicketStatus.OPEN)
                .priority(request.getPriority() == null ? TicketPriority.MEDIUM : request.getPriority())
                .build();
        return toResponse(repository.save(ticket));
    }

    public TicketResponse get(String id) {
        return toResponse(repository.findById(id)
                .orElseThrow(() -> ApiException.notFound("Support ticket not found.")));
    }

    public TicketResponse updateStatus(String id, TicketStatus status) {
        SupportTicket ticket = repository.findById(id)
                .orElseThrow(() -> ApiException.notFound("Support ticket not found."));
        ticket.setStatus(status);
        if (status == TicketStatus.RESOLVED || status == TicketStatus.CLOSED) {
            if (ticket.getResolvedAt() == null) ticket.setResolvedAt(Instant.now());
        } else {
            ticket.setResolvedAt(null);
        }
        return toResponse(repository.save(ticket));
    }

    public TicketResponse assign(String id, String assigneeId) {
        SupportTicket ticket = repository.findById(id)
                .orElseThrow(() -> ApiException.notFound("Support ticket not found."));
        User assignee = userRepository.findById(assigneeId)
                .orElseThrow(() -> ApiException.badRequest("Assignee not found."));
        ticket.setAssigneeId(assignee.getId());
        ticket.setAssigneeName(assignee.getFullName());
        if (ticket.getStatus() == TicketStatus.OPEN) {
            ticket.setStatus(TicketStatus.IN_PROGRESS);
        }
        return toResponse(repository.save(ticket));
    }

    public TicketResponse reply(String id, String message) {
        if (message == null || message.isBlank()) {
            throw ApiException.badRequest("Reply message is required.");
        }
        SupportTicket ticket = repository.findById(id)
                .orElseThrow(() -> ApiException.notFound("Support ticket not found."));
        var user = SecurityUtils.currentUser();
        SupportTicket.Reply reply = SupportTicket.Reply.builder()
                .id(UUID.randomUUID().toString())
                .message(message.trim())
                .authorId(user.getId())
                .authorName(user.getFullName())
                .authorRole(user.getRole().name())
                .createdAt(Instant.now())
                .build();
        ticket.getReplies().add(reply);
        if (ticket.getStatus() == TicketStatus.RESOLVED || ticket.getStatus() == TicketStatus.CLOSED) {
            ticket.setStatus(TicketStatus.IN_PROGRESS);
            ticket.setResolvedAt(null);
        }
        return toResponse(repository.save(ticket));
    }

    public void delete(String id) {
        if (!repository.existsById(id)) {
            throw ApiException.notFound("Support ticket not found.");
        }
        repository.deleteById(id);
    }

    public List<AssigneeResponse> assignees() {
        return userRepository.findByRole(Role.ADMIN, PageRequest.of(0, 100)).stream()
                .map(user -> AssigneeResponse.builder()
                        .id(user.getId())
                        .name(user.getFullName())
                        .email(user.getEmail())
                        .build())
                .toList();
    }

    public TicketResponse toResponse(SupportTicket ticket) {
        return TicketResponse.builder()
                .id(ticket.getId())
                .ticketNumber(ticket.getTicketNumber())
                .subject(ticket.getSubject())
                .description(ticket.getDescription())
                .category(ticket.getCategory())
                .userId(ticket.getUserId())
                .userEmail(ticket.getUserEmail())
                .userName(ticket.getUserName())
                .assigneeId(ticket.getAssigneeId())
                .assigneeName(ticket.getAssigneeName())
                .status(ticket.getStatus())
                .priority(ticket.getPriority())
                .resolvedAt(ticket.getResolvedAt())
                .replies(ticket.getReplies() == null ? List.of() : List.copyOf(ticket.getReplies()))
                .createdAt(ticket.getCreatedAt())
                .updatedAt(ticket.getUpdatedAt())
                .build();
    }
}
