package com.wtn.student;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class StudentControllerTest {

    @Autowired MockMvc mockMvc;
    @Autowired ObjectMapper objectMapper;

    @Test
    void fullCrudFlow() throws Exception {
        String create = mockMvc.perform(post("/api/students")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"studentName\":\"Aarav Sharma\",\"department\":\"CSE\",\"email\":\"aarav@wtn.edu\",\"marks\":88.5}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").exists())
                .andReturn().getResponse().getContentAsString();

        long id = objectMapper.readTree(create).get("id").asLong();

        mockMvc.perform(get("/api/students"))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/students/" + id))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.studentName").value("Aarav Sharma"));

        mockMvc.perform(put("/api/students/" + id)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"studentName\":\"Aarav Sharma\",\"department\":\"IT\",\"email\":\"aarav@wtn.edu\",\"marks\":91.0}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.department").value("IT"));

        mockMvc.perform(delete("/api/students/" + id))
                .andExpect(status().isNoContent());
    }

    @Test
    void rejectsInvalidMarks() throws Exception {
        mockMvc.perform(post("/api/students")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"studentName\":\"Bad Student\",\"department\":\"CSE\",\"email\":\"bad@wtn.edu\",\"marks\":120}"))
                .andExpect(status().isBadRequest());
    }
}
