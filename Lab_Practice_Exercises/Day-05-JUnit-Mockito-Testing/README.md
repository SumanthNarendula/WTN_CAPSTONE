# Exercise 05: JUnit 5, Mockito & MockMvc Testing

## 1. Exercise Title
Unit & Web Layer Testing using JUnit 5, Mockito, and Spring MockMvc

## 2. Objective
Write thorough unit tests for `StudentService` using Mockito (`@Mock`, `@InjectMocks`, `when`, `thenReturn`, `verify`) and slice integration tests for `StudentController` using `@WebMvcTest` and `MockMvc`.

## 3. Concepts Covered
- JUnit 5 (`@Test`, `@BeforeEach`, `@DisplayName`, `assertEquals`, `assertThrows`, `assertDoesNotThrow`)
- Mockito (`@ExtendWith(MockitoExtension.class)`, `@Mock`, `@InjectMocks`, `when/thenReturn`, `doNothing`, `verify`, `never`)
- `@WebMvcTest` + `@MockitoBean` (Spring Boot 3.4+) + `MockMvc` JSON assertions

## 4. Complete Source Code Overview
- Production: `Student.java`, `StudentRepository.java`, `StudentService.java`, `StudentController.java`, `StudentNotFoundException.java`
- Tests: `StudentServiceTest.java` (7 unit tests), `StudentControllerMockMvcTest.java` (4 MockMvc tests)

## 5. Setup Instructions
JDK 21+ and Maven 3.9+. No external DB required.

## 6. Execution Instructions
```powershell
cd D:\WTN-FullStack-Practice\Day-05-JUnit-Mockito-Testing
mvn test
```

## 7. Expected Output
11 tests run, 0 failures, 0 errors (`BUILD SUCCESS`).

## 8. Actual Verification Results
Verified via `mvn -o test` (recorded in final verification summary).

## 9. Screenshot Instructions
1. `screenshots/05-junit-mockito-results.png` — Terminal output showing all 11 passing tests.
