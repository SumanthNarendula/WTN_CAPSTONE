package com.wtn.kafka;

import com.wtn.kafka.config.ReceivedEventStore;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.kafka.test.context.EmbeddedKafka;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
import static org.awaitility.Awaitility.await;

@SpringBootTest
@AutoConfigureMockMvc
@EmbeddedKafka(partitions = 1, topics = {"student-events"})
class KafkaIntegrationTest {

    @Autowired MockMvc mockMvc;
    @Autowired ReceivedEventStore store;

    @Test
    void studentEventIsProducedAndConsumed() throws Exception {
        String payload = """
                {"eventId":"evt-001","studentName":"Aarav Sharma","department":"CSE","marks":88.5,"eventTime":"2026-12-24T10:00:00Z"}
                """;

        mockMvc.perform(post("/api/events/student")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payload))
                .andExpect(status().isAccepted());

        await().atMost(java.time.Duration.ofSeconds(15)).untilAsserted(() ->
                assertThat(store.getEvents()).hasSize(1));

        assertThat(store.getEvents().get(0)).contains("Aarav Sharma");
    }
}
