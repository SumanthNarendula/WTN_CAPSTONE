# Exercise 10: Spring Cloud API Gateway

## Objective
Create an API Gateway on port 8080 that routes:
- `/api/students/**` to the Student Service
- `/api/courses/**` to the Course Service
- `/api/marks/**` to the Marks Service

using service-discovery-based (`lb://`) routing.

## Configuration
`src/main/resources/application.yml` defines three routes and adds the
`X-Gateway: WTN` response header. The gateway also has a Eureka client so `lb://`
service IDs resolve through discovery.

## Run
```powershell
cd api-gateway
mvn spring-boot:run
```
With Eureka and the three services running:
```powershell
curl http://localhost:8080/api/students
curl http://localhost:8080/api/courses
curl http://localhost:8080/api/marks
```

## Verified Test
`ApiGatewayTest` asserts that the three route IDs exist in the `RouteLocator` (PASSED).

## Comparison
Direct service access uses the individual ports (8081-8083). Gateway access uses a single
entry point (8080) with centralized routing, headers, and (when extended) auth/rate limiting.
