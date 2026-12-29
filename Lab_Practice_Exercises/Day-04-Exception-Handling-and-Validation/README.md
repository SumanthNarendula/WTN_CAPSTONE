# Exercise 04: Exception Handling & Bean Validation

## 1. Exercise Title
Custom Exceptions, Global Exception Handling (`@ControllerAdvice`), and Input Validation (`@Valid`)

## 2. Objective
Implement domain-specific exceptions (`StudentNotFoundException`, `DuplicateStudentException`, `InvalidMarksException`), centralized `@ControllerAdvice` error responses, and Jakarta Bean Validation on Student inputs.

## 3. Concepts Covered
- Custom runtime exceptions
- `@ControllerAdvice` and `@ExceptionHandler`
- Structured `ErrorResponse` JSON payload
- `@Valid`, `@NotBlank`, `@Size`, `@Email`, `@NotNull`, `@DecimalMin`, `@DecimalMax`
- Proper HTTP status mapping: `404 Not Found`, `409 Conflict`, `400 Bad Request`, `500 Internal Server Error`

## 4. Complete Source Code Overview
- Exceptions: `StudentNotFoundException`, `DuplicateStudentException`, `InvalidMarksException`, `ErrorResponse`, `GlobalExceptionHandler`
- Entity/Repo/Service/Controller: `Student`, `StudentRepository`, `StudentService`, `StudentController`
- Tests: `ExceptionHandlingIntegrationTest`

## 5. Setup Instructions
JDK 21+ and Maven 3.9+ (uses H2 in-memory DB by default).

## 6. Execution Instructions
```powershell
cd D:\WTN-FullStack-Practice\Day-04-Exception-Handling-and-Validation
mvn test
mvn spring-boot:run
```

## 7. Expected Output
- `GET /api/students/999` → HTTP `404` with error JSON
- Duplicate `POST /api/students` email → HTTP `409 Conflict`
- `PATCH /api/students/1/marks?marks=150` → HTTP `400 Bad Request`
- Invalid JSON fields on `POST /api/students` → HTTP `400` with `validationErrors` map

## 8. Actual Verification Results
Verified via `mvn -o test` (recorded in final verification summary).

## 9. Screenshot Instructions
1. `screenshots/04-validation-400.png` — Postman invalid request response showing `validationErrors`.
2. `screenshots/04-notfound-404.png` — Postman 404 response.
