# Database Setup Guide – MySQL & H2

## Databases Created
1. `studentdb` — Monolith & JPA exercises (02, 03, 04, 07)
2. `student_service_db` — Student microservice (08, 09, 12)
3. `course_service_db` — Course microservice (08, 09)
4. `marks_service_db` — Marks microservice (08, 09, 12)

## Option A: Local MySQL Installation
1. Install MySQL 8.x (or run via Docker — see `../Day-13-GenAI-and-Backend-Mini-Project/genai-exercises/backend-mini-project/docker-compose.yml`).
2. Execute SQL scripts in order:
   ```powershell
   mysql -u root -p < D:\WTN-FullStack-Practice\Day-02-Spring-Data-JPA\Database-Scripts\01-create-databases.sql
   mysql -u root -p studentdb < D:\WTN-FullStack-Practice\Day-02-Spring-Data-JPA\Database-Scripts\02-create-tables.sql
   mysql -u root -p studentdb < D:\WTN-FullStack-Practice\Day-02-Spring-Data-JPA\Database-Scripts\03-insert-sample-data.sql
   mysql -u root -p studentdb < D:\WTN-FullStack-Practice\Day-02-Spring-Data-JPA\Database-Scripts\04-relationships-demo.sql
   mysql -u root -p studentdb < D:\WTN-FullStack-Practice\Day-02-Spring-Data-JPA\Database-Scripts\05-required-and-custom-queries.sql
   mysql -u root -p < D:\WTN-FullStack-Practice\Day-08-Microservices\Database-Scripts\06-microservices-schemas.sql
   ```
3. Export credentials in PowerShell before running Spring Boot apps:
   ```powershell
   $env:DB_USERNAME="root"
   $env:DB_PASSWORD="your_local_password"
   ```

## Option B: Zero-Install H2 In-Memory Profile
All JPA unit tests run automatically on H2. For running apps without MySQL:
```powershell
mvn.cmd spring-boot:run "-Dspring-boot.run.profiles=h2"
```
H2 Console URL: `http://localhost:8080/h2-console` (JDBC URL printed in console).
