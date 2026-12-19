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

  console.log('✅ Connected to MySQL — running v9 migration...');

  const [colRows] = await connection.query(
    `SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'mentor_meetings' AND COLUMN_NAME = 'duration'`
  );
  if (colRows.length === 0) {
    await connection.query(`ALTER TABLE mentor_meetings ADD COLUMN duration VARCHAR(50) DEFAULT '30 mins' AFTER meeting_time`);
    console.log('  ➕ Added column mentor_meetings.duration');
  } else {
    console.log('  ✔  Column mentor_meetings.duration already exists — skipped');
  }

  await connection.query(`
    CREATE TABLE IF NOT EXISTS mentor_meeting_participants (
      id         INT AUTO_INCREMENT PRIMARY KEY,
      meeting_id INT        NOT NULL,
      student_id INT        NOT NULL,
      is_read    TINYINT(1) NOT NULL DEFAULT 0,
      created_at DATETIME   DEFAULT CURRENT_TIMESTAMP,
      UNIQUE KEY uq_meeting_student (meeting_id, student_id),
      INDEX idx_mmp_student (student_id),
      FOREIGN KEY (meeting_id) REFERENCES mentor_meetings(id) ON DELETE CASCADE ON UPDATE CASCADE,
      FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE ON UPDATE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);
  console.log('  ✔  Table mentor_meeting_participants ready');

  console.log('\n🎉 Migration v9 completed successfully!');
  await connection.end();
};

run().catch((err) => {
  console.error('❌ Migration v9 failed:', err.message);
  process.exit(1);
});
