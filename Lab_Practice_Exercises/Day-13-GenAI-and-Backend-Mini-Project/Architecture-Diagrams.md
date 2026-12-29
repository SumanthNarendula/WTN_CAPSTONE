# Architecture Diagrams – Wipro TalentNext Full Stack Assignment

## 1. Monolithic Architecture (Backend Exercise 07)

All four domain modules (`Student`, `Course`, `Marks`, `Department`) run inside a single Spring Boot JAR and share one database (`studentdb`).

```mermaid
flowchart TB
    Client["Client Apps<br/>(React :5173 / Angular :4200 / Postman)"] --> App

    subgraph App["Monolithic Spring Boot Application (:8080)"]
        direction LR
        S["Student Module<br/>/api/students"]
        C["Course Module<br/>/api/courses"]
        M["Marks Module<br/>/api/marks"]
        D["Department Module<br/>/api/departments"]
    end

    S --> DB[("Shared MySQL DB<br/>studentdb")]
    C --> DB
    M --> DB
    D --> DB
```

---

## 2. Microservices, Eureka Discovery, API Gateway & Resilience4J (Backend Exercises 08–11)

Each domain service runs independently with its own database schema, registers with Eureka, is routed through Spring Cloud Gateway, and uses OpenFeign + LoadBalancer + Resilience4J Circuit Breaker for resilient inter-service calls.

```mermaid
flowchart TB
    Client["React / Angular / Postman"] --> GW["API Gateway (:8080)<br/>Spring Cloud Gateway"]
    GW -. "Service Lookup" .-> Eureka["Eureka Discovery Server (:8761)"]

    GW -- "/api/students/**" --> SS["Student Service (:8081)"]
    GW -- "/api/courses/**" --> CS["Course Service (:8082)"]
    GW -- "/api/marks/**" --> MS["Marks Service (:8083)"]

    SS -. "Register / Heartbeat" .-> Eureka
    CS -. "Register / Heartbeat" .-> Eureka
    MS -. "Register / Heartbeat" .-> Eureka

    MS -- "OpenFeign + LoadBalancer<br/>+ Resilience4J Circuit Breaker" --> CS
    MS -- "OpenFeign + LoadBalancer" --> SS

    SS --> SDB[("student_service_db")]
    CS --> CDB[("course_service_db")]
    MS --> MDB[("marks_service_db")]
```

---

## 3. Resilience4J Circuit Breaker State Machine (Backend Exercise 11)

```mermaid
stateDiagram-v2
    [*] --> CLOSED
    CLOSED --> OPEN: Failure rate >= threshold (e.g. 50%)
    OPEN --> HALF_OPEN: Wait duration expires (e.g. 10s)
    HALF_OPEN --> CLOSED: Trial calls succeed
    HALF_OPEN --> OPEN: Trial calls fail
```

---

## 4. Apache Kafka Event-Driven Flow (Backend Exercise 12)

When a student registers in Student Service, an event is published asynchronously to the Kafka topic `student-events`. Marks Service consumes it and automatically initializes default marks tracking.

```mermaid
sequenceDiagram
    participant Client as Client (Postman / UI)
    participant SS as Student Service (:8081)
    participant K as Kafka Broker (:9092)<br/>Topic: student-events
    participant MS as Marks Service (:8083)
    participant MDB as marks_service_db

    Client->>SS: POST /api/students (new student JSON)
    SS->>SS: Persist student record
    SS->>K: Publish StudentRegisteredEvent (JSON)
    SS-->>Client: 201 Created (Student)
    K-->>MS: Deliver StudentRegisteredEvent to @KafkaListener
    MS->>MS: Parse event & create default marks entry
    MS->>MDB: Save initialized Marks record
    Client->>MS: GET /api/marks / GET /api/events
    MS-->>Client: 200 OK (auto-created record visible)
```

---

## 5. Full Stack Integration Architecture (React & Angular + Spring Boot + MySQL)

```mermaid
flowchart LR
    React["React + Vite App (:5173)<br/>Axios / Fetch"] --> API["Spring Boot REST API (:8080)<br/>CORS Enabled"]
    Angular["Angular App (:4200)<br/>HttpClient + Material"] --> API
    API --> JPA["Spring Data JPA / Hibernate"]
    JPA --> DB[("MySQL: studentdb<br/>(or H2 in-memory profile)")]
```
