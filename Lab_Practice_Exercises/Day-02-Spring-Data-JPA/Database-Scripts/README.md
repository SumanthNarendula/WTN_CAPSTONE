# WTN Database Scripts (MySQL 8.0+)

Complete SQL scripts supporting both the monolithic **Backend (01–07)** applications (`studentdb`) and the **Microservices** architecture (`student_service_db`, `course_service_db`, `marks_service_db`).

## Prerequisites
- MySQL Server **8.0+** (or compatible MariaDB 10.6+ for most features; `CHECK` constraints require MySQL 8.0.16+)
- MySQL Workbench, DBeaver, or `mysql` CLI client
- Configure your local database credentials via environment variables (`DB_USERNAME`, `DB_PASSWORD`) — never commit real passwords.

## Files & Execution Order

| Order | File | Purpose |
| --- | --- | --- |
| 1 | `01-create-databases.sql` | Creates `studentdb`, `student_service_db`, `course_service_db`, `marks_service_db` with `utf8mb4` |
| 2 | `02-create-tables.sql` | Creates `departments`, `students`, `addresses`, `courses`, `student_courses`, and `marks` with PKs, FKs, `UNIQUE`, `CHECK`, indexes, timestamps |
| 3 | `03-insert-sample-data.sql` | Seeds 5 departments, 10 students, 10 addresses, 6 courses, 19 enrollments, and 12 marks entries |
| 4 | `04-relationships-demo.sql` | Demonstrates 1:1 (`students`–`addresses`), 1:N (`departments`–`students`), M:N (`students`–`courses`), and 4-table transcript joins |
| 5 | `05-required-and-custom-queries.sql` | CRUD, department filter, `LIKE` search, marks > threshold, `LIMIT`/`OFFSET` pagination, sorting, aggregations, subqueries, and CTE window ranking |
| 6 | `06-microservices-schemas.sql` | Separate schemas and seed data for `student_service_db`, `course_service_db`, and `marks_service_db` |

## Execution Instructions

### Option A: MySQL CLI
```bash
# Replace <DB_USER> with your MySQL username (prompts securely for password)
mysql -u <DB_USER> -p < 01-create-databases.sql
mysql -u <DB_USER> -p < 02-create-tables.sql
mysql -u <DB_USER> -p < 03-insert-sample-data.sql
mysql -u <DB_USER> -p < 04-relationships-demo.sql
mysql -u <DB_USER> -p < 05-required-and-custom-queries.sql
mysql -u <DB_USER> -p < 06-microservices-schemas.sql
```

### Option B: MySQL Workbench
1. Connect to your local MySQL 8 instance (`localhost:3306`).
2. Open each `.sql` file in numerical order (`01` through `06`).
3. Execute each script using the lightning-bolt icon (`Ctrl+Shift+Enter`).

## Expected Verification Outputs
- **After `01-create-databases.sql`:** Four databases appear: `studentdb`, `student_service_db`, `course_service_db`, `marks_service_db`.
- **After `03-insert-sample-data.sql`:** Row counts return `departments=5`, `students=10`, `addresses=10`, `courses=6`, `student_courses=19`, `marks=12`.
- **After `04-relationships-demo.sql`:** Returns 10 1:1 student-address rows, department counts (`CSE=4`, `IT=2`, `ECE=2`, `MECH=1`, `CIVIL=1`), 19 M:N enrollments, and 12 graded transcript rows.
- **After `05-required-and-custom-queries.sql`:** Temporary `Siddharth Rao` row is created, updated to `87.50`, and deleted cleanly; aggregations show `total_students=10`, `passed_count=9`, `failed_count=1`, `min_marks=36.00`, `max_marks=96.50`.
- **After `06-microservices-schemas.sql`:** Returns `student_service_db.students=5`, `course_service_db.courses=4`, `marks_service_db.marks=6`.

## Troubleshooting
- **`CHECK` constraint ignored or syntax error:** Upgrade to MySQL 8.0.16+ (older 5.7 parses but ignores `CHECK`).
- **Duplicate key error when re-running `03-insert-sample-data.sql`:** Re-run `02-create-tables.sql` first to cleanly drop and recreate tables.
- **`DEFAULT (CURRENT_DATE)` error:** Supported on MySQL 8.0.13+; replace with `NULL` or pass the date explicitly on older versions.
- **Access denied for user:** Verify `DB_USERNAME`/`DB_PASSWORD` and ensure the user has `ALL PRIVILEGES` on `studentdb.*`, `student_service_db.*`, `course_service_db.*`, and `marks_service_db.*`.

## Local Execution Note
No MySQL server was verified inside this sandbox session, so these scripts were authored and statically reviewed for MySQL 8.0+ compatibility. Execute them locally in your MySQL environment to capture screenshots of the query results.
