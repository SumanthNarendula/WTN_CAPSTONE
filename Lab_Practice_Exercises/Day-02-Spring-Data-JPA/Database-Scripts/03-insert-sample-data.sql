-- =============================================================================
-- WTN Full-Stack Practice - 03: Insert Sample Data (studentdb)
-- Target DBMS : MySQL 8.0+
-- Description : Inserts 5 departments, 10 students, 10 addresses, 6 courses,
--               M:N enrollments, and detailed marks records.
-- =============================================================================

USE studentdb;

-- 1. Departments (5)
INSERT INTO departments (id, dept_code, department_name, building, head_of_dept) VALUES
    (1, 'CSE',   'Computer Science',        'Block A - Turing Hall',  'Dr. Kavita Rao'),
    (2, 'IT',    'Information Technology',  'Block B - Shannon Hall', 'Dr. Rajesh Kulkarni'),
    (3, 'ECE',   'Electronics',             'Block C - Tesla Hall',   'Dr. Suresh Menon'),
    (4, 'MECH',  'Mechanical',              'Block D - Watt Hall',    'Dr. Prakash Joshi'),
    (5, 'CIVIL', 'Civil Engineering',       'Block E - Bridge Hall',  'Dr. Nisha Desai');

-- 2. Students (10)
INSERT INTO students (id, student_name, department, department_id, email, marks) VALUES
    (1,  'Aarav Sharma',   'Computer Science',       1, 'aarav.sharma@wtn.edu',   92.00),
    (2,  'Diya Patel',     'Information Technology', 2, 'diya.patel@wtn.edu',     85.50),
    (3,  'Rohan Verma',    'Computer Science',       1, 'rohan.verma@wtn.edu',    74.00),
    (4,  'Ananya Iyer',    'Electronics',            3, 'ananya.iyer@wtn.edu',    89.00),
    (5,  'Kabir Reddy',    'Mechanical',             4, 'kabir.reddy@wtn.edu',    36.00),
    (6,  'Meera Nair',     'Computer Science',       1, 'meera.nair@wtn.edu',     96.50),
    (7,  'Vikram Singh',   'Information Technology', 2, 'vikram.singh@wtn.edu',   68.00),
    (8,  'Sneha Rao',      'Electronics',            3, 'sneha.rao@wtn.edu',      54.00),
    (9,  'Arjun Mehta',    'Civil Engineering',      5, 'arjun.mehta@wtn.edu',    79.50),
    (10, 'Priya Krishnan', 'Computer Science',       1, 'priya.krishnan@wtn.edu', 88.00);

-- 3. Addresses (10 - 1:1 with students)
INSERT INTO addresses (student_id, street, city, state, postal_code, country) VALUES
    (1,  '12 MG Road',             'Bengaluru', 'Karnataka',    '560001', 'India'),
    (2,  '44 CG Road',             'Ahmedabad', 'Gujarat',      '380009', 'India'),
    (3,  '7 Connaught Place',      'New Delhi', 'Delhi',        '110001', 'India'),
    (4,  '21 Anna Salai',          'Chennai',   'Tamil Nadu',   '600002', 'India'),
    (5,  '88 Banjara Hills',       'Hyderabad', 'Telangana',    '500034', 'India'),
    (6,  '15 Marine Drive',        'Kochi',     'Kerala',       '682031', 'India'),
    (7,  '30 MI Road',             'Jaipur',    'Rajasthan',    '302001', 'India'),
    (8,  '55 FC Road',             'Pune',      'Maharashtra',  '411004', 'India'),
    (9,  '19 Park Street',         'Kolkata',   'West Bengal',  '700016', 'India'),
    (10, '62 Indiranagar 100ft',   'Bengaluru', 'Karnataka',    '560038', 'India');

-- 4. Courses (6)
INSERT INTO courses (id, course_code, course_name, department, department_id, credits, instructor) VALUES
    (1, 'CS401', 'Full-Stack Web Engineering',    'Computer Science',       1, 4, 'Prof. Arvind Kumar'),
    (2, 'CS402', 'Microservices Architecture',    'Computer Science',       1, 4, 'Dr. Kavita Rao'),
    (3, 'IT305', 'Database Management Systems',   'Information Technology', 2, 3, 'Dr. Rajesh Kulkarni'),
    (4, 'EC310', 'Embedded Systems & IoT',        'Electronics',            3, 3, 'Dr. Suresh Menon'),
    (5, 'ME204', 'Thermodynamics',                'Mechanical',             4, 4, 'Dr. Prakash Joshi'),
    (6, 'CV208', 'Structural Analysis',           'Civil Engineering',      5, 3, 'Dr. Nisha Desai');

-- 5. Enrollments (M:N student_courses)
INSERT INTO student_courses (student_id, course_id, enrolled_on, status) VALUES
    (1, 1, '2026-08-01', 'ENROLLED'),
    (1, 2, '2026-08-01', 'ENROLLED'),
    (1, 3, '2026-08-02', 'COMPLETED'),
    (2, 1, '2026-08-01', 'ENROLLED'),
    (2, 3, '2026-08-01', 'ENROLLED'),
    (3, 1, '2026-08-02', 'ENROLLED'),
    (3, 2, '2026-08-02', 'ENROLLED'),
    (4, 3, '2026-08-03', 'ENROLLED'),
    (4, 4, '2026-08-03', 'ENROLLED'),
    (5, 5, '2026-08-03', 'ENROLLED'),
    (6, 1, '2026-08-01', 'COMPLETED'),
    (6, 2, '2026-08-01', 'ENROLLED'),
    (6, 3, '2026-08-01', 'COMPLETED'),
    (7, 3, '2026-08-04', 'ENROLLED'),
    (7, 1, '2026-08-04', 'ENROLLED'),
    (8, 4, '2026-08-04', 'ENROLLED'),
    (9, 6, '2026-08-05', 'ENROLLED'),
    (10, 1, '2026-08-05', 'ENROLLED'),
    (10, 2, '2026-08-05', 'ENROLLED');

-- 6. Marks records
INSERT INTO marks (student_id, course_id, exam_type, marks_obtained, max_marks, remarks) VALUES
    (1,  1, 'FINAL',   94.00, 100.00, 'Excellent Angular & Spring Boot project'),
    (1,  2, 'FINAL',   90.00, 100.00, 'Strong microservices design'),
    (2,  3, 'FINAL',   85.50, 100.00, 'Solid normalization and indexing'),
    (3,  1, 'FINAL',   74.00, 100.00, 'Good API implementation'),
    (4,  4, 'FINAL',   89.00, 100.00, 'Clean sensor integration'),
    (5,  5, 'FINAL',   36.00, 100.00, 'Retake required'),
    (6,  1, 'FINAL',   97.00, 100.00, 'Top performer'),
    (6,  2, 'FINAL',   96.00, 100.00, 'Outstanding Kafka & Resilience4j demo'),
    (7,  3, 'MIDTERM', 68.00, 100.00, 'Needs practice on complex joins'),
    (8,  4, 'MIDTERM', 54.00, 100.00, 'Average performance'),
    (9,  6, 'FINAL',   79.50, 100.00, 'Consistent lab work'),
    (10, 2, 'FINAL',   88.00, 100.00, 'Well-documented API Gateway setup');

-- Quick row count sanity check
SELECT 'departments' AS table_name, COUNT(*) AS row_count FROM departments
UNION ALL SELECT 'students', COUNT(*) FROM students
UNION ALL SELECT 'addresses', COUNT(*) FROM addresses
UNION ALL SELECT 'courses', COUNT(*) FROM courses
UNION ALL SELECT 'student_courses', COUNT(*) FROM student_courses
UNION ALL SELECT 'marks', COUNT(*) FROM marks;
