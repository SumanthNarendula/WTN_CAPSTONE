-- =============================================================================
-- WTN Full-Stack Practice - 01: Create Databases
-- Target DBMS : MySQL 8.0+
-- Description : Creates monolith and microservices databases using UTF-8MB4
-- =============================================================================

-- Monolith / Backend exercises (01-07) database
CREATE DATABASE IF NOT EXISTS studentdb
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

-- Microservices databases (database-per-service pattern)
CREATE DATABASE IF NOT EXISTS student_service_db
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

CREATE DATABASE IF NOT EXISTS course_service_db
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

CREATE DATABASE IF NOT EXISTS marks_service_db
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

-- Verify created databases
SHOW DATABASES LIKE '%student%';
SHOW DATABASES LIKE '%course%';
SHOW DATABASES LIKE '%marks%';
