package com.wtn.kafka.consumer;

import com.wtn.kafka.config.ReceivedEventStore;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

@Component
public class EventConsumer {
    private final ReceivedEventStore store;

    public EventConsumer(ReceivedEventStore store) {
        this.store = store;
    }

    @KafkaListener(topics = "student-events", groupId = "marks-service")
    public void consume(String message) {
        store.add(message);
        System.out.println("Received student registration event: " + message);
    }
}
