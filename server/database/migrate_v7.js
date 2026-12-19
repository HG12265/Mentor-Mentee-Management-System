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

  console.log('✅ Connected to MySQL — running v7 migration...');

  await connection.query(`
    ALTER TABLE student_achievements
    MODIFY COLUMN category ENUM('Technical','Sports','Cultural','Academic','Certification','Hackathon','SWAYAM') NOT NULL
  `);
  console.log('  ✔  Updated student_achievements.category enum with SWAYAM');

  console.log('\n🎉 Migration v7 completed successfully!');
  await connection.end();
};

run().catch((err) => {
  console.error('❌ Migration v7 failed:', err.message);
  process.exit(1);
});
