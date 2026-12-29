
package com.wtn.gateway;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.cloud.gateway.route.RouteLocator;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest
class ApiGatewayTest {

    @Autowired
    RouteLocator routeLocator;

    @Test
    void configuresAllThreeServiceRoutes() {
        List<String> ids = routeLocator.getRoutes()
                .map(route -> route.getId())
                .collectList()
                .block();
        assertThat(ids).containsExactlyInAnyOrder("student-service", "course-service", "marks-service");
    }
}
