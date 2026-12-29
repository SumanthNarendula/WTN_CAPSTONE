package com.wtn.testing;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.wtn.testing.controller.StudentController;
import com.wtn.testing.entity.Student;
import com.wtn.testing.exception.StudentNotFoundException;
import com.wtn.testing.service.StudentService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(StudentController.class)
class StudentControllerMockMvcTest {

    @Autowired private MockMvc mockMvc;
    @Autowired private ObjectMapper objectMapper;

    @MockitoBean
    private StudentService studentService;

    @Test
    void shouldReturnStudentsList() throws Exception {
        when(studentService.getAllStudents()).thenReturn(List.of(
                new Student(1L, "Aarav Sharma", "CSE", "aarav@wtn.edu", 89.5),
                new Student(2L, "Priya Nair", "ECE", "priya@wtn.edu", 93.0)
        ));

        mockMvc.perform(get("/api/students"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].studentName").value("Aarav Sharma"))
                .andExpect(jsonPath("$[1].department").value("ECE"));
    }

    @Test
    void shouldCreateStudent() throws Exception {
        Student req = new Student(null, "Rohan", "IT", "rohan@wtn.edu", 78.0);
        Student saved = new Student(3L, "Rohan", "IT", "rohan@wtn.edu", 78.0);
        when(studentService.createStudent(any(Student.class))).thenReturn(saved);

        mockMvc.perform(post("/api/students")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value(3));
    }

    @Test
    void shouldReturn404WhenStudentMissing() throws Exception {
        when(studentService.getStudentById(99L)).thenThrow(new StudentNotFoundException(99L));

        mockMvc.perform(get("/api/students/99"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").value("Student not found with id: 99"));
    }

    @Test
    void shouldUpdateAndDeleteStudent() throws Exception {
        Student updated = new Student(1L, "Aarav Updated", "CSE", "aarav@wtn.edu", 96.0);
        when(studentService.updateStudent(eq(1L), any(Student.class))).thenReturn(updated);
        doNothing().when(studentService).deleteStudent(1L);

        mockMvc.perform(put("/api/students/1")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(updated)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.marks").value(96.0));

        mockMvc.perform(delete("/api/students/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message").value("Deleted student id: 1"));

        verify(studentService).deleteStudent(1L);
    }
}
