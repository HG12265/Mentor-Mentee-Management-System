import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '../.env') });

const config = {
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '3306'),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'mentor_mentee_db'
};

async function resetAllDataExceptAdmin() {
  console.log('🧹 Wiping all database records except Admin credentials...');
  try {
    const connection = await mysql.createConnection(config);
    console.log('✅ Connected to MySQL server.');

    // Disable Foreign Key Checks
    await connection.query('SET FOREIGN_KEY_CHECKS = 0;');

    // Truncate non-essential tables
    const tablesToTruncate = [
      'student_academic_marks',
      'student_attendance',
      'mentor_observations',
      'counselling_sessions',
      'student_achievements',
      'student_placements',
      'mentor_assignments',
      'students',
      'mentors',
      'audit_logs'
    ];

    for (const table of tablesToTruncate) {
      await connection.query(`TRUNCATE TABLE \`${table}\`;`);
      console.log(`  - Truncated table: ${table}`);
    }

    // Delete non-admin users (keep role_id = 1)
    const [delUsersResult] = await connection.query('DELETE FROM users WHERE role_id != 1;');
    console.log(`  - Deleted non-admin users: ${delUsersResult.affectedRows} user records removed.`);

    // Re-enable Foreign Key Checks
    await connection.query('SET FOREIGN_KEY_CHECKS = 1;');

    console.log('✨ All student, mentor, and transactional data successfully cleared! Only Admin credentials preserved.');
    await connection.end();
  } catch (error) {
    console.error('❌ Database reset failed:', error.message);
    process.exit(1);
  }
}

resetAllDataExceptAdmin();
