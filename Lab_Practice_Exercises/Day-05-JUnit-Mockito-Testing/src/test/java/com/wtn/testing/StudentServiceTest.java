package com.wtn.testing;

import com.wtn.testing.entity.Student;
import com.wtn.testing.exception.StudentNotFoundException;
import com.wtn.testing.repository.StudentRepository;
import com.wtn.testing.service.StudentService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class StudentServiceTest {

    @Mock
    private StudentRepository studentRepository;

    @InjectMocks
    private StudentService studentService;

    private Student sampleStudent;

    @BeforeEach
    void setUp() {
        sampleStudent = new Student(1L, "Aarav Sharma", "CSE", "aarav@wtn.edu", 89.5);
    }

    @Test
    @DisplayName("Should create student successfully")
    void testCreateStudent() {
        when(studentRepository.save(any(Student.class))).thenReturn(sampleStudent);

        Student created = studentService.createStudent(sampleStudent);

        assertNotNull(created);
        assertEquals("Aarav Sharma", created.getStudentName());
        assertEquals(89.5, created.getMarks());
        verify(studentRepository, times(1)).save(sampleStudent);
    }

    @Test
    @DisplayName("Should return all students")
    void testGetAllStudents() {
        Student second = new Student(2L, "Priya Nair", "ECE", "priya@wtn.edu", 93.0);
        when(studentRepository.findAll()).thenReturn(List.of(sampleStudent, second));

        List<Student> students = studentService.getAllStudents();

        assertEquals(2, students.size());
        verify(studentRepository, times(1)).findAll();
    }

    @Test
    @DisplayName("Should retrieve student by ID")
    void testGetStudentByIdFound() {
        when(studentRepository.findById(1L)).thenReturn(Optional.of(sampleStudent));

        Student found = studentService.getStudentById(1L);

        assertEquals(1L, found.getId());
        assertEquals("CSE", found.getDepartment());
        verify(studentRepository).findById(1L);
    }

    @Test
    @DisplayName("Should throw StudentNotFoundException when ID does not exist")
    void testGetStudentByIdNotFound() {
        when(studentRepository.findById(99L)).thenReturn(Optional.empty());

        StudentNotFoundException ex = assertThrows(
                StudentNotFoundException.class,
                () -> studentService.getStudentById(99L));

        assertTrue(ex.getMessage().contains("99"));
        verify(studentRepository).findById(99L);
    }

    @Test
    @DisplayName("Should update existing student")
    void testUpdateStudent() {
        Student updated = new Student(1L, "Aarav S.", "IT", "aarav.s@wtn.edu", 95.0);
        when(studentRepository.findById(1L)).thenReturn(Optional.of(sampleStudent));
        when(studentRepository.save(any(Student.class))).thenReturn(updated);

        Student result = studentService.updateStudent(1L, updated);

        assertEquals("IT", result.getDepartment());
        assertEquals(95.0, result.getMarks());
        verify(studentRepository).save(any(Student.class));
    }

    @Test
    @DisplayName("Should delete student when ID exists")
    void testDeleteStudentSuccess() {
        when(studentRepository.existsById(1L)).thenReturn(true);
        doNothing().when(studentRepository).deleteById(1L);

        assertDoesNotThrow(() -> studentService.deleteStudent(1L));

        verify(studentRepository).existsById(1L);
        verify(studentRepository).deleteById(1L);
    }

    @Test
    @DisplayName("Should throw StudentNotFoundException when deleting missing student")
    void testDeleteStudentNotFound() {
        when(studentRepository.existsById(77L)).thenReturn(false);

        assertThrows(StudentNotFoundException.class, () -> studentService.deleteStudent(77L));

        verify(studentRepository, never()).deleteById(anyLong());
    }
}
