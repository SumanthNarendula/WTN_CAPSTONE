package com.wtn.validation;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.wtn.validation.entity.Student;
import com.wtn.validation.repository.StudentRepository;
import org.junit.jupiter.api.BeforeEach;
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
class ExceptionHandlingIntegrationTest {

    @Autowired private MockMvc mockMvc;
    @Autowired private ObjectMapper objectMapper;
    @Autowired private StudentRepository studentRepository;

    @BeforeEach
    void clear() {
        studentRepository.deleteAll();
    }

    @Test
    void shouldReturn404ForMissingStudent() throws Exception {
        mockMvc.perform(get("/api/students/999"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value(404))
                .andExpect(jsonPath("$.message").value("Student not found with id: 999"));
    }

    @Test
    void shouldReturn409ForDuplicateEmail() throws Exception {
        Student s = new Student("Aarav", "CSE", "dup@wtn.edu", 85.0);
        studentRepository.save(s);

        Student duplicate = new Student("Aarav Copy", "IT", "dup@wtn.edu", 90.0);
        mockMvc.perform(post("/api/students")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(duplicate)))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.status").value(409));
    }

    @Test
    void shouldReturn400ForInvalidMarksViaPatch() throws Exception {
        Student saved = studentRepository.save(new Student("Priya", "ECE", "priya@wtn.edu", 88.0));

        mockMvc.perform(patch("/api/students/" + saved.getId() + "/marks").param("marks", "150"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400));
    }

    @Test
    void shouldReturn400WithFieldErrorsWhenBeanValidationFails() throws Exception {
        Student invalid = new Student("", "", "not-an-email", 120.0);

        mockMvc.perform(post("/api/students")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(invalid)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.validationErrors.studentName").exists())
                .andExpect(jsonPath("$.validationErrors.department").exists())
                .andExpect(jsonPath("$.validationErrors.email").exists())
                .andExpect(jsonPath("$.validationErrors.marks").exists());
    }
}
