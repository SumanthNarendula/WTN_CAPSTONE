
package com.wtn.client;

import com.wtn.client.client.StudentClient;
import com.wtn.client.model.Student;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class DemoControllerTest {

    @Autowired MockMvc mockMvc;

    @MockBean
    StudentClient studentClient;

    @Test
    void demoEndpointDelegatesToFeignClient() throws Exception {
        Student student = new Student();
        student.setId(1L);
        student.setStudentName("Aarav Sharma");
        student.setDepartment("CSE");
        student.setEmail("aarav@wtn.edu");
        student.setMarks(88.5);

        when(studentClient.getStudent(1L)).thenReturn(student);

        mockMvc.perform(get("/api/demo/students/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.studentName").value("Aarav Sharma"))
                .andExpect(jsonPath("$.department").value("CSE"));
    }
}
