import pool from '../src/config/db.js';
async function getStudents() {
  const [rows] = await pool.query(`SELECT id, first_name, last_name, register_number FROM students WHERE deleted_at IS NULL LIMIT 5`);
  console.log('Students:', rows);
  process.exit(0);
}
getStudents();
