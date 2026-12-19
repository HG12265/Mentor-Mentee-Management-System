import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '../../.env') });

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '3306'),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'mentor_mentee_db',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  dateStrings: true
};

const pool = mysql.createPool(dbConfig);

// Ensure Dept Coordinator role & mentor flag exist idempotently
export const ensureDeptCoordinatorSchema = async () => {
  try {
    await pool.query(
      `INSERT INTO roles (name, description)
       SELECT 'Dept Coordinator', 'Department Faculty Coordinator - Equal rights as Dept HOD for assigned department'
       WHERE NOT EXISTS (SELECT 1 FROM roles WHERE name = 'Dept Coordinator')`
    );

    const [cols] = await pool.query(
      `SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS
       WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'mentors' AND COLUMN_NAME = 'is_coordinator'`
    );
    if (cols.length === 0) {
      await pool.query(
        `ALTER TABLE mentors ADD COLUMN is_coordinator TINYINT(1) NOT NULL DEFAULT 0 AFTER is_hod`
      );
    }

    const [psychCols] = await pool.query(
      `SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS
       WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'psychology_bookings' AND COLUMN_NAME = 'remarks'`
    );
    if (psychCols.length === 0) {
      await pool.query(
        `ALTER TABLE psychology_bookings ADD COLUMN remarks TEXT DEFAULT NULL AFTER reason`
      );
    }

    // Ensure Psychology Staff role exists
    await pool.query(
      `INSERT INTO roles (name, description)
       SELECT 'Psychology Staff', 'Psychology Counsellor - Reviews counselling requests, approves/rejects, and records student remarks'
       WHERE NOT EXISTS (SELECT 1 FROM roles WHERE name = 'Psychology Staff')`
    );

    // Ensure psychology_staff.user_id column exists for login support
    const [psUserCols] = await pool.query(
      `SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS
       WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'psychology_staff' AND COLUMN_NAME = 'user_id'`
    );
    if (psUserCols.length === 0) {
      await pool.query(
        `ALTER TABLE psychology_staff ADD COLUMN user_id INT DEFAULT NULL AFTER id`
      );
    }

    // Ensure psychology_bookings.status supports Pending, Approved, Rejected
    await pool.query(
      `ALTER TABLE psychology_bookings
       MODIFY COLUMN status ENUM('Pending','Scheduled','Approved','Rejected','Completed','Cancelled') DEFAULT 'Pending'`
    );

    // Ensure Reviews tables exist (Change 3)
    await pool.query(`
      CREATE TABLE IF NOT EXISTS reviews (
        id INT NOT NULL AUTO_INCREMENT,
        department_id INT NOT NULL,
        review_number TINYINT NOT NULL DEFAULT 1,
        title VARCHAR(150) NOT NULL,
        review_date DATE NOT NULL,
        academic_year VARCHAR(20) DEFAULT '2025-2026',
        batch_year VARCHAR(20) DEFAULT NULL,
        course VARCHAR(100) DEFAULT NULL,
        max_marks DECIMAL(5,2) NOT NULL DEFAULT 100.00,
        description TEXT DEFAULT NULL,
        created_by_user_id INT DEFAULT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        PRIMARY KEY (id),
        KEY idx_reviews_dept (department_id),
        CONSTRAINT fk_reviews_dept FOREIGN KEY (department_id) REFERENCES departments (id) ON DELETE CASCADE ON UPDATE CASCADE,
        CONSTRAINT fk_reviews_creator FOREIGN KEY (created_by_user_id) REFERENCES users (id) ON DELETE SET NULL ON UPDATE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS review_submissions (
        id INT NOT NULL AUTO_INCREMENT,
        review_id INT NOT NULL,
        mentor_id INT NOT NULL,
        status ENUM('Draft','Pending Approval','Approved','Rejected') NOT NULL DEFAULT 'Draft',
        hod_remarks TEXT DEFAULT NULL,
        submitted_at DATETIME DEFAULT NULL,
        reviewed_by_user_id INT DEFAULT NULL,
        reviewed_at DATETIME DEFAULT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        PRIMARY KEY (id),
        UNIQUE KEY uq_review_mentor (review_id, mentor_id),
        KEY idx_rs_review (review_id),
        KEY idx_rs_mentor (mentor_id),
        CONSTRAINT fk_rs_review FOREIGN KEY (review_id) REFERENCES reviews (id) ON DELETE CASCADE ON UPDATE CASCADE,
        CONSTRAINT fk_rs_mentor FOREIGN KEY (mentor_id) REFERENCES mentors (id) ON DELETE CASCADE ON UPDATE CASCADE,
        CONSTRAINT fk_rs_reviewer FOREIGN KEY (reviewed_by_user_id) REFERENCES users (id) ON DELETE SET NULL ON UPDATE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS review_entries (
        id INT NOT NULL AUTO_INCREMENT,
        submission_id INT NOT NULL,
        review_id INT NOT NULL,
        student_id INT NOT NULL,
        attendance_status ENUM('Present','Absent') NOT NULL DEFAULT 'Present',
        project_title VARCHAR(255) DEFAULT NULL,
        marks DECIMAL(5,2) DEFAULT NULL,
        remarks TEXT DEFAULT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        PRIMARY KEY (id),
        UNIQUE KEY uq_review_student (review_id, student_id),
        KEY idx_re_submission (submission_id),
        KEY idx_re_student (student_id),
        CONSTRAINT fk_re_submission FOREIGN KEY (submission_id) REFERENCES review_submissions (id) ON DELETE CASCADE ON UPDATE CASCADE,
        CONSTRAINT fk_re_review FOREIGN KEY (review_id) REFERENCES reviews (id) ON DELETE CASCADE ON UPDATE CASCADE,
        CONSTRAINT fk_re_student FOREIGN KEY (student_id) REFERENCES students (id) ON DELETE CASCADE ON UPDATE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    // Ensure student_projects table exists
    await pool.query(`
      CREATE TABLE IF NOT EXISTS student_projects (
        id INT NOT NULL AUTO_INCREMENT,
        student_id INT NOT NULL,
        title VARCHAR(255) NOT NULL,
        abstract TEXT NOT NULL,
        tech_stack VARCHAR(255) DEFAULT NULL,
        verification_status ENUM('Pending','Approved','Rejected') NOT NULL DEFAULT 'Pending',
        verified_by_mentor_id INT DEFAULT NULL,
        mentor_remarks TEXT DEFAULT NULL,
        verified_at DATETIME DEFAULT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        deleted_at DATETIME DEFAULT NULL,
        PRIMARY KEY (id),
        KEY idx_sp_student (student_id),
        KEY idx_sp_status (verification_status),
        CONSTRAINT fk_sp_student FOREIGN KEY (student_id) REFERENCES students (id) ON DELETE CASCADE ON UPDATE CASCADE,
        CONSTRAINT fk_sp_mentor FOREIGN KEY (verified_by_mentor_id) REFERENCES mentors (id) ON DELETE SET NULL ON UPDATE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
  } catch (error) {
    console.warn(`⚠️ Runtime schema check warning: ${error.message}`);
  }
};

// Connection test helper
export const testConnection = async () => {
  try {
    const connection = await pool.getConnection();
    console.log(`✅ Connected to MySQL Database: ${process.env.DB_NAME || 'mentor_mentee_db'}`);
    connection.release();
    await ensureDeptCoordinatorSchema();
    return true;
  } catch (error) {
    console.warn(`⚠️ MySQL Connection Warning: ${error.message}. Ensure MySQL server is running.`);
    return false;
  }
};

export default pool;
