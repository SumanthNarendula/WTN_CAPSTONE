# Backend Documentation – Java & Spring Boot (Exercises 01–13)

## Overview
The backend track progressively evolves a **Student Management System** from a simple layered Spring Boot REST API into a cloud-native, event-driven microservices platform.

## Module Index

| # | Module | Port(s) | Key Stack |
|---|--------|---------|-----------|
| 01 | `01-Spring-Boot-REST-API` | 8080 | Spring Web, In-Memory Repo, MockMvc |
| 02 | `02-Spring-Data-JPA` | 8080 | Spring Data JPA, MySQL (`studentdb`), H2 profile |
| 03 | `03-Advanced-JPA` | 8080 | Pagination, Sorting, 1:1 / 1:N / M:N, JPQL |
| 04 | `04-Exception-Handling-Validation` | 8080 | `@ControllerAdvice`, Custom Exceptions, `@Valid` |
| 05 | `05-JUnit-Mockito-Testing` | — | JUnit 5, Mockito (`@Mock`, `@InjectMocks`), `@WebMvcTest` |
| 06 | `06-Swagger-OpenAPI` | 8080 | Springdoc OpenAPI 2.8.5, Swagger UI |
| 07 | `07-Monolithic-Architecture` | 8080 | Student, Course, Marks, Department modules |
| 08 | `08-Microservices` | 8081, 8082, 8083 | 3 independent services + DB-per-service |
| 09 | `09-Eureka-Service-Discovery` | 8761 + services | Eureka Server/Client, OpenFeign, LoadBalancer |
| 10 | `10-API-Gateway` | 8080 | Spring Cloud Gateway, discovery routing, GlobalFilter |
| 11 | `11-Resilience4J` | 8084 / service | Circuit Breaker, Retry, Fallback, Actuator |
| 12 | `12-Kafka-Integration` | 8081, 8083, 9092 | Kafka KRaft, topic `student-events`, Producer/Consumer |
| 13 | `13-GenAI-Exercises` | — | Test gen, debugging, SQL gen, code review |

## Shared Student JSON Schema
```json
{
  "id": 1,
  "studentName": "Aarav Sharma",
  "department": "CSE",
  "email": "aarav.sharma@wtn.edu",
  "marks": 88.5
}
```

## Security Best Practices
- Database passwords are **never hardcoded** — set `DB_URL`, `DB_USERNAME`, and `DB_PASSWORD` via environment variables or local `.env` files (ignored by `.gitignore`).
- For quick local verification without MySQL, Exercises 02 & 03 provide `-Dspring-boot.run.profiles=h2`.

## Running Tests (Windows PowerShell)
```powershell
$env:JAVA_HOME="C:\Program Files\Java\jdk-21"
cd D:\WTN-FullStack-Practice\Day-01-Spring-Boot-REST-API
mvn.cmd test
```
