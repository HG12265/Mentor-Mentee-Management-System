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

  console.log('✅ Connected to MySQL — running v4 migration...');

  const [colRows] = await connection.query(
    `SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'mentors' AND COLUMN_NAME = 'is_hod'`
  );
  if (colRows.length === 0) {
    await connection.query(`ALTER TABLE mentors ADD COLUMN is_hod TINYINT(1) NOT NULL DEFAULT 0 AFTER profile_image_url`);
    console.log('  ➕ Added column mentors.is_hod');
  } else {
    console.log('  ✔  Column mentors.is_hod already exists — skipped');
  }

  console.log('\n🎉 Migration v4 completed successfully!');
  await connection.end();
};

run().catch((err) => {
  console.error('❌ Migration v4 failed:', err.message);
  process.exit(1);
});
