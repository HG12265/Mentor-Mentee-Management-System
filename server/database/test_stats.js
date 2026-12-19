import pool from '../src/config/db.js';

async function testStats() {
  try {
    const [roles] = await pool.query(`SELECT * FROM roles`);
    const [users] = await pool.query(`SELECT u.id, u.email, u.role_id, r.name as role_name FROM users u JOIN roles r ON u.role_id = r.id`);
    
    console.log('--- ROLES & USERS TEST ---');
    console.log('Roles:', roles);
    console.log('Users:', users);

    const [[students]] = await pool.query(`SELECT COUNT(*) AS total FROM students WHERE deleted_at IS NULL`);
    const [[mentors]] = await pool.query(`SELECT COUNT(*) AS total FROM mentors WHERE deleted_at IS NULL`);
    
    console.log('Students count:', students);
    console.log('Mentors count:', mentors);

    process.exit(0);
  } catch (err) {
    console.error('Error running testStats:', err);
    process.exit(1);
  }
}

testStats();
