-- =============================================================================
-- WTN Full-Stack Practice - 02: Create Tables (studentdb)
-- Target DBMS : MySQL 8.0+
-- Description : Creates normalized schema with PKs, FKs, UNIQUE, CHECK,
--               indexes, and audit timestamps.
-- Relationships:
--   - departments (1) ---> (N) students
--   - students    (1) ---> (1) addresses   (UNIQUE FK on addresses.student_id)
--   - students    (M) <--> (N) courses     (via student_courses join table)
--   - students    (1) ---> (N) marks
--   - courses     (1) ---> (N) marks
-- =============================================================================

USE studentdb;

-- Drop in reverse dependency order for clean re-runs
DROP TABLE IF EXISTS marks;
DROP TABLE IF EXISTS student_courses;
DROP TABLE IF EXISTS addresses;
DROP TABLE IF EXISTS students;
DROP TABLE IF EXISTS courses;
DROP TABLE IF EXISTS departments;

-- 1. Departments
CREATE TABLE departments (
    id              BIGINT          NOT NULL AUTO_INCREMENT,
    dept_code       VARCHAR(10)     NOT NULL,
    department_name VARCHAR(100)    NOT NULL,
    building        VARCHAR(80)     NULL,
    head_of_dept    VARCHAR(100)    NULL,
    created_at      TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    CONSTRAINT uq_departments_code UNIQUE (dept_code),
    CONSTRAINT uq_departments_name UNIQUE (department_name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Students (canonical API fields + optional FK to departments)
CREATE TABLE students (
    id              BIGINT          NOT NULL AUTO_INCREMENT,
    student_name    VARCHAR(100)    NOT NULL,
    department      VARCHAR(100)    NOT NULL,
    department_id   BIGINT          NULL,
    email           VARCHAR(150)    NOT NULL,
    marks           DECIMAL(5, 2)   NOT NULL DEFAULT 0.00,
    created_at      TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    CONSTRAINT uq_students_email UNIQUE (email),
    CONSTRAINT chk_students_marks CHECK (marks >= 0 AND marks <= 100),
    CONSTRAINT fk_students_department
        FOREIGN KEY (department_id) REFERENCES departments (id)
        ON UPDATE CASCADE
        ON DELETE SET NULL,
    INDEX idx_students_department (department),
    INDEX idx_students_name (student_name),
    INDEX idx_students_marks (marks DESC)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Addresses (1:1 with students via UNIQUE student_id)
CREATE TABLE addresses (
    id              BIGINT          NOT NULL AUTO_INCREMENT,
    student_id      BIGINT          NOT NULL,
    street          VARCHAR(150)    NOT NULL,
    city            VARCHAR(80)     NOT NULL,
    state           VARCHAR(80)     NOT NULL,
    postal_code     VARCHAR(20)     NOT NULL,
    country         VARCHAR(60)     NOT NULL DEFAULT 'India',
    created_at      TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    CONSTRAINT uq_addresses_student UNIQUE (student_id),
    CONSTRAINT fk_addresses_student
        FOREIGN KEY (student_id) REFERENCES students (id)
        ON UPDATE CASCADE
        ON DELETE CASCADE,
    INDEX idx_addresses_city (city)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Courses
CREATE TABLE courses (
    id              BIGINT          NOT NULL AUTO_INCREMENT,
    course_code     VARCHAR(20)     NOT NULL,
    course_name     VARCHAR(120)    NOT NULL,
    department      VARCHAR(100)    NOT NULL,
    department_id   BIGINT          NULL,
    credits         INT             NOT NULL DEFAULT 3,
    instructor      VARCHAR(100)    NULL,
    created_at      TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    CONSTRAINT uq_courses_code UNIQUE (course_code),
    CONSTRAINT chk_courses_credits CHECK (credits BETWEEN 1 AND 6),
    CONSTRAINT fk_courses_department
        FOREIGN KEY (department_id) REFERENCES departments (id)
        ON UPDATE CASCADE
        ON DELETE SET NULL,
    INDEX idx_courses_department (department)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. Student-Course Enrollments (M:N join table)
CREATE TABLE student_courses (
    student_id      BIGINT          NOT NULL,
    course_id       BIGINT          NOT NULL,
    enrolled_on     DATE            NOT NULL DEFAULT (CURRENT_DATE),
    status          VARCHAR(20)     NOT NULL DEFAULT 'ENROLLED',
    PRIMARY KEY (student_id, course_id),
    CONSTRAINT chk_enrollment_status CHECK (status IN ('ENROLLED', 'COMPLETED', 'DROPPED')),
    CONSTRAINT fk_sc_student
        FOREIGN KEY (student_id) REFERENCES students (id)
        ON UPDATE CASCADE
        ON DELETE CASCADE,
    CONSTRAINT fk_sc_course
        FOREIGN KEY (course_id) REFERENCES courses (id)
        ON UPDATE CASCADE
        ON DELETE CASCADE,
    INDEX idx_sc_course (course_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. Marks (detailed per-student, per-course exam records)
CREATE TABLE marks (
    id              BIGINT          NOT NULL AUTO_INCREMENT,
    student_id      BIGINT          NOT NULL,
    course_id       BIGINT          NOT NULL,
    exam_type       VARCHAR(30)     NOT NULL DEFAULT 'FINAL',
    marks_obtained  DECIMAL(5, 2)   NOT NULL,
    max_marks       DECIMAL(5, 2)   NOT NULL DEFAULT 100.00,
    remarks         VARCHAR(255)    NULL,
    recorded_at     TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    CONSTRAINT uq_marks_student_course_exam UNIQUE (student_id, course_id, exam_type),
    CONSTRAINT chk_marks_range CHECK (marks_obtained >= 0 AND marks_obtained <= 100),
    CONSTRAINT chk_marks_max CHECK (max_marks > 0 AND marks_obtained <= max_marks),
    CONSTRAINT chk_marks_exam_type CHECK (exam_type IN ('QUIZ', 'MIDTERM', 'FINAL', 'LAB')),
    CONSTRAINT fk_marks_student
        FOREIGN KEY (student_id) REFERENCES students (id)
        ON UPDATE CASCADE
        ON DELETE CASCADE,
    CONSTRAINT fk_marks_course
        FOREIGN KEY (course_id) REFERENCES courses (id)
        ON UPDATE CASCADE
        ON DELETE CASCADE,
    INDEX idx_marks_student (student_id),
    INDEX idx_marks_course (course_id),
    INDEX idx_marks_score (marks_obtained DESC)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SHOW TABLES;
