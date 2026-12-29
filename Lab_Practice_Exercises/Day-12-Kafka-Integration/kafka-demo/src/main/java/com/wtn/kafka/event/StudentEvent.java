package com.wtn.kafka.event;

import java.time.Instant;

public record StudentEvent(
        String eventId,
        String studentName,
        String department,
        double marks,
        Instant eventTime) {
}
