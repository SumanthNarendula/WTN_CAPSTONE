package com.learnsphere.support;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.Optional;

public interface SupportTicketRepository extends MongoRepository<SupportTicket, String> {
    Page<SupportTicket> findBySubjectContainingIgnoreCaseOrDescriptionContainingIgnoreCaseOrUserNameContainingIgnoreCase(
            String subject, String description, String userName, Pageable pageable);

    Page<SupportTicket> findByStatusAndAssigneeId(TicketStatus status, String assigneeId, Pageable pageable);

    Page<SupportTicket> findByStatus(TicketStatus status, Pageable pageable);

    Page<SupportTicket> findByPriority(TicketPriority priority, Pageable pageable);

    Page<SupportTicket> findByAssigneeId(String assigneeId, Pageable pageable);

    Optional<SupportTicket> findByTicketNumber(String ticketNumber);
}
