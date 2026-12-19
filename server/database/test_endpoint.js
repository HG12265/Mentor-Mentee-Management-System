import pool from '../src/config/db.js';

async function testEndpoint() {
  try {
    const roleUpper = 'ADMIN';

    if (roleUpper === 'ADMIN' || roleUpper.includes('ADMIN')) {
      const [[students]]     = await pool.query(`SELECT COUNT(*) AS total FROM students WHERE deleted_at IS NULL`);
      const [[mentors]]      = await pool.query(`SELECT COUNT(*) AS total FROM mentors WHERE deleted_at IS NULL`);
      const [[sessions]]     = await pool.query(`SELECT COUNT(*) AS total FROM counselling_sessions WHERE deleted_at IS NULL`);
      const [[placements]]   = await pool.query(`SELECT COUNT(*) AS total FROM student_placements WHERE deleted_at IS NULL`);
      const [[slowLearners]] = await pool.query(`SELECT COUNT(*) AS total FROM students WHERE learner_category = 'Slow Learner' AND deleted_at IS NULL`);
      const [[achievements]] = await pool.query(`SELECT COUNT(*) AS total FROM student_achievements WHERE deleted_at IS NULL`);

      const result = {
        role: 'Admin',
        totalStudents: students?.total || 0,
        totalMentors: mentors?.total || 0,
        totalSessions: sessions?.total || 0,
        totalPlacements: placements?.total || 0,
        slowLearnersCount: slowLearners?.total || 0,
        totalAchievements: achievements?.total || 0
      };

      console.log('API RESPONSE PAYLOAD:', result);
    }
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

testEndpoint();
