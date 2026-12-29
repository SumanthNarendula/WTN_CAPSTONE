# Postman API Testing Guide

## Collections Included (`Postman/`)
1. `Student-Service.postman_collection.json` — CRUD, validation (400), duplicate (409), not found (404), custom queries, pagination
2. `Course-Service.postman_collection.json` — Course CRUD + 404 scenario
3. `Marks-Service.postman_collection.json` — Marks CRUD + lookup by student ID
4. `API-Gateway.postman_collection.json` — Gateway routes (`/api/students/**`, `/api/courses/**`, `/api/marks/**`) + direct vs gateway comparison
5. `Microservices-Integration.postman_collection.json` — Full E2E flow across Eureka, Gateway, Services, Resilience4J, and Kafka
6. `WTN-Local.postman_environment.json` — Environment variables

## Import Steps
1. Open Postman → **Import** → select all `.json` files from `Postman/`.
2. Select environment **`WTN-Local`** from the top-right dropdown.
3. Verify environment variables match your running ports (`8080`, `8081`, `8082`, `8083`, `8761`).
4. Run individual requests or use **Collection Runner** to execute automated `pm.test(...)` assertions.
