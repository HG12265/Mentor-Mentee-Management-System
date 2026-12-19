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

  console.log('✅ Connected to MySQL — running v6 migration...');

  await connection.query(`
    CREATE TABLE IF NOT EXISTS student_subject_marks (
      id             INT AUTO_INCREMENT PRIMARY KEY,
      student_id     INT          NOT NULL,
      semester_no    TINYINT      NOT NULL,
      paper_code     VARCHAR(50)  NOT NULL,
      internal_marks DECIMAL(5,2) DEFAULT NULL,
      internal_max   DECIMAL(5,2) DEFAULT NULL,
      external_marks DECIMAL(5,2) DEFAULT NULL,
      external_max   DECIMAL(5,2) DEFAULT NULL,
      total_marks    DECIMAL(5,2) DEFAULT NULL,
      total_max      DECIMAL(5,2) DEFAULT NULL,
      result         VARCHAR(20)  DEFAULT NULL,
      exam_year      VARCHAR(30)  DEFAULT NULL,
      created_at     DATETIME     DEFAULT CURRENT_TIMESTAMP,
      updated_at     DATETIME     DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      UNIQUE KEY uq_student_sem_paper (student_id, semester_no, paper_code),
      INDEX idx_subj_student (student_id),
      FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE ON UPDATE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);

  // Ensure galley columns exist if table was created earlier with legacy schema
  const cols = [
    ['paper_code', 'VARCHAR(50) DEFAULT NULL'],
    ['internal_max', 'DECIMAL(5,2) DEFAULT NULL'],
    ['external_max', 'DECIMAL(5,2) DEFAULT NULL'],
    ['total_max', 'DECIMAL(5,2) DEFAULT NULL'],
    ['result', 'VARCHAR(20) DEFAULT NULL'],
    ['exam_year', 'VARCHAR(30) DEFAULT NULL']
  ];

  for (const [col, def] of cols) {
    const [existing] = await connection.query(
      `SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS
       WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'student_subject_marks' AND COLUMN_NAME = ?`,
      [col]
    );
    if (existing.length === 0) {
      await connection.query(`ALTER TABLE student_subject_marks ADD COLUMN ${col} ${def}`);
      console.log(`  ➕ Added column student_subject_marks.${col}`);
    }
  }

  // Backfill paper_code from subject_code if subject_code exists
  const [subjCol] = await connection.query(
    `SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'student_subject_marks' AND COLUMN_NAME = 'subject_code'`
  );
  if (subjCol.length > 0) {
    await connection.query(
      `UPDATE student_subject_marks SET paper_code = subject_code WHERE paper_code IS NULL AND subject_code IS NOT NULL`
    );
  }

  // Ensure unique key uq_student_sem_paper exists
  const [idxRows] = await connection.query(
    `SELECT INDEX_NAME FROM INFORMATION_SCHEMA.STATISTICS
     WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'student_subject_marks' AND INDEX_NAME = 'uq_student_sem_paper'`
  );
  if (idxRows.length === 0) {
    await connection.query(
      `ALTER TABLE student_subject_marks ADD UNIQUE KEY uq_student_sem_paper (student_id, semester_no, paper_code)`
    );
    console.log('  ➕ Added unique key uq_student_sem_paper');
  }

  console.log('  ✔  Table student_subject_marks ready');
  console.log('\n🎉 Migration v6 completed successfully!');
  await connection.end();
};

run().catch((err) => {
  console.error('❌ Migration v6 failed:', err.message);
  process.exit(1);
});
