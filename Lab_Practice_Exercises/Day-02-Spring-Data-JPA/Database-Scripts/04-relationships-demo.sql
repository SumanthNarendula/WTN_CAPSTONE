-- =============================================================================
-- WTN Full-Stack Practice - 04: Relationships Demo (1:1, 1:N, M:N)
-- Target DBMS : MySQL 8.0+
-- =============================================================================

USE studentdb;

-- -----------------------------------------------------------------------------
-- 1. ONE-TO-ONE (1:1): Student <---> Address
--    Enforced by UNIQUE constraint on addresses.student_id
-- -----------------------------------------------------------------------------
SELECT
    s.id            AS student_id,
    s.student_name,
    s.email,
    a.street,
    a.city,
    a.state,
    a.postal_code
FROM students s
INNER JOIN addresses a ON a.student_id = s.id
ORDER BY s.id;

-- -----------------------------------------------------------------------------
-- 2. ONE-TO-MANY (1:N): Department ---> Students
--    Detail listing using LEFT JOIN so departments with 0 students still show
-- -----------------------------------------------------------------------------
SELECT
    d.dept_code,
    d.department_name,
    d.head_of_dept,
    s.id            AS student_id,
    s.student_name,
    s.marks
FROM departments d
LEFT JOIN students s ON s.department_id = d.id
ORDER BY d.dept_code, s.marks DESC;

-- 1:N summary count per department
SELECT
    d.dept_code,
    d.department_name,
    COUNT(s.id)             AS student_count,
    ROUND(AVG(s.marks), 2)  AS avg_marks
FROM departments d
LEFT JOIN students s ON s.department_id = d.id
GROUP BY d.id, d.dept_code, d.department_name
ORDER BY student_count DESC, avg_marks DESC;

-- -----------------------------------------------------------------------------
-- 3. MANY-TO-MANY (M:N): Students <---> Courses via student_courses
-- -----------------------------------------------------------------------------
SELECT
    s.id            AS student_id,
    s.student_name,
    c.course_code,
    c.course_name,
    c.credits,
    sc.enrolled_on,
    sc.status
FROM student_courses sc
INNER JOIN students s ON s.id = sc.student_id
INNER JOIN courses  c ON c.id = sc.course_id
ORDER BY s.id, c.course_code;

-- M:N aggregation: Courses and their enrolled student roster
SELECT
    c.course_code,
    c.course_name,
    COUNT(sc.student_id) AS enrolled_students,
    GROUP_CONCAT(s.student_name ORDER BY s.student_name SEPARATOR ', ') AS roster
FROM courses c
LEFT JOIN student_courses sc ON sc.course_id = c.id
LEFT JOIN students s ON s.id = sc.student_id
GROUP BY c.id, c.course_code, c.course_name
ORDER BY enrolled_students DESC, c.course_code;

-- -----------------------------------------------------------------------------
-- 4. Combined 4-table transcript join (Student + Department + Course + Marks)
-- -----------------------------------------------------------------------------
SELECT
    s.student_name,
    d.dept_code,
    c.course_code,
    c.course_name,
    m.exam_type,
    m.marks_obtained,
    CASE
        WHEN m.marks_obtained >= 90 THEN 'A+'
        WHEN m.marks_obtained >= 80 THEN 'A'
        WHEN m.marks_obtained >= 70 THEN 'B'
        WHEN m.marks_obtained >= 60 THEN 'C'
        WHEN m.marks_obtained >= 40 THEN 'D'
        ELSE 'F'
    END AS grade
FROM marks m
INNER JOIN students    s ON s.id = m.student_id
LEFT JOIN  departments d ON d.id = s.department_id
INNER JOIN courses     c ON c.id = m.course_id
ORDER BY s.student_name, c.course_code;
