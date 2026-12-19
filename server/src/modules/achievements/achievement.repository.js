import pool from '../../config/db.js';

class AchievementRepository {
  async findAll({ studentId, mentorId, departmentId, category, categories, status, course, batchYear, semester, page = 1, limit = 10 }) {
    const offset = (page - 1) * limit;
    let query = `
      SELECT sa.*, 
             s.register_number, s.first_name as student_first_name, s.last_name as student_last_name,
             s.course, s.batch_year, s.current_semester, s.section,
             CONCAT(m.first_name, ' ', IFNULL(m.last_name, '')) as verified_by_mentor_name
      FROM student_achievements sa
      JOIN students s ON sa.student_id = s.id
      LEFT JOIN mentors m ON sa.verified_by = m.id
      ${mentorId ? 'JOIN mentor_assignments ma ON ma.student_id = sa.student_id AND ma.is_active = TRUE' : ''}
      WHERE sa.deleted_at IS NULL AND s.deleted_at IS NULL
    `;
    const params = [];

    if (mentorId) {
      query += ` AND ma.mentor_id = ?`;
      params.push(mentorId);
    }

    if (departmentId) {
      query += ` AND s.department_id = ?`;
      params.push(departmentId);
    }

    if (course) {
      query += ` AND s.course = ?`;
      params.push(course);
    }

    if (batchYear) {
      query += ` AND s.batch_year = ?`;
      params.push(batchYear);
    }

    if (semester) {
      query += ` AND s.current_semester = ?`;
      params.push(semester);
    }

    if (studentId) {
      query += ` AND sa.student_id = ?`;
      params.push(studentId);
    }

    if (category) {
      query += ` AND sa.category = ?`;
      params.push(category);
    } else if (categories && categories.length > 0) {
      query += ` AND sa.category IN (?)`;
      params.push(categories);
    }

    if (status) {
      query += ` AND sa.verification_status = ?`;
      params.push(status);
    }

    const countQuery = `SELECT COUNT(*) as total FROM (${query}) as count_table`;
    const [countRows] = await pool.query(countQuery, params);
    const total = countRows[0] ? countRows[0].total : 0;

    query += ` ORDER BY sa.id DESC LIMIT ? OFFSET ?`;
    params.push(parseInt(limit), parseInt(offset));

    const [rows] = await pool.query(query, params);
    return { achievements: rows, total, page: parseInt(page), limit: parseInt(limit) };
  }

  async create({ studentId, title, category, eventDate, achievementLevel, certificateUrl }) {
    const [result] = await pool.query(
      `INSERT INTO student_achievements 
       (student_id, title, category, event_date, achievement_level, certificate_url, verification_status) 
       VALUES (?, ?, ?, ?, ?, ?, 'Pending')`,
      [studentId, title, category, eventDate || null, achievementLevel || 'College', certificateUrl || null]
    );
    return result.insertId;
  }

  async updateVerification(achievementId, status, mentorId) {
    await pool.query(
      `UPDATE student_achievements 
       SET verification_status = ?, verified_by = ?, updated_at = NOW() 
       WHERE id = ? AND deleted_at IS NULL`,
      [status, mentorId, achievementId]
    );
  }
}

export default new AchievementRepository();
