# Exercise 02: Spring Data JPA & MySQL

## 1. Exercise Title
Spring Data JPA with MySQL (`studentdb`) and Custom Derived Queries

## 2. Objective
Configure Spring Data JPA connected to MySQL database `studentdb` (with H2 profile for local testing), implement standard repository CRUD methods, and add custom query methods.

## 3. Concepts Covered
- `@Entity`, `@Table`, `@Id`, `@GeneratedValue(strategy = GenerationType.IDENTITY)`, `@Column`
- `JpaRepository<Student, Long>` (`save`, `findAll`, `findById`, `deleteById`)
- Derived query methods: `findByDepartment`, `findByStudentName`, `findByMarksGreaterThan`
- Environment-variable-based MySQL configuration (no hardcoded credentials)
- Spring profiles (`default` MySQL, `h2` in-memory) and `@DataJpaTest`

## 4. Complete Source Code Overview
- `pom.xml`, `.env.example`
- `src/main/resources/application.properties` (MySQL `studentdb`)
- `src/main/resources/application-h2.properties` (H2 profile)
- `src/main/java/com/wtn/jpa/entity/Student.java`
- `src/main/java/com/wtn/jpa/repository/StudentRepository.java`
- `src/main/java/com/wtn/jpa/service/StudentService.java`
- `src/main/java/com/wtn/jpa/controller/StudentController.java`
- `src/main/java/com/wtn/jpa/config/DataSeeder.java`
- `src/test/java/com/wtn/jpa/StudentRepositoryTest.java`

## 5. Setup Instructions
Create the MySQL database using `Database-Scripts/01-create-databases.sql`, then set environment variables:
```powershell
$env:DB_USERNAME="root"
$env:DB_PASSWORD="your_password"
```
(Or run with the built-in H2 profile without installing MySQL.)

## 6. Execution Instructions
```powershell
cd D:\WTN-FullStack-Practice\Day-02-Spring-Data-JPA
mvn test
# With MySQL:
mvn spring-boot:run
# With H2 in-memory DB:
mvn spring-boot:run "-Dspring-boot.run.profiles=h2"
```

## 7. Expected Output
- `GET /api/students/department/CSE` → returns CSE students
- `GET /api/students/search?name=Aarav%20Sharma` → returns matching student
- `GET /api/students/marks/greater-than/85` → returns students with marks > 85
- MySQL `studentdb.students` table populated with 5 seeded rows

## 8. Actual Verification Results
`@DataJpaTest` repository tests run against H2 in-memory DB; live MySQL verification requires a local MySQL instance.

## 9. Screenshot Instructions
1. `screenshots/02-jpa-mysql-table.png` — MySQL Workbench / CLI `SELECT * FROM students;`.
2. `screenshots/02-jpa-custom-queries.png` — Postman responses for `/department/CSE` and `/marks/greater-than/85`.
