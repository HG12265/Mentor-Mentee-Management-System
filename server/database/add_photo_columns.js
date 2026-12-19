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

async function addPhotoColumns() {
  console.log('🔄 Adding profile_image_url columns to students and mentors tables...');
  try {
    const connection = await mysql.createConnection(config);

    // 1. Add profile_image_url to students
    const [stCols] = await connection.query(
      `SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS
       WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'students' AND COLUMN_NAME = 'profile_image_url'`
    );
    if (stCols.length === 0) {
      await connection.query(`ALTER TABLE students ADD COLUMN profile_image_url VARCHAR(255) DEFAULT NULL;`);
      console.log('  ➕ Added profile_image_url column to students table');
    } else {
      console.log('  ✔ profile_image_url already exists in students table');
    }

    // 2. Add profile_image_url to mentors
    const [mtCols] = await connection.query(
      `SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS
       WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'mentors' AND COLUMN_NAME = 'profile_image_url'`
    );
    if (mtCols.length === 0) {
      await connection.query(`ALTER TABLE mentors ADD COLUMN profile_image_url VARCHAR(255) DEFAULT NULL;`);
      console.log('  ➕ Added profile_image_url column to mentors table');
    } else {
      console.log('  ✔ profile_image_url already exists in mentors table');
    }

    console.log('✅ Photo column migration completed successfully!');
    await connection.end();
  } catch (err) {
    console.error('❌ Migration failed:', err.message);
  }
}

addPhotoColumns();
