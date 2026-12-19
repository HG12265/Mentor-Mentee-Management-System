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

async function fixDepartmentName() {
  console.log('🔄 Updating department name to Computer Science...');
  try {
    const connection = await mysql.createConnection(config);
    await connection.query("UPDATE departments SET name = 'Computer Science' WHERE id = 1;");
    await connection.query("UPDATE system_settings SET setting_value = 'Department of Computer Science' WHERE setting_key = 'department_name';");
    console.log('✅ Successfully updated department name to "Computer Science" in MySQL Database!');
    await connection.end();
  } catch (err) {
    console.error('❌ Failed to update department name:', err.message);
  }
}

fixDepartmentName();
