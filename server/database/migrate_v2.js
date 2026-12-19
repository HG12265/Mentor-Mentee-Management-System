import mysql from 'mysql2/promise';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '../.env') });

const run = async () => {
  const connection = await mysql.createConnection({
    host:     process.env.DB_HOST     || 'localhost',
    user:     process.env.DB_USER     || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME     || 'mentor_mentee_db',
    multipleStatements: true
  });

  console.log('✅ Connected to MySQL — running v2 migration...');

  // ── 1. Add columns to students table (safe: skip if already exists) ──
  const newCols = [
    ['email',       'VARCHAR(150) DEFAULT NULL'],
    ['blood_group', 'VARCHAR(10)  DEFAULT NULL'],
    ['address',     'TEXT DEFAULT NULL'],
    ['father_name', 'VARCHAR(100) DEFAULT NULL'],
    ['mother_name', 'VARCHAR(100) DEFAULT NULL'],
    ['course',      "VARCHAR(100) DEFAULT 'MCA'"]
  ];

  for (const [col, def] of newCols) {
    const [rows] = await connection.query(
      `SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS
       WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'students' AND COLUMN_NAME = ?`,
      [col]
    );
    if (rows.length === 0) {
      await connection.query(`ALTER TABLE students ADD COLUMN ${col} ${def}`);
      console.log(`  ➕ Added column students.${col}`);
    } else {
      console.log(`  ✔  Column students.${col} already exists — skipped`);
    }
  }

  // ── 2. Create new tables ──────────────────────────────────────────────
  await connection.query(`
    CREATE TABLE IF NOT EXISTS student_academic_marks (
      id                  INT AUTO_INCREMENT PRIMARY KEY,
      student_id          INT          NOT NULL,
      semester_no         TINYINT      NOT NULL,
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
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);
  console.log('  ✔  Table student_academic_marks ready');

  await connection.query(`
    CREATE TABLE IF NOT EXISTS student_attendance (
      id                    INT AUTO_INCREMENT PRIMARY KEY,
      student_id            INT          NOT NULL,
      semester_no           TINYINT      NOT NULL,
      attendance_percentage DECIMAL(5,2) DEFAULT NULL,
      shortage_days         TINYINT      DEFAULT 0,
      total_working_days    SMALLINT     DEFAULT NULL,
      days_present          SMALLINT     DEFAULT NULL,
      created_at            DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at            DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      UNIQUE KEY uq_attendance_semester (student_id, semester_no),
      FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE ON UPDATE CASCADE,
      INDEX idx_attendance_student (student_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);
  console.log('  ✔  Table student_attendance ready');

  await connection.query(`
    CREATE TABLE IF NOT EXISTS mentor_observations (
      id                   INT AUTO_INCREMENT PRIMARY KEY,
      student_id           INT         NOT NULL,
      mentor_id            INT         DEFAULT NULL,
      semester_no          TINYINT     NOT NULL,
      academic_year        VARCHAR(20) DEFAULT '2025-2026',
      communication_skills ENUM('Excellent','Good','Average','Poor') DEFAULT 'Good',
      behaviour            ENUM('Excellent','Good','Average','Poor') DEFAULT 'Good',
      discipline           ENUM('Excellent','Good','Average','Poor') DEFAULT 'Good',
      leadership           ENUM('Excellent','Good','Average','Poor') DEFAULT 'Good',
      programming_skills   ENUM('Excellent','Good','Average','Poor') DEFAULT 'Good',
      attendance_rating    ENUM('Excellent','Good','Average','Poor') DEFAULT 'Good',
      participation        ENUM('Excellent','Good','Average','Poor') DEFAULT 'Good',
      overall_improvement  ENUM('Excellent','Good','Average','Poor') DEFAULT 'Good',
      mentor_remarks       TEXT         DEFAULT NULL,
      created_at           DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at           DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      UNIQUE KEY uq_observation_semester (student_id, semester_no),
      FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE ON UPDATE CASCADE,
      FOREIGN KEY (mentor_id)  REFERENCES mentors(id)  ON DELETE SET NULL ON UPDATE CASCADE,
      INDEX idx_observation_student (student_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);
  console.log('  ✔  Table mentor_observations ready');

  // ── 3. Seed sample data for the seeded student (id=1) ────────────────
  await connection.query(`
    INSERT IGNORE INTO student_academic_marks
      (student_id, semester_no, internal_marks, university_marks, total_marks, grade, cgpa, percentage, arrear_count)
    VALUES
      (1, 1, 38, 68, 106, 'B+', 7.8, 78.5, 0),
      (1, 2, 40, 72, 112, 'A',  8.2, 82.0, 0),
      (1, 3, 35, 64,  99, 'B',  7.4, 74.0, 1),
      (1, 4, 42, 75, 117, 'A',  8.5, 85.0, 0)
  `);

  await connection.query(`
    INSERT IGNORE INTO student_attendance
      (student_id, semester_no, attendance_percentage, shortage_days, total_working_days, days_present)
    VALUES
      (1, 1, 91.5, 0, 120, 110),
      (1, 2, 88.0, 3, 118, 104),
      (1, 3, 75.0, 8, 116,  87),
      (1, 4, 94.2, 0, 120, 113)
  `);

  await connection.query(`
    INSERT IGNORE INTO mentor_observations
      (student_id, semester_no, communication_skills, behaviour, discipline, leadership,
       programming_skills, attendance_rating, participation, overall_improvement, mentor_remarks)
    VALUES
      (1, 4, 'Good', 'Excellent', 'Good', 'Average', 'Good', 'Good', 'Good', 'Good',
       'Student is showing steady improvement. Should focus on communication and leadership skills.')
  `);

  console.log('  ✔  Sample seed data inserted for student id=1');
  console.log('\n🎉 Migration v2 completed successfully!');
  await connection.end();
};

run().catch(err => {
  console.error('❌ Migration failed:', err.message);
  process.exit(1);
});
