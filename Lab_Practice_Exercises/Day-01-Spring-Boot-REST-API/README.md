# Exercise 01: Spring Boot REST API – Student Management

## 1. Exercise Title
Spring Boot REST API – CRUD Operations for Student Management

## 2. Objective
Build a layered Spring Boot REST API implementing full CRUD operations for managing students using `StudentController`, `StudentService`, `StudentRepository`, and `Student`.

## 3. Concepts Covered
- Spring Boot project structure and auto-configuration
- Layered architecture (Controller → Service → Repository → Model)
- REST annotations: `@RestController`, `@RequestMapping`, `@GetMapping`, `@PostMapping`, `@PutMapping`, `@DeleteMapping`, `@PathVariable`, `@RequestBody`
- `ResponseEntity` and HTTP status codes (`200 OK`, `201 Created`, `404 Not Found`)
- Cross-Origin Resource Sharing (`@CrossOrigin`) for React/Angular frontends
- Integration testing with `@SpringBootTest` and `MockMvc`

## 4. Complete Source Code Overview
- `pom.xml` — Maven configuration (Spring Boot 3.4.5, Java 21)
- `src/main/resources/application.properties` — Server port `8080`
- `src/main/java/com/wtn/restapi/StudentRestApiApplication.java` — Main entry point
- `src/main/java/com/wtn/restapi/model/Student.java` — Student POJO (`id`, `studentName`, `department`, `email`, `marks`)
- `src/main/java/com/wtn/restapi/repository/StudentRepository.java` — In-memory repository seeded with 5 students
- `src/main/java/com/wtn/restapi/service/StudentService.java` — Business logic layer
- `src/main/java/com/wtn/restapi/controller/StudentController.java` — REST endpoints (`/api/students`)
- `src/test/java/com/wtn/restapi/StudentControllerTest.java` — End-to-end MockMvc CRUD test

## 5. Setup Instructions
- Prerequisites: JDK 21+, Apache Maven 3.9+
- Verify: `java -version` and `mvn -version`

## 6. Execution Instructions
```powershell
cd D:\WTN-FullStack-Practice\Day-01-Spring-Boot-REST-API
mvn test
mvn spring-boot:run
```

## 7. Expected Output
| Method | Endpoint | Status | Description |
|--------|----------|--------|-------------|
| GET | `/api/students` | 200 | Returns JSON array of all students |
| GET | `/api/students/1` | 200 | Returns student with ID 1 |
| GET | `/api/students/999` | 404 | `{"message":"Student not found with id: 999"}` |
| POST | `/api/students` | 201 | Creates and returns new student with generated ID |
| PUT | `/api/students/1` | 200 | Updates existing student fields |
| DELETE | `/api/students/1` | 200 | Deletes student and returns confirmation message |

## 8. Actual Verification Results
Verified via Maven build and test run (`mvn -o test`) — results recorded in the final verification step.

## 9. Screenshot Instructions
1. Capture `mvn test` passing output → save as `screenshots/01-rest-api-tests.png`.
2. Capture Postman `GET /api/students` and `POST /api/students` responses → save as `screenshots/01-rest-api-postman.png`.
