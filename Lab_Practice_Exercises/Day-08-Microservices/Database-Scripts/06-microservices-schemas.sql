-- =============================================================================
-- WTN Full-Stack Practice - 06: Microservices Schemas & Seed Data
-- Target DBMS : MySQL 8.0+
-- Description : Implements the database-per-service pattern:
--               1. student_service_db (port 8081)
--               2. course_service_db  (port 8082)
--               3. marks_service_db   (port 8083)
-- Note        : Cross-service references store IDs (no cross-DB FKs) so each
--               microservice owns and evolves its schema independently.
-- =============================================================================

-- =============================================================================
-- 1. STUDENT SERVICE DATABASE (student_service_db)
-- =============================================================================
USE student_service_db;

DROP TABLE IF EXISTS students;

CREATE TABLE students (
    id              BIGINT          NOT NULL AUTO_INCREMENT,
    student_name    VARCHAR(100)    NOT NULL,
    department      VARCHAR(100)    NOT NULL,
    email           VARCHAR(150)    NOT NULL,
    marks           DECIMAL(5, 2)   NOT NULL DEFAULT 0.00,
    created_at      TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    CONSTRAINT uq_svc_students_email UNIQUE (email),
    CONSTRAINT chk_svc_students_marks CHECK (marks >= 0 AND marks <= 100),
    INDEX idx_svc_students_dept (department),
    INDEX idx_svc_students_name (student_name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO students (id, student_name, department, email, marks) VALUES
    (1, 'Aarav Sharma',  'Computer Science',       'aarav.sharma@wtn.edu',  92.00),
    (2, 'Diya Patel',    'Information Technology', 'diya.patel@wtn.edu',    85.50),
    (3, 'Rohan Verma',   'Computer Science',       'rohan.verma@wtn.edu',   74.00),
    (4, 'Ananya Iyer',   'Electronics',            'ananya.iyer@wtn.edu',   89.00),
    (5, 'Kabir Reddy',   'Mechanical',             'kabir.reddy@wtn.edu',   36.00);

-- =============================================================================
-- 2. COURSE SERVICE DATABASE (course_service_db)
-- =============================================================================
USE course_service_db;

DROP TABLE IF EXISTS courses;

CREATE TABLE courses (
    id              BIGINT          NOT NULL AUTO_INCREMENT,
    course_code     VARCHAR(20)     NOT NULL,
    course_name     VARCHAR(120)    NOT NULL,
    department      VARCHAR(100)    NOT NULL,
    credits         INT             NOT NULL DEFAULT 3,
    instructor      VARCHAR(100)    NULL,
    created_at      TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    CONSTRAINT uq_svc_courses_code UNIQUE (course_code),
    CONSTRAINT chk_svc_courses_credits CHECK (credits BETWEEN 1 AND 6),
    INDEX idx_svc_courses_dept (department)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO courses (id, course_code, course_name, department, credits, instructor) VALUES
    (1, 'CS401', 'Full-Stack Web Engineering',  'Computer Science',       4, 'Prof. Arvind Kumar'),
    (2, 'CS402', 'Microservices Architecture',  'Computer Science',       4, 'Dr. Kavita Rao'),
    (3, 'IT305', 'Database Management Systems', 'Information Technology', 3, 'Dr. Rajesh Kulkarni'),
    (4, 'EC310', 'Embedded Systems & IoT',      'Electronics',            3, 'Dr. Suresh Menon');

-- =============================================================================
-- 3. MARKS SERVICE DATABASE (marks_service_db)
-- =============================================================================
USE marks_service_db;

DROP TABLE IF EXISTS marks;

CREATE TABLE marks (
    id              BIGINT          NOT NULL AUTO_INCREMENT,
    student_id      BIGINT          NOT NULL,
    course_id       BIGINT          NOT NULL,
    marks_obtained  DECIMAL(5, 2)   NOT NULL,
    max_marks       DECIMAL(5, 2)   NOT NULL DEFAULT 100.00,
    exam_type       VARCHAR(30)     NOT NULL DEFAULT 'FINAL',
    remarks         VARCHAR(255)    NULL,
    recorded_at     TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    CONSTRAINT uq_svc_marks_entry UNIQUE (student_id, course_id, exam_type),
    CONSTRAINT chk_svc_marks_range CHECK (marks_obtained >= 0 AND marks_obtained <= 100),
    CONSTRAINT chk_svc_marks_exam CHECK (exam_type IN ('QUIZ', 'MIDTERM', 'FINAL', 'LAB')),
    INDEX idx_svc_marks_student (student_id),
    INDEX idx_svc_marks_course (course_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO marks (id, student_id, course_id, marks_obtained, max_marks, exam_type, remarks) VALUES
    (1, 1, 1, 94.00, 100.00, 'FINAL',   'Excellent project'),
    (2, 1, 2, 90.00, 100.00, 'FINAL',   'Strong distributed design'),
    (3, 2, 3, 85.50, 100.00, 'FINAL',   'Solid SQL skills'),
    (4, 3, 1, 74.00, 100.00, 'FINAL',   'Good REST implementation'),
    (5, 4, 4, 89.00, 100.00, 'FINAL',   'Great IoT demo'),
    (6, 5, 1, 36.00, 100.00, 'MIDTERM', 'Needs improvement');

-- Quick sanity check across all three service schemas
SELECT 'student_service_db.students' AS service_table, COUNT(*) AS rows_seeded FROM student_service_db.students
UNION ALL SELECT 'course_service_db.courses', COUNT(*) FROM course_service_db.courses
UNION ALL SELECT 'marks_service_db.marks', COUNT(*) FROM marks_service_db.marks;
