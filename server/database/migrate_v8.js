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

  console.log('✅ Connected to MySQL — running v8 migration...');

  await connection.query(`
    CREATE TABLE IF NOT EXISTS psychology_staff (
      id             INT AUTO_INCREMENT PRIMARY KEY,
      name           VARCHAR(120) NOT NULL,
      email          VARCHAR(150) DEFAULT NULL,
      phone          VARCHAR(20)  DEFAULT NULL,
      designation    VARCHAR(100) DEFAULT 'Psychology Counsellor',
      specialization VARCHAR(150) DEFAULT NULL,
      status         ENUM('Active','Inactive') DEFAULT 'Active',
      created_at     DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at     DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      deleted_at     DATETIME DEFAULT NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);
  console.log('  ✔  Table psychology_staff ready');

  await connection.query(`
    CREATE TABLE IF NOT EXISTS psychology_bookings (
      id                  INT AUTO_INCREMENT PRIMARY KEY,
      psychology_staff_id INT         NOT NULL,
      student_id          INT         NOT NULL,
      mentor_id           INT         DEFAULT NULL,
      booking_date        DATE        NOT NULL,
      time_slot           VARCHAR(50) NOT NULL,
      reason              TEXT        DEFAULT NULL,
      status              ENUM('Scheduled','Completed','Cancelled') DEFAULT 'Scheduled',
      created_at          DATETIME    DEFAULT CURRENT_TIMESTAMP,
      updated_at          DATETIME    DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      INDEX idx_pb_staff_date (psychology_staff_id, booking_date, time_slot),
      INDEX idx_pb_student (student_id),
      INDEX idx_pb_mentor (mentor_id),
      FOREIGN KEY (psychology_staff_id) REFERENCES psychology_staff(id) ON DELETE CASCADE ON UPDATE CASCADE,
      FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE ON UPDATE CASCADE,
      FOREIGN KEY (mentor_id) REFERENCES mentors(id) ON DELETE SET NULL ON UPDATE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);
  console.log('  ✔  Table psychology_bookings ready');

  console.log('\n🎉 Migration v8 completed successfully!');
  await connection.end();
};

run().catch((err) => {
  console.error('❌ Migration v8 failed:', err.message);
  process.exit(1);
});
