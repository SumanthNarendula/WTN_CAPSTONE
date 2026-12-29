# Exercise 08: Convert Monolith into Microservices

## 1. Exercise Title
Split the Student Management monolith into three independent Spring Boot services:
Student Service, Course Service, and Marks Service.

## 2. Objective
Demonstrate how a monolithic application is decomposed into independently deployable
services, each with its own process, port, and database. The three services communicate
over HTTP and are tested independently with Postman.

## 3. Services and Ports

| Service | Port | Database (demo) | Main endpoints |
|---------|------|-----------------|----------------|
| student-service | 8081 | `studentdb` (H2) | `/api/students` |
| course-service | 8082 | `coursedb` (H2) | `/api/courses` |
| marks-service | 8083 | `marksdb` (H2) | `/api/marks`, `/api/marks/student/{id}`, `/api/marks/course/{id}` |

Each service is a separate Maven application with its own `pom.xml`, entity, repository,
service, controller, exception handling, and test suite. H2 is used for the automated
demo; for MySQL, replace the datasource URL with a database/schema per service (see
`Database-Scripts/06-microservices-schemas.sql`).

## 4. Project Structure
```
08-Microservices/
├── student-service/   (port 8081)
├── course-service/    (port 8082)
└── marks-service/     (port 8083)
```

### student-service
- `entity/Student.java` - student entity with validation.
- `repository/StudentRepository.java` - `JpaRepository` plus `findByDepartment`, `findByMarksGreaterThan`, and `findByEmail`.
- `service/StudentService.java` - create/find/update/delete and duplicate-email detection.
- `controller/StudentController.java` - CRUD REST API.
- `exception/` - `ResourceNotFoundException`, `DuplicateStudentException`, `GlobalExceptionHandler`.

### course-service
- `entity/Course.java` - course code, name, credits, department.
- `repository/CourseRepository.java` - lookup by department and course code.
- `service/CourseService.java` - CRUD with duplicate-code detection.
- `controller/CourseController.java` - CRUD REST API.

### marks-service
- `entity/Marks.java` - studentId, courseId, score, and a computed `grade`.
- `repository/MarksRepository.java` - lookup by student and by course.
- `service/MarksService.java` - CRUD for marks records.
- `controller/MarksController.java` - CRUD plus student/course lookups.

## 5. Running the Services
```powershell
cd D:\WTN-FullStack-Practice\Day-08-Microservices\student-service
mvn spring-boot:run

cd ..\course-service
mvn spring-boot:run

cd ..\marks-service
mvn spring-boot:run
```
Each service starts on its configured port. H2 consoles are available at
`http://localhost:<port>/h2-console` (JDBC URL: `jdbc:h2:mem:<dbname>`).

## 6. Smoke Tests (run with three services started)
```powershell
# Student
curl http://localhost:8081/api/students

# Course
curl http://localhost:8082/api/courses

# Marks
curl http://localhost:8083/api/marks
```

Create a student, a course, and a marks record, then verify the grade:
```powershell
curl -X POST http://localhost:8081/api/students -H "Content-Type: application/json" -d "{"studentName":"Aarav","department":"CSE","email":"aarav@wtn.edu","marks":88.5}"
curl -X POST http://localhost:8082/api/courses -H "Content-Type: application/json" -d "{"courseCode":"CS101","courseName":"Java","credits":4,"department":"CSE"}"
curl -X POST http://localhost:8083/api/marks -H "Content-Type: application/json" -d "{"studentId":1,"courseId":1,"score":91}"
```

## 7. Test Results (verified)
| Project | Test | Result |
|---------|------|--------|
| student-service | `StudentControllerTest` (2 tests: CRUD, invalid marks) | PASSED |
| course-service | `CourseControllerTest` (1 test: CRUD) | PASSED |
| marks-service | `MarksControllerTest` (1 test: create/read/update/delete + grade) | PASSED |

Run each with:
```powershell
mvn test
```

## 8. Monolith vs Microservices
- Monolith (Exercise 07): one deployable unit, one database, shared code, simple
  debugging, but coordinated releases and a single scaling unit.
- Microservices (this exercise): independently deployable services, separate data
  stores, independent scaling, clear service boundaries, and network-based
  communication. Trade-offs include distributed tracing, eventual consistency,
  service discovery, and API governance.

## 9. Documentation
- Architecture: `../Day-13-GenAI-and-Backend-Mini-Project/Architecture-Diagrams.md` (microservices diagram).
- Database schemas: `Database-Scripts/06-microservices-schemas.sql`.
- API collection: `Postman-Collections/Student-Service.postman_collection.json`,
  `Course-Service.postman_collection.json`, `Marks-Service.postman_collection.json`.
- End-to-end gateway flow: `../Day-13-GenAI-and-Backend-Mini-Project/Postman/Microservices-Integration.postman_collection.json`.
