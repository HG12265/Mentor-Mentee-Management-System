import pool from '../../config/db.js';

class CounsellingRepository {
  async findAll({ studentId, mentorId, departmentId, semester, category, page = 1, limit = 10 }) {
    const offset = (page - 1) * limit;
    let query = `
      SELECT cs.*, 
             s.register_number, s.first_name as student_first_name, s.last_name as student_last_name, s.learner_category,
             CONCAT(m.first_name, ' ', IFNULL(m.last_name, '')) as mentor_name
      FROM counselling_sessions cs
      JOIN students s ON cs.student_id = s.id
      JOIN mentors m ON cs.mentor_id = m.id
      WHERE cs.deleted_at IS NULL
    `;
    const params = [];

    if (studentId) {
      query += ` AND cs.student_id = ?`;
      params.push(studentId);
    }

    if (mentorId) {
      query += ` AND cs.mentor_id = ?`;
      params.push(mentorId);
    }

    if (departmentId) {
      query += ` AND s.department_id = ?`;
      params.push(departmentId);
    }

    if (semester) {
      query += ` AND cs.semester = ?`;
      params.push(semester);
    }

    if (category) {
      query += ` AND cs.category = ?`;
      params.push(category);
    }

    const countQuery = `SELECT COUNT(*) as total FROM (${query}) as count_table`;
    const [countRows] = await pool.query(countQuery, params);
    const total = countRows[0] ? countRows[0].total : 0;

    query += ` ORDER BY cs.session_date DESC, cs.id DESC LIMIT ? OFFSET ?`;
    params.push(parseInt(limit), parseInt(offset));

    const [rows] = await pool.query(query, params);
    return { sessions: rows, total, page: parseInt(page), limit: parseInt(limit) };
  }

  async createSession({ studentId, mentorId, semester, sessionDate, category, discussionSummary, actionPlan, mentorRemarks }) {
    const [result] = await pool.query(
      `INSERT INTO counselling_sessions 
       (student_id, mentor_id, semester, session_date, category, discussion_summary, action_plan, mentor_remarks) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [studentId, mentorId, semester, sessionDate, category || 'Academic', discussionSummary, actionPlan || null, mentorRemarks || null]
    );
    return result.insertId;
  }
}

export default new CounsellingRepository();
