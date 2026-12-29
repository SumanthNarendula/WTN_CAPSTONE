# WTN Postman Collections & Environment

Ready-to-import **Postman Collection v2.1** files covering the monolithic backend, individual microservices, API Gateway routing, error handling, and end-to-end integration tests.

## Files Included

| File | Purpose | Requests |
| --- | --- | --- |
| `WTN-Local.postman_environment.json` | Local URLs & reusable variables (`baseUrl`, `studentServiceUrl`, `courseServiceUrl`, `marksServiceUrl`, `gatewayUrl`, `eurekaUrl`, `studentId`, `courseId`, `marksId`, `department`) | 10 vars |
| `Student-Service.postman_collection.json` | CRUD, department filter, name search, marks > threshold, pagination/sorting, plus 400 / 404 / 409 error tests | 13 |
| `Course-Service.postman_collection.json` | Full CRUD + 404 error scenario | 6 |
| `Marks-Service.postman_collection.json` | Full CRUD, lookup by `studentId`, + 400 validation error | 7 |
| `API-Gateway.postman_collection.json` | All routes through `{{gatewayUrl}}` + Direct vs Gateway comparison folder | 9 |
| `Microservices-Integration.postman_collection.json` | End-to-end flow: Eureka -> Create Student -> Verify Kafka/Marks -> Course -> Circuit Breaker Fallback -> Update -> Delete | 7 |

## Default Service Ports

| Component | Variable | Default URL |
| --- | --- | --- |
| Monolith / API Gateway | `baseUrl`, `gatewayUrl` | `http://localhost:8080` |
| Student Service | `studentServiceUrl` | `http://localhost:8081` |
| Course Service | `courseServiceUrl` | `http://localhost:8082` |
| Marks Service | `marksServiceUrl` | `http://localhost:8083` |
| Eureka Discovery Server | `eurekaUrl` | `http://localhost:8761` |

## How to Import in Postman
1. Open **Postman** -> click **Import**.
2. Drag and drop all `.json` files from `Postman/`.
3. In the top-right environment dropdown, select **WTN Local Environment**.
4. Ensure your Spring Boot backend or microservices stack is running.
5. Run individual requests or use **Collection Runner** (click collection `...` -> **Run collection**).

## Built-In Test Scripts & Saved Examples
- Every request includes:
  - Standard `Accept` / `Content-Type` headers
  - Realistic JSON bodies matching the canonical API contract (`id`, `studentName`, `department`, `email`, `marks`)
  - Automated `pm.test(...)` assertions (status codes, schema fields, pagination metadata, dynamic ID chaining)
  - Saved expected `response` examples for offline inspection and documentation

## Recommended Test Order
1. Start Eureka (`8761`), Student Service (`8081`), Course Service (`8082`), Marks Service (`8083`), and API Gateway (`8080`).
2. Run **Student Service** collection (creates & cleans up its test student via `{{studentId}}`).
3. Run **Course Service** and **Marks Service** collections.
4. Run **API Gateway** collection (compares direct port responses with gateway responses).
5. Run **Microservices Integration Flow** end-to-end.
   - *Tip:* For step 5 (Circuit Breaker Fallback), temporarily stop a downstream service before running that request to observe the fallback JSON.

## CLI Execution (Optional via Newman)
```bash
newman run Student-Service.postman_collection.json -e WTN-Local.postman_environment.json
newman run Microservices-Integration.postman_collection.json -e WTN-Local.postman_environment.json
```

## Validation Status
All 6 JSON files were programmatically validated using Node.js v22.12.0 for valid JSON syntax, Postman Collection v2.1 schema fields, `pm.test(...)` test scripts on every request, and saved expected `response` examples on every request. Live HTTP execution was not performed because backend services were not started in this environment.
