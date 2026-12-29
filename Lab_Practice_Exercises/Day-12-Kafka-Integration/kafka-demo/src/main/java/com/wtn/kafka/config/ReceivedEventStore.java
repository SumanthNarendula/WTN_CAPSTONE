package com.wtn.kafka.config;

import org.springframework.stereotype.Component;

import java.util.List;
import java.util.concurrent.CopyOnWriteArrayList;

@Component
public class ReceivedEventStore {
    private final CopyOnWriteArrayList<String> events = new CopyOnWriteArrayList<>();

    public void add(String event) {
        events.add(event);
    }

    public List<String> getEvents() {
        return List.copyOf(events);
    }
}
