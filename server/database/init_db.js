import mysql from 'mysql2/promise';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '../.env') });

const config = {
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '3306'),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  multipleStatements: true
};

async function initializeDatabase() {
  console.log('⚡ Initializing Database setup...');
  try {
    const connection = await mysql.createConnection(config);
    console.log('✅ Connected to MySQL server.');

    const schemaPath = path.join(__dirname, 'schema.sql');
    const schemaSql = fs.readFileSync(schemaPath, 'utf8');

    console.log('📜 Executing schema SQL script...');
    await connection.query(schemaSql);
    console.log('✅ Tables created successfully.');

    // Switch to database
    await connection.query(`USE \`${process.env.DB_NAME || 'mentor_mentee_db'}\`;`);

    // Insert Roles
    await connection.query(`
      INSERT INTO roles (id, name, description) VALUES 
      (1, 'Admin', 'System Administrator / Head of Department'),
      (2, 'Mentor', 'Faculty Mentor'),
      (3, 'Student', 'Student Mentee')
      ON DUPLICATE KEY UPDATE name=VALUES(name);
    `);

    // Insert Department
    await connection.query(`
      INSERT INTO departments (id, code, name) VALUES 
      (1, 'CS', 'Department of Computer Science')
      ON DUPLICATE KEY UPDATE name=VALUES(name);
    `);

    // Generate hashed passwords
    const adminPassHash = await bcrypt.hash('admin123', 10);
    const mentorPassHash = await bcrypt.hash('mentor123', 10);
    const studentPassHash = await bcrypt.hash('student123', 10);

    // Insert Users with verified hashes
    await connection.query(`
      INSERT INTO users (id, role_id, email, password_hash, status) VALUES 
      (1, 1, 'admin@department.edu', ?, 'Active'),
      (2, 2, 'mentor@department.edu', ?, 'Active'),
      (3, 3, 'student@department.edu', ?, 'Active')
      ON DUPLICATE KEY UPDATE password_hash=VALUES(password_hash);
    `, [adminPassHash, mentorPassHash, studentPassHash]);

    // Insert Mentors
    await connection.query(`
      INSERT INTO mentors (id, user_id, department_id, employee_id, first_name, last_name, designation, phone) VALUES 
      (1, 2, 1, 'EMP001', 'Dr. Ramesh', 'Kumar', 'Associate Professor', '9876543210')
      ON DUPLICATE KEY UPDATE employee_id=VALUES(employee_id);
    `);

    // Insert Students
    await connection.query(`
      INSERT INTO students (id, user_id, department_id, register_number, first_name, last_name, batch_year, current_semester, section, learner_category, phone, parent_phone, course) VALUES 
      (1, 3, 1, '710022104001', 'Anand', 'Sharma', '2024-2026', 1, 'MCA', 'Normal', '9123456780', '9876501234', 'MCA')
      ON DUPLICATE KEY UPDATE register_number=VALUES(register_number);
    `);

    // Insert Assignment
    await connection.query(`
      INSERT INTO mentor_assignments (id, mentor_id, student_id, academic_year, is_active) VALUES 
      (1, 1, 1, '2025-2026', TRUE)
      ON DUPLICATE KEY UPDATE academic_year=VALUES(academic_year);
    `);

    // Insert Settings
    await connection.query(`
      INSERT INTO system_settings (setting_key, setting_value, description) VALUES
      ('current_academic_year', '2025-2026', 'Active academic year for mentoring records'),
      ('department_name', 'Department of Computer Science', 'Official department title'),
      ('university_name', 'Periyar University', 'Affiliated University Name')
      ON DUPLICATE KEY UPDATE setting_value=VALUES(setting_value);
    `);

    console.log('🎉 Database seeding completed successfully.');
    console.log('\n----------------------------------------');
    console.log('DEFAULT LOGIN CREDENTIALS:');
    console.log('Admin:   admin@department.edu / admin123');
    console.log('Mentor:  mentor@department.edu / mentor123');
    console.log('Student: student@department.edu / student123');
    console.log('----------------------------------------\n');

    await connection.end();
    process.exit(0);
  } catch (error) {
    console.error('❌ Error initializing database:', error.message);
    process.exit(1);
  }
}

initializeDatabase();
