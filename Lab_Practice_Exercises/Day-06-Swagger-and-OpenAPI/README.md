# Exercise 06: Swagger & OpenAPI 3 Documentation

## 1. Exercise Title
API Documentation with Springdoc OpenAPI 3 & Swagger UI

## 2. Objective
Configure Springdoc OpenAPI to automatically generate interactive Swagger UI documentation with operation descriptions, parameters, response codes, and request/response schemas.

## 3. Concepts Covered
- `springdoc-openapi-starter-webmvc-ui` (v2.8.5)
- Custom `OpenAPI` bean (`Info`, `Contact`, `License`, `Server`)
- `@Tag`, `@Operation`, `@Parameter`, `@ApiResponse`, `@ApiResponses`, `@Schema`
- Accessing `/v3/api-docs` and `/swagger-ui.html`

## 4. Complete Source Code Overview
- `pom.xml`
- `src/main/java/com/wtn/openapi/SwaggerOpenApiApplication.java`
- `src/main/java/com/wtn/openapi/config/OpenApiConfig.java`
- `src/main/java/com/wtn/openapi/model/Student.java`
- `src/main/java/com/wtn/openapi/controller/StudentController.java`
- `src/test/java/com/wtn/openapi/OpenApiDocsTest.java`

## 5. Setup Instructions
JDK 21+ and Maven 3.9+.

## 6. Execution Instructions
```powershell
cd D:\WTN-FullStack-Practice\Day-06-Swagger-and-OpenAPI
mvn test
mvn spring-boot:run
```
Then open: `http://localhost:8080/swagger-ui.html`

## 7. Expected Output
- `GET /v3/api-docs` returns valid OpenAPI 3.0 JSON spec containing all `/api/students` endpoints
- Swagger UI lists all 5 CRUD operations with example payloads and Try-it-out execution

## 8. Actual Verification Results
Verified via `mvn -o test` (`OpenApiDocsTest` confirms `/v3/api-docs` schema output).

## 9. Screenshot Instructions
1. `screenshots/06-swagger-ui.png` — Swagger UI displaying all Student Management endpoints.
2. `screenshots/06-swagger-try-it-out.png` — Executing `GET /api/students` inside Swagger UI.
