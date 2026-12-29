package com.wtn.monolith;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.jdbc.Sql;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@Sql(statements = {
        "DELETE FROM marks",
        "DELETE FROM courses",
        "DELETE FROM students",
        "DELETE FROM departments"
})
class MonolithApplicationTest {

    @Autowired
    private MockMvc mockMvc;

    @Test
    void shouldExposeAllFourModulesInSingleDeployment() throws Exception {
        mockMvc.perform(post("/api/departments")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"code\":\"CSE\",\"name\":\"Computer Science\",\"headOfDepartment\":\"Dr. Rao\"}"))
                .andExpect(status().isCreated());

        mockMvc.perform(post("/api/students")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"studentName\":\"Aarav\",\"department\":\"CSE\",\"email\":\"aarav@wtn.edu\",\"marks\":90.0}"))
                .andExpect(status().isCreated());

        mockMvc.perform(post("/api/courses")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"courseCode\":\"CS101\",\"courseName\":\"Spring Boot\",\"credits\":4,\"departmentCode\":\"CSE\"}"))
                .andExpect(status().isCreated());

        mockMvc.perform(post("/api/marks")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"studentId\":1,\"courseId\":1,\"score\":92.0}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.grade").value("A+"));

        mockMvc.perform(get("/api/departments")).andExpect(status().isOk());
        mockMvc.perform(get("/api/students")).andExpect(status().isOk());
        mockMvc.perform(get("/api/courses")).andExpect(status().isOk());
        mockMvc.perform(get("/api/marks/student/1")).andExpect(status().isOk());
    }
}
