package com.wtn.kafka.controller;

import com.wtn.kafka.event.StudentEvent;
import com.wtn.kafka.producer.EventPublisher;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.UUID;

@RestController
@RequestMapping("/api/events")
public class EventController {
    private final EventPublisher publisher;

    public EventController(EventPublisher publisher) {
        this.publisher = publisher;
    }

    @PostMapping("/student")
    public ResponseEntity<String> publishStudentEvent(@RequestBody StudentEvent event) {
        try {
            publisher.publish(new StudentEvent(
                    event.eventId() == null ? UUID.randomUUID().toString() : event.eventId(),
                    event.studentName(),
                    event.department(),
                    event.marks(),
                    event.eventTime() == null ? Instant.now() : event.eventTime()));
            return ResponseEntity.accepted().body("Student registration event published to student-events");
        } catch (Exception ex) {
            return ResponseEntity.internalServerError().body("Failed to publish event: " + ex.getMessage());
        }
    }
}
