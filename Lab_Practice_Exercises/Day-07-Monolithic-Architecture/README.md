# Exercise 07: Monolithic Architecture – Student Management System

## 1. Exercise Title
Monolithic Student Management Application (Student, Course, Marks & Department Modules)

## 2. Objective
Build a single unified Spring Boot monolithic application combining four domain modules (Student, Course, Marks, Department) sharing a single runtime and database, with architecture diagram and comparison against microservices.

## 3. Concepts Covered
- Single-deployable monolithic architecture
- Package-by-feature modularization (`student`, `course`, `marks`, `department`)
- Shared database transactions and JVM runtime
- Architectural trade-offs: Monolith vs Microservices

## 4. Architecture Diagram
```mermaid
flowchart TB
    Client["Client (React / Angular / Postman)"] --> App["Single Spring Boot Monolith (:8080)"]
    subgraph App["Monolithic Application (Single JAR)"]
        SM["Student Module<br/>/api/students"]
        CM["Course Module<br/>/api/courses"]
        MM["Marks Module<br/>/api/marks"]
        DM["Department Module<br/>/api/departments"]
    end
    SM --> DB[("Single Shared Database<br/>(studentdb)")]
    CM --> DB
    MM --> DB
    DM --> DB
```

## 5. Monolithic vs Microservices Comparison
| Aspect | Monolithic (Ex 07) | Microservices (Ex 08–12) |
|--------|--------------------|--------------------------|
| Deployment | Single JAR/WAR | Independent JAR per service (8081, 8082, 8083) |
| Database | One shared database | Database-per-service |
| Scaling | Scale entire app together | Scale hot services independently |
| Fault Isolation | One bug/OOM can crash entire app | Isolated failure + Resilience4J fallbacks |
| Communication | Fast in-memory method calls | REST / OpenFeign / API Gateway / Kafka events |
| Complexity | Low initial complexity | Higher operational & DevOps complexity |
| Best For | Small teams, MVPs, simple domains | Large teams, high scale, evolving domains |

## 6. Setup & Execution Instructions
```powershell
cd D:\WTN-FullStack-Practice\Day-07-Monolithic-Architecture
mvn test
mvn spring-boot:run
```

## 7. Expected Output
All four module endpoint groups (`/api/departments`, `/api/students`, `/api/courses`, `/api/marks`) respond from `http://localhost:8080`. Marks automatically compute letter grades (`92.0` → `A+`).

## 8. Actual Verification Results
Verified via `mvn -o test` (recorded in final verification summary).

## 9. Screenshot Instructions
1. `screenshots/07-monolith-modules.png` — Postman responses from all 4 endpoints on port 8080.
