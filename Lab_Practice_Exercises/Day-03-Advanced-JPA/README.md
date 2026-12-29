# Exercise 03: Advanced JPA – Pagination, Sorting, Relationships & JPQL

## 1. Exercise Title
Advanced Spring Data JPA: Pagination, Sorting, Entity Relationships, and JPQL Queries

## 2. Objective
Implement pagination, sorting by name and marks, department filtering, One-to-One, One-to-Many, and Many-to-Many JPA relationships, plus custom JPQL queries.

## 3. Concepts Covered
- `Pageable`, `PageRequest`, `Sort`, `Page<T>`
- `@OneToOne` (`Student` ↔ `Address` with `CascadeType.ALL`)
- `@OneToMany` / `@ManyToOne` (`Department` ↔ `Students`)
- `@ManyToMany` with `@JoinTable(name = "student_courses")` (`Students` ↔ `Courses`)
- JPQL (`@Query`, `@Param`, `JOIN`, `BETWEEN`, `GROUP BY`, `AVG`, case-insensitive `LIKE`)

## 4. Complete Source Code Overview
- Entities: `Student.java`, `Address.java`, `Department.java`, `Course.java`
- Repositories: `StudentRepository.java`, `DepartmentRepository.java`, `CourseRepository.java`
- Service & Controller: `StudentQueryService.java`, `StudentQueryController.java`
- Seed & Test: `DataSeeder.java`, `AdvancedJpaRelationshipsTest.java`

## 5. Setup Instructions
Uses MySQL (`studentdb`) by default via env vars `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, or H2 profile (`-Dspring-boot.run.profiles=h2`).

## 6. Execution Instructions
```powershell
cd D:\WTN-FullStack-Practice\Day-03-Advanced-JPA
mvn test
mvn spring-boot:run "-Dspring-boot.run.profiles=h2"
```

## 7. Expected Output
- `GET /api/students/paged?page=0&size=2&sortBy=marks&direction=desc` → paginated JSON sorted by marks descending
- `GET /api/students/paged?department=CSE&sortBy=studentName` → filtered CSE students sorted by name
- `GET /api/students/course/CS101` → students enrolled in CS101
- `GET /api/students/marks-range?min=80&max=95` → students within range
- `GET /api/students/stats/department-averages` → `{"CSE": 92.25, "ECE": 80.5, "IT": 74.5}`

## 8. Actual Verification Results
Verified via `mvn -o test` against H2 in-memory database (recorded in final verification summary).

## 9. Screenshot Instructions
1. `screenshots/03-adv-jpa-paged.png` — Postman paginated & sorted response.
2. `screenshots/03-adv-jpa-tables.png` — Database ER/table view showing `students`, `addresses`, `departments`, `courses`, `student_courses`.
