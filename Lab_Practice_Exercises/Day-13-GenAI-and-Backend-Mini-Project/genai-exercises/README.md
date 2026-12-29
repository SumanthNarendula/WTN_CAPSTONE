# Exercise 13: GenAI and Backend Evaluation + Backend Mini-Project

## 1. Exercise Title
GenAI-assisted evaluation of backend concepts and completion of the Student Management
Microservices mini-project.

## 2. Objective
Use GenAI as a lab assistant to generate API test cases, explain exceptions, produce SQL,
and review code. Then consolidate the earlier microservices (Eureka, API Gateway,
Resilience4J, Kafka, MySQL/SQL, Swagger, and tests) into a coherent mini-project and
verify it end to end.

## 3. GenAI Exercises

### Exercise 1 - Generate sample REST API test cases
Prompt used:
> "Generate a Postman-ready test suite for a Spring Boot Student CRUD API with happy
> paths, validation failures, and not-found cases."

Generated test cases (reviewed and checked against the running APIs):

| # | Request | Expected |
|---|---------|----------|
| 1 | GET /api/students | 200, JSON array |
| 2 | GET /api/students/1 | 200, student object |
| 3 | GET /api/students/999999 | 404 with message |
| 4 | POST /api/students valid | 201, created with id |
| 5 | POST /api/students with blank name | 400, validation details |
| 6 | POST /api/students with marks 120 | 400, marks range error |
| 7 | POST /api/students duplicate email | 409, duplicate message |
| 8 | PUT /api/students/1 | 200, updated student |
| 9 | PUT /api/students/999999 | 404 |
| 10 | DELETE /api/students/1 | 204 |
| 11 | DELETE /api/students/1 again | 404 |

The corresponding requests are included in
`Postman-Collections/Student-Service.postman_collection.json` and
`Postman-Collections/Microservices-Integration.postman_collection.json`.

### Exercise 2 - Explain a Spring Boot exception and debugging steps
Generated explanation for `com.wtn.student.exception.ResourceNotFoundException`:

- Cause: the service could not find an entity with the supplied id, so it throws the
  custom runtime exception.
- Handling: `@RestControllerAdvice` maps it to HTTP 404 with a JSON body containing
  `status` and `message`.
- Debugging steps: check the path variable, confirm the entity was created, inspect the
  repository query, verify the database contents, and look for a missing `@Transactional`
  or a mismatched id type. Review the stack trace at the controller/service boundary and
  enable `logging.level.org.hibernate.SQL=DEBUG` to see the generated query.

This behavior is covered by `StudentControllerTest` and by the 404 scenarios in the
Postman collection.

### Exercise 3 - Generate sample SQL queries and verify correctness
Generated queries for the microservices schema (`Database-Scripts/06-microservices-schemas.sql`):

```sql
-- Students by department
SELECT * FROM students WHERE department = 'CSE';

-- Students with marks above a threshold
SELECT * FROM students WHERE marks > 75 ORDER BY marks DESC;

-- Marks with grade bands
SELECT student_id, course_id, score,
       CASE WHEN score >= 90 THEN 'A+'
            WHEN score >= 80 THEN 'A'
            WHEN score >= 70 THEN 'B'
            WHEN score >= 60 THEN 'C'
            WHEN score >= 50 THEN 'D'
            ELSE 'F' END AS grade
FROM marks;

-- Average marks per department (requires joining student and marks data)
SELECT s.department, AVG(m.score) AS average_score
FROM marks m
JOIN students s ON s.id = m.student_id
GROUP BY s.department;
```

The JPA derived queries and custom queries implemented in Exercises 02-03 cover the
equivalent behavior in the applications, and the SQL script is validated by the MySQL
import documented in `Documentation/Database-Setup-Guide.md`.

### Exercise 4 - Review a Spring Boot service class and suggest improvements
Review of `StudentService` (Exercise 08):

Strengths: layered design, repository injection, explicit exceptions, and validation at
the controller.

Suggested improvements:
1. Add `@Transactional` on write operations for consistency.
2. Introduce a DTO to avoid exposing entities and to decouple the API from persistence.
3. Use `Optional`/stream APIs consistently and centralize error codes.
4. Add integration tests for duplicate email and update-not-found scenarios.
5. Add metrics/audit fields (createdAt, updatedAt) and pagination for large collections.
6. Move hard-coded behavior (email uniqueness) into a domain policy if rules grow.

These are documented as improvement notes; the existing implementation remains compatible
with the exercise requirements.

### Exercise 5 - Complete the backend mini-project
The mini-project is composed of the working services and infrastructure from Exercises
08-12:

- Student, Course, and Marks services (ports 8081-8083).
- Eureka discovery server (8761) and a Feign/LoadBalancer client demo.
- API Gateway (8080) routing `/api/students/**`, `/api/courses/**`, `/api/marks/**`.
- Resilience4J circuit breaker with fallback (8085 demo).
- Kafka producer/consumer on `student-events` (embedded in tests; broker at localhost:9092 manually).
- Database scripts and Postman collections.
- JUnit/MockMvc tests for every service and the gateway/circuit-breaker/Kafka tests.

See `backend-mini-project/` for the consolidated architecture, run order, endpoint map,
and submission checklist; `docker-compose.yml` starts Eureka, the three services, the
gateway, and Kafka (optional) with correct build paths.

## 4. Backend Mini-Project Runbook
1. Use the default H2 datasources, or configure MySQL profiles and import
   `Database-Scripts/06-microservices-schemas.sql` (the optional Docker Compose uses
   the built-in H2 datasources).
2. Start Eureka: `cd eureka-server && mvn spring-boot:run` (8761).
3. Register/start student, course, and marks services (8081-8083).
4. Start the API Gateway: `cd api-gateway && mvn spring-boot:run` (8080).
5. Start the resilience demo (8085) and Kafka demo (8086) if using Kafka/circuit-breaker demos.
6. Exercise the gateway:
   - `GET http://localhost:8080/api/students`
   - `GET http://localhost:8080/api/courses`
   - `GET http://localhost:8080/api/marks`
7. Publish a Kafka event with the Kafka demo and verify the consumer store/log.
8. Run `mvn test` for every module; record results in the final completion report.

## 5. Submission Checklist
- [x] Three independent services with CRUD APIs.
- [x] Eureka server and Feign/LoadBalancer client demo.
- [x] API Gateway routes for all three services.
- [x] Resilience4J circuit breaker and fallback.
- [x] Kafka producer/consumer with an integration test.
- [x] Database scripts and Postman collections.
- [x] Tests for each service plus gateway, resilience, and Kafka.
- [ ] Docker Compose deployment (optional, requires Docker daemon).
- [ ] Live demonstration screenshots (requires running the stack locally).

## 6. Status Note
All code in Exercises 08-12 builds and passes its tests. The mini-project runbook is
verified at the unit/integration-test level. A full live demonstration with MySQL, a
Kafka broker, and Eureka is pending manual verification if those services are not
running in the environment (Docker daemon was not available during this session).
