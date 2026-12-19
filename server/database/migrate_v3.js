import mysql from 'mysql2/promise';
import bcrypt from 'bcryptjs';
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

  console.log('✅ Connected to MySQL — running v3 migration...');

  // 1. Ensure Dept HOD role exists
  await connection.query(`
    INSERT INTO roles (id, name, description) VALUES
    (4, 'Dept HOD', 'Department Head - Manages all details of their assigned department')
    ON DUPLICATE KEY UPDATE name = VALUES(name), description = VALUES(description)
  `);
  console.log('  ✔  Role "Dept HOD" ready');

  // 2. Add department_id to users table if missing
  const [colRows] = await connection.query(
    `SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'users' AND COLUMN_NAME = 'department_id'`
  );
  if (colRows.length === 0) {
    await connection.query(`ALTER TABLE users ADD COLUMN department_id INT DEFAULT NULL AFTER role_id`);
    await connection.query(`ALTER TABLE users ADD INDEX idx_user_dept (department_id)`);
    await connection.query(
      `ALTER TABLE users ADD CONSTRAINT users_ibfk_2 FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE SET NULL ON UPDATE CASCADE`
    );
    console.log('  ➕ Added column users.department_id');
  } else {
    console.log('  ✔  Column users.department_id already exists — skipped');
  }

  // 3. Create student_change_logs table
  await connection.query(`
    CREATE TABLE IF NOT EXISTS student_change_logs (
      id                 INT AUTO_INCREMENT PRIMARY KEY,
      student_id         INT          NOT NULL,
      changed_by_user_id INT          DEFAULT NULL,
      changed_by_email   VARCHAR(150) DEFAULT NULL,
      changed_by_role    VARCHAR(50)  DEFAULT NULL,
      change_type        VARCHAR(50)  NOT NULL,
      changed_fields     TEXT         NOT NULL,
      summary            VARCHAR(255) DEFAULT NULL,
      created_at         DATETIME     DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_scl_student (student_id),
      INDEX idx_scl_user (changed_by_user_id),
      INDEX idx_scl_created (created_at),
      FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE ON UPDATE CASCADE,
      FOREIGN KEY (changed_by_user_id) REFERENCES users(id) ON DELETE SET NULL ON UPDATE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);
  console.log('  ✔  Table student_change_logs ready');

  // 4. Seed default Dept HOD account for Department 1 (CS) if not present
  const [existingHod] = await connection.query(
    `SELECT id FROM users WHERE email = 'hod.cs@periyar.edu' AND deleted_at IS NULL`
  );
  if (existingHod.length === 0) {
    const hash = await bcrypt.hash('hod123', 10);
    await connection.query(
      `INSERT INTO users (role_id, department_id, email, password_hash, status)
       VALUES (4, 1, 'hod.cs@periyar.edu', ?, 'Active')`,
      [hash]
    );
    console.log('  ➕ Seeded Dept HOD account: hod.cs@periyar.edu / hod123 (Department ID: 1)');
  } else {
    console.log('  ✔  Dept HOD account hod.cs@periyar.edu already exists');
  }

  console.log('\n🎉 Migration v3 completed successfully!');
  await connection.end();
};

run().catch((err) => {
  console.error('❌ Migration v3 failed:', err.message);
  process.exit(1);
});
