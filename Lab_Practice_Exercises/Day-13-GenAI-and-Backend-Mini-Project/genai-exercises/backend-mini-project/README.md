# Backend Mini-Project - Student Management Microservices

## Architecture
```
React/Angular Client
        |
        v
  API Gateway (8080)  -->  Eureka (8761)
        |                    |
        +--> Student Svc 8081
        +--> Course Svc  8082
        +--> Marks Svc   8083
                 |
                 +--> Kafka (student-events) --> Marks/Notification consumer
                 |
              MySQL / H2
```
Resilience4J is used in the demo service (8085) to call a downstream endpoint with a
circuit breaker and fallback. The Feign/LoadBalancer client demo (8084) shows
service-to-service calls through Eureka.

## Components and Ports
| Component | Port | Directory |
|-----------|------|-----------|
| Eureka Server | 8761 | `Day-09-Eureka-Service-Discovery/eureka-server` |
| Student Service | 8081 | `Day-08-Microservices/student-service` |
| Course Service | 8082 | `Day-08-Microservices/course-service` |
| Marks Service | 8083 | `Day-08-Microservices/marks-service` |
| Feign/LoadBalancer Client | 8084 | `Day-09-Eureka-Service-Discovery/feign-loadbalancer-client` |
| API Gateway | 8080 | `Day-10-API-Gateway/api-gateway` |
| Resilience4J Demo | 8085 | `Day-11-Resilience4J/resilience-demo` |
| Kafka Demo | 8086 | `Day-12-Kafka-Integration/kafka-demo` |

## Run Order
1. Database (MySQL) or H2 per service.
2. Eureka server.
3. Start the three services; register with Eureka.
4. Start the API Gateway.
5. Start Kafka (manual broker) and the Kafka demo if using events.
6. Start the resilience/Feign demos for additional demonstrations.

## Endpoint Map (through the gateway)
- `GET /api/students`, `GET /api/students/{id}`, `POST /api/students`,
  `PUT /api/students/{id}`, `DELETE /api/students/{id}`
- `GET /api/courses`, `GET /api/courses/{id}`, `POST /api/courses`,
  `PUT /api/courses/{id}`, `DELETE /api/courses/{id}`
- `GET /api/marks`, `GET /api/marks/{id}`, `GET /api/marks/student/{studentId}`,
  `GET /api/marks/course/{courseId}`, `POST /api/marks`, `PUT /api/marks/{id}`,
  `DELETE /api/marks/{id}`
- `GET /api/demo/students/{id}` (Feign client demo, 8084)
- `GET /api/demo/call` (Resilience4J demo, 8085)
- `POST /api/events/student` (Kafka demo, 8086)

## Submission Artifacts
- Source code: this repository.
- Postman: `Postman/Microservices-Integration.postman_collection.json`.
- Database scripts: `../Day-08-Microservices/Database-Scripts/06-microservices-schemas.sql`.
- Architecture: `Architecture-Diagrams.md`.
- Tests: `mvn test` in each module.
- GenAI outputs: `Day-13-GenAI-and-Backend-Mini-Project/genai-exercises/README.md`.

## Optional Docker Compose
See `docker-compose.yml` in this folder. The compose file wires Eureka, the three
services, the gateway, MySQL, and Kafka. It requires a running Docker daemon.
