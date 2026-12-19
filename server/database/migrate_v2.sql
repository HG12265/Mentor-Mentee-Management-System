-- =====================================================================
-- MIGRATION: Add comprehensive student record fields for PDF report
-- Run this AFTER the initial schema.sql has been executed
-- =====================================================================

USE mentor_mentee_db;

-- ─── Extend students table with personal detail fields ────────────────
-- (Uses stored procedures to safely add columns if they don't exist)
DROP PROCEDURE IF EXISTS add_col_if_missing;
DELIMITER $$
CREATE PROCEDURE add_col_if_missing(
  IN tbl_name   VARCHAR(64),
  IN col_name   VARCHAR(64),
  IN col_def    VARCHAR(255)
)
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME   = tbl_name
      AND COLUMN_NAME  = col_name
  ) THEN
    SET @sql = CONCAT('ALTER TABLE `', tbl_name, '` ADD COLUMN `', col_name, '` ', col_def);
    PREPARE stmt FROM @sql;
    EXECUTE stmt;
    DEALLOCATE PREPARE stmt;
  END IF;
END$$
DELIMITER ;

CALL add_col_if_missing('students', 'email',       'VARCHAR(150) DEFAULT NULL');
CALL add_col_if_missing('students', 'blood_group',  'VARCHAR(10) DEFAULT NULL');
CALL add_col_if_missing('students', 'address',      'TEXT DEFAULT NULL');
CALL add_col_if_missing('students', 'father_name',  'VARCHAR(100) DEFAULT NULL');
CALL add_col_if_missing('students', 'mother_name',  'VARCHAR(100) DEFAULT NULL');
CALL add_col_if_missing('students', 'course',       "VARCHAR(100) DEFAULT 'B.E. Computer Science & Engineering'");

DROP PROCEDURE IF EXISTS add_col_if_missing;

-- ─── Academic Marks Table (semester-wise) ─────────────────────────────
CREATE TABLE IF NOT EXISTS student_academic_marks (
    id                  INT AUTO_INCREMENT PRIMARY KEY,
    student_id          INT         NOT NULL,
    semester_no         TINYINT     NOT NULL,
    internal_marks      DECIMAL(5,2) DEFAULT NULL,
    university_marks    DECIMAL(5,2) DEFAULT NULL,
    total_marks         DECIMAL(5,2) DEFAULT NULL,
    grade               VARCHAR(5)   DEFAULT NULL,
    cgpa                DECIMAL(4,2) DEFAULT NULL,
    percentage          DECIMAL(5,2) DEFAULT NULL,
    arrear_count        TINYINT      DEFAULT 0,
    arrear_subjects     TEXT         DEFAULT NULL,
    created_at          DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at          DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uq_student_semester (student_id, semester_no),
    FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE ON UPDATE CASCADE,
    INDEX idx_marks_student (student_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ─── Attendance Table (semester-wise) ─────────────────────────────────
CREATE TABLE IF NOT EXISTS student_attendance (
    id                      INT AUTO_INCREMENT PRIMARY KEY,
    student_id              INT         NOT NULL,
    semester_no             TINYINT     NOT NULL,
    attendance_percentage   DECIMAL(5,2) DEFAULT NULL,
    shortage_days           TINYINT      DEFAULT 0,
    total_working_days      SMALLINT     DEFAULT NULL,
    days_present            SMALLINT     DEFAULT NULL,
    created_at              DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at              DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uq_attendance_semester (student_id, semester_no),
    FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE ON UPDATE CASCADE,
    INDEX idx_attendance_student (student_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ─── Mentor Observations Table ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS mentor_observations (
    id                      INT AUTO_INCREMENT PRIMARY KEY,
    student_id              INT         NOT NULL,
    mentor_id               INT         DEFAULT NULL,
    semester_no             TINYINT     NOT NULL,
    academic_year           VARCHAR(20) DEFAULT '2025-2026',
    communication_skills    ENUM('Excellent', 'Good', 'Average', 'Poor') DEFAULT 'Good',
    behaviour               ENUM('Excellent', 'Good', 'Average', 'Poor') DEFAULT 'Good',
    discipline              ENUM('Excellent', 'Good', 'Average', 'Poor') DEFAULT 'Good',
    leadership              ENUM('Excellent', 'Good', 'Average', 'Poor') DEFAULT 'Good',
    programming_skills      ENUM('Excellent', 'Good', 'Average', 'Poor') DEFAULT 'Good',
    attendance_rating       ENUM('Excellent', 'Good', 'Average', 'Poor') DEFAULT 'Good',
    participation           ENUM('Excellent', 'Good', 'Average', 'Poor') DEFAULT 'Good',
    overall_improvement     ENUM('Excellent', 'Good', 'Average', 'Poor') DEFAULT 'Good',
    mentor_remarks          TEXT         DEFAULT NULL,
    created_at              DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at              DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uq_observation_semester (student_id, semester_no),
    FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (mentor_id)  REFERENCES mentors(id)  ON DELETE SET NULL ON UPDATE CASCADE,
    INDEX idx_observation_student (student_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ─── Seed: sample marks for seeded student (id=1) ─────────────────────
INSERT IGNORE INTO student_academic_marks
  (student_id, semester_no, internal_marks, university_marks, total_marks, grade, cgpa, percentage, arrear_count)
VALUES
  (1, 1, 38, 68, 106, 'B+', 7.8, 78.5, 0),
  (1, 2, 40, 72, 112, 'A',  8.2, 82.0, 0),
  (1, 3, 35, 64, 99,  'B',  7.4, 74.0, 1),
  (1, 4, 42, 75, 117, 'A',  8.5, 85.0, 0);

INSERT IGNORE INTO student_attendance
  (student_id, semester_no, attendance_percentage, shortage_days, total_working_days, days_present)
VALUES
  (1, 1, 91.5, 0,  120, 110),
  (1, 2, 88.0, 3,  118, 104),
  (1, 3, 75.0, 8,  116,  87),
  (1, 4, 94.2, 0,  120, 113);

INSERT IGNORE INTO mentor_observations
  (student_id, semester_no, communication_skills, behaviour, discipline, leadership, programming_skills, attendance_rating, participation, overall_improvement, mentor_remarks)
VALUES
  (1, 4, 'Good', 'Excellent', 'Good', 'Average', 'Good', 'Good', 'Good', 'Good',
   'Student is showing steady improvement. Needs to focus on communication and leadership skills.');
