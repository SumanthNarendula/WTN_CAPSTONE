package com.wtn.restapi;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.wtn.restapi.model.Student;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import static org.hamcrest.Matchers.greaterThanOrEqualTo;
import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class StudentControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void shouldListSeededStudents() throws Exception {
        mockMvc.perform(get("/api/students"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(greaterThanOrEqualTo(5))));
    }

    @Test
    void shouldCreateFetchUpdateAndDeleteStudent() throws Exception {
        Student newStudent = new Student(null, "Meera Krishnan", "ECE", "meera.k@wtn.edu", 89.0);

        String response = mockMvc.perform(post("/api/students")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(newStudent)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").exists())
                .andExpect(jsonPath("$.studentName").value("Meera Krishnan"))
                .andReturn().getResponse().getContentAsString();

        Long createdId = objectMapper.readValue(response, Student.class).getId();

        mockMvc.perform(get("/api/students/" + createdId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value("meera.k@wtn.edu"));

        newStudent.setMarks(95.0);
        mockMvc.perform(put("/api/students/" + createdId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(newStudent)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.marks").value(95.0));

        mockMvc.perform(delete("/api/students/" + createdId))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/students/" + createdId))
                .andExpect(status().isNotFound());
    }
}
