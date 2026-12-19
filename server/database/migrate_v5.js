import mysql from 'mysql2/promise';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '../.env') });

const run = async () => {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '3306'),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'mentor_mentee_db',
    multipleStatements: true
  });

  console.log('✅ Connected to MySQL — running v5 migration...');

  // 1. Create courses table
  await connection.query(`
    CREATE TABLE IF NOT EXISTS courses (
      id            INT AUTO_INCREMENT PRIMARY KEY,
      department_id INT          NOT NULL,
      code          VARCHAR(30)  NOT NULL,
      name          VARCHAR(150) NOT NULL,
      created_at    DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at    DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      UNIQUE KEY uq_dept_course_code (department_id, code),
      INDEX idx_course_dept (department_id),
      FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE CASCADE ON UPDATE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);
  console.log('  ✔  Table courses ready');

  // 2. Add course_id to students if missing
  const [colRows] = await connection.query(
    `SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'students' AND COLUMN_NAME = 'course_id'`
  );
  if (colRows.length === 0) {
    await connection.query(`ALTER TABLE students ADD COLUMN course_id INT DEFAULT NULL AFTER mother_name`);
    await connection.query(`ALTER TABLE students ADD INDEX idx_student_course (course_id)`);
    await connection.query(
      `ALTER TABLE students ADD CONSTRAINT students_ibfk_3 FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE SET NULL ON UPDATE CASCADE`
    );
    console.log('  ➕ Added column students.course_id');
  } else {
    console.log('  ✔  Column students.course_id already exists — skipped');
  }

  // 3. Seed default courses for Department 1 (CS)
  await connection.query(`
    INSERT INTO courses (department_id, code, name) VALUES
      (1, 'MCA', 'Master of Computer Applications'),
      (1, 'M.Sc CS', 'M.Sc Computer Science'),
      (1, 'M.Sc DC', 'M.Sc Digital Communications')
    ON DUPLICATE KEY UPDATE name = VALUES(name)
  `);
  console.log('  ✔  Default courses seeded for Department 1 (CS)');

  // 4. Backfill students.course_id where course matches code
  await connection.query(`
    UPDATE students s
    JOIN courses c ON c.department_id = s.department_id AND LOWER(c.code) = LOWER(s.course)
    SET s.course_id = c.id
    WHERE s.course_id IS NULL
  `);
  console.log('  ✔  Backfilled students.course_id for existing records');

  console.log('\n🎉 Migration v5 completed successfully!');
  await connection.end();
};

run().catch((err) => {
  console.error('❌ Migration v5 failed:', err.message);
  process.exit(1);
});
