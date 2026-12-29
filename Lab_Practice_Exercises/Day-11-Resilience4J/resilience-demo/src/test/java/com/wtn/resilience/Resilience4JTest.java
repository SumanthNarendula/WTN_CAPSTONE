
package com.wtn.resilience;

import io.github.resilience4j.circuitbreaker.CircuitBreaker;
import io.github.resilience4j.circuitbreaker.CircuitBreakerRegistry;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.web.servlet.MockMvc;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.hamcrest.Matchers.containsString;

@SpringBootTest(properties = "demo.url=http://127.0.0.1:9/api/downstream")
@AutoConfigureMockMvc
class Resilience4JTest {

    @Autowired MockMvc mockMvc;
    @Autowired CircuitBreakerRegistry registry;

    @Test
    void opensCircuitAndReturnsFallbackWhenDownstreamFails() throws Exception {
        for (int i = 0; i < 4; i++) {
            mockMvc.perform(get("/api/demo/call"))
                    .andExpect(content().string(containsString("FALLBACK")));
        }

        CircuitBreaker circuitBreaker = registry.circuitBreaker("downstream");
        assertThat(circuitBreaker.getState()).isEqualTo(CircuitBreaker.State.OPEN);
    }
}
