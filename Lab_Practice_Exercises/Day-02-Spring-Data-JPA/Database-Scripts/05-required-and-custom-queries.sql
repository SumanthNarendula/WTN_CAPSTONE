-- =============================================================================
-- WTN Full-Stack Practice - 05: Required & Custom Queries
-- Target DBMS : MySQL 8.0+
-- Description : CRUD, filtering, LIKE search, marks threshold, pagination,
--               sorting, aggregations, subqueries, and CTE/window ranking.
-- =============================================================================

USE studentdb;

-- -----------------------------------------------------------------------------
-- 1. CRUD Operations (wrapped safely with sample temporary record)
-- -----------------------------------------------------------------------------
-- CREATE
INSERT INTO students (student_name, department, department_id, email, marks)
VALUES ('Siddharth Rao', 'Computer Science', 1, 'siddharth.rao@wtn.edu', 84.00);

SET @new_student_id = LAST_INSERT_ID();

-- READ
SELECT id, student_name, department, email, marks
FROM students
WHERE id = @new_student_id;

-- UPDATE
UPDATE students
SET marks = 87.50
WHERE id = @new_student_id;

-- Verify UPDATE
SELECT id, student_name, marks, updated_at
FROM students
WHERE id = @new_student_id;

-- DELETE (clean up temporary test row)
DELETE FROM students
WHERE id = @new_student_id;

-- -----------------------------------------------------------------------------
-- 2. API-Aligned Filter & Search Queries
-- -----------------------------------------------------------------------------
-- GET /api/students/department/{dept}
SELECT id, student_name, department, email, marks
FROM students
WHERE department = 'Computer Science'
ORDER BY marks DESC;

-- GET /api/students/search?name=ya
SELECT id, student_name, department, email, marks
FROM students
WHERE LOWER(student_name) LIKE LOWER('%ya%')
ORDER BY student_name ASC;

-- GET /api/students/marks/greater-than/{marks}
SELECT id, student_name, department, email, marks
FROM students
WHERE marks > 80
ORDER BY marks DESC;

-- -----------------------------------------------------------------------------
-- 3. Pagination & Sorting
--    GET /api/students/paged?page=0&size=5&sortBy=marks&direction=desc
-- -----------------------------------------------------------------------------
-- Page 0 (first 5 rows)
SELECT id, student_name, department, email, marks
FROM students
ORDER BY marks DESC, student_name ASC
LIMIT 5 OFFSET 0;

-- Page 1 (next 5 rows)
SELECT id, student_name, department, email, marks
FROM students
ORDER BY marks DESC, student_name ASC
LIMIT 5 OFFSET 5;

-- Sorted alphabetically by student_name
SELECT id, student_name, department, marks
FROM students
ORDER BY student_name ASC;

-- -----------------------------------------------------------------------------
-- 4. Aggregations (COUNT, AVG, MIN, MAX, GROUP BY, HAVING)
-- -----------------------------------------------------------------------------
SELECT
    COUNT(*)                AS total_students,
    ROUND(AVG(marks), 2)    AS average_marks,
    MIN(marks)              AS lowest_marks,
    MAX(marks)              AS highest_marks,
    SUM(CASE WHEN marks >= 40 THEN 1 ELSE 0 END) AS passed_count,
    SUM(CASE WHEN marks < 40  THEN 1 ELSE 0 END) AS failed_count
FROM students;

-- Department statistics filtered with HAVING
SELECT
    department,
    COUNT(*)                AS student_count,
    ROUND(AVG(marks), 2)    AS avg_marks,
    MIN(marks)              AS min_marks,
    MAX(marks)              AS max_marks
FROM students
GROUP BY department
HAVING COUNT(*) >= 2 AND AVG(marks) >= 70
ORDER BY avg_marks DESC;

-- -----------------------------------------------------------------------------
-- 5. Subqueries
-- -----------------------------------------------------------------------------
-- Students scoring above overall class average
SELECT id, student_name, department, marks
FROM students
WHERE marks > (SELECT AVG(marks) FROM students)
ORDER BY marks DESC;

-- Students who have NOT yet enrolled in any course
SELECT s.id, s.student_name, s.department
FROM students s
WHERE NOT EXISTS (
    SELECT 1
    FROM student_courses sc
    WHERE sc.student_id = s.id
);

-- -----------------------------------------------------------------------------
-- 6. CTE & Window Functions (Ranking per department and overall)
-- -----------------------------------------------------------------------------
WITH ranked_students AS (
    SELECT
        id,
        student_name,
        department,
        marks,
        DENSE_RANK() OVER (ORDER BY marks DESC) AS overall_rank,
        ROW_NUMBER() OVER (PARTITION BY department ORDER BY marks DESC) AS dept_rank,
        ROUND(marks - AVG(marks) OVER (PARTITION BY department), 2) AS diff_from_dept_avg
    FROM students
)
SELECT
    overall_rank,
    dept_rank,
    student_name,
    department,
    marks,
    diff_from_dept_avg
FROM ranked_students
ORDER BY overall_rank, student_name;
