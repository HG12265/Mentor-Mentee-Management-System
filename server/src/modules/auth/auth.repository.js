import pool from '../../config/db.js';

class AuthRepository {
  async findUserByEmail(email) {
    const [rows] = await pool.query(
      `SELECT u.id, u.role_id, u.department_id, u.email, u.password_hash, u.status, r.name as role_name 
       FROM users u 
       JOIN roles r ON u.role_id = r.id 
       WHERE u.email = ? AND u.deleted_at IS NULL`,
      [email]
    );
    return rows[0] || null;
  }

  async getUserProfile(userId, roleName) {
    let profileData = null;

    if (roleName === 'Mentor') {
      const [mentorRows] = await pool.query(
        `SELECT m.id as mentor_id, m.department_id, m.employee_id, m.first_name, m.last_name, m.designation, m.phone, d.name as department_name 
         FROM mentors m 
         JOIN departments d ON m.department_id = d.id 
         WHERE m.user_id = ? AND m.deleted_at IS NULL`,
        [userId]
      );
      profileData = mentorRows[0] || null;
    } else if (roleName === 'Student') {
      const [studentRows] = await pool.query(
        `SELECT s.id as student_id, s.department_id, s.register_number, s.first_name, s.last_name, 
                s.batch_year, s.current_semester, s.section, s.learner_category, d.name as department_name 
         FROM students s 
         JOIN departments d ON s.department_id = d.id 
         WHERE s.user_id = ? AND s.deleted_at IS NULL`,
        [userId]
      );
      profileData = studentRows[0] || null;
    } else if (roleName === 'Dept HOD' || roleName === 'Dept Coordinator') {
      const [mentorHodRows] = await pool.query(
        `SELECT m.id as mentor_id, m.department_id, m.employee_id, m.first_name, m.last_name, m.designation, m.phone, m.is_hod, m.is_coordinator,
                d.name as department_name, d.code as department_code
         FROM mentors m
         JOIN departments d ON m.department_id = d.id
         WHERE m.user_id = ? AND m.deleted_at IS NULL`,
        [userId]
      );
      if (mentorHodRows.length > 0) {
        profileData = mentorHodRows[0];
      } else {
        const [hodRows] = await pool.query(
          `SELECT u.department_id, d.name as department_name, d.code as department_code
           FROM users u
           LEFT JOIN departments d ON u.department_id = d.id
           WHERE u.id = ? AND u.deleted_at IS NULL`,
          [userId]
        );
        profileData = hodRows[0] || null;
      }
    } else if (roleName === 'Psychology Staff') {
      const [psychRows] = await pool.query(
        `SELECT id as staff_id, name, email, phone, designation, specialization, status
         FROM psychology_staff
         WHERE user_id = ? AND deleted_at IS NULL
         LIMIT 1`,
        [userId]
      );
      profileData = psychRows[0] || null;
    }

    return profileData;
  }
}

export default new AuthRepository();
