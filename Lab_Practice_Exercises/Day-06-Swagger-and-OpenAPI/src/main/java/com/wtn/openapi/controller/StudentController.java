package com.wtn.openapi.controller;

import com.wtn.openapi.model.Student;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.ArraySchema;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicLong;

@RestController
@RequestMapping("/api/students")
@Tag(name = "Student Management", description = "CRUD operations for managing student records")
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:3000", "http://localhost:4200"})
public class StudentController {

    private final Map<Long, Student> store = new ConcurrentHashMap<>();
    private final AtomicLong seq = new AtomicLong(1);

    public StudentController() {
        createInternal(new Student(null, "Aarav Sharma", "CSE", "aarav@wtn.edu", 88.5));
        createInternal(new Student(null, "Priya Nair", "ECE", "priya@wtn.edu", 92.0));
    }

    private Student createInternal(Student s) {
        s.setId(seq.getAndIncrement());
        store.put(s.getId(), s);
        return s;
    }

    @GetMapping
    @Operation(summary = "Get all students", description = "Retrieves a complete list of all registered students.")
    @ApiResponse(responseCode = "200", description = "Successfully retrieved student list",
            content = @Content(array = @ArraySchema(schema = @Schema(implementation = Student.class))))
    public ResponseEntity<List<Student>> getAllStudents() {
        return ResponseEntity.ok(new ArrayList<>(store.values()));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get student by ID", description = "Fetches a single student record by its unique ID.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Student found",
                    content = @Content(schema = @Schema(implementation = Student.class))),
            @ApiResponse(responseCode = "404", description = "Student not found", content = @Content)
    })
    public ResponseEntity<?> getStudentById(
            @Parameter(description = "ID of the student to fetch", example = "1", required = true)
            @PathVariable Long id) {
        Student student = store.get(id);
        if (student == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("message", "Student not found with id: " + id));
        }
        return ResponseEntity.ok(student);
    }

    @PostMapping
    @Operation(summary = "Create a new student", description = "Validates and registers a new student record.")
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "Student created successfully",
                    content = @Content(schema = @Schema(implementation = Student.class))),
            @ApiResponse(responseCode = "400", description = "Invalid input payload", content = @Content)
    })
    public ResponseEntity<Student> createStudent(@Valid @RequestBody Student student) {
        return ResponseEntity.status(HttpStatus.CREATED).body(createInternal(student));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update an existing student", description = "Updates details of an existing student by ID.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Student updated successfully",
                    content = @Content(schema = @Schema(implementation = Student.class))),
            @ApiResponse(responseCode = "404", description = "Student not found", content = @Content)
    })
    public ResponseEntity<?> updateStudent(
            @Parameter(description = "ID of the student to update", example = "1", required = true)
            @PathVariable Long id,
            @Valid @RequestBody Student updated) {
        if (!store.containsKey(id)) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("message", "Student not found with id: " + id));
        }
        updated.setId(id);
        store.put(id, updated);
        return ResponseEntity.ok(updated);
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete a student", description = "Removes a student record permanently by ID.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Student deleted successfully"),
            @ApiResponse(responseCode = "404", description = "Student not found")
    })
    public ResponseEntity<Map<String, String>> deleteStudent(
            @Parameter(description = "ID of the student to delete", example = "1", required = true)
            @PathVariable Long id) {
        if (store.remove(id) == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("message", "Student not found with id: " + id));
        }
        return ResponseEntity.ok(Map.of("message", "Deleted student id: " + id));
    }
}
