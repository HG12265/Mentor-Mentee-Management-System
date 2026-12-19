import pool from '../../config/db.js';

class StudentRepository {
  async findAll({ search, batchYear, semester, category, mentorId, departmentId, page = 1, limit = 10 }) {
    const offset = (page - 1) * limit;
    let query = `
      SELECT s.id, s.user_id, s.department_id, s.course_id, s.course, s.register_number, s.first_name, s.last_name, s.profile_image_url,
             s.batch_year, s.current_semester, s.section, s.learner_category, s.learner_notes, 
             s.phone, s.parent_phone, u.email, u.status as account_status, d.name as department_name, d.code as department_code,
             c.code as course_code, c.name as course_name,
             m.id as assigned_mentor_id, CONCAT(m.first_name, ' ', IFNULL(m.last_name, '')) as mentor_name,
             m.profile_image_url as mentor_profile_image_url
      FROM students s
      JOIN users u ON s.user_id = u.id
      JOIN departments d ON s.department_id = d.id
      LEFT JOIN courses c ON s.course_id = c.id
      LEFT JOIN mentor_assignments ma ON s.id = ma.student_id AND ma.is_active = TRUE
      LEFT JOIN mentors m ON ma.mentor_id = m.id
      WHERE s.deleted_at IS NULL AND u.deleted_at IS NULL
    `;
    const params = [];

    if (search) {
      query += ` AND (s.first_name LIKE ? OR s.last_name LIKE ? OR s.register_number LIKE ? OR u.email LIKE ?)`;
      const term = `%${search}%`;
      params.push(term, term, term, term);
    }

    if (batchYear) {
      query += ` AND s.batch_year = ?`;
      params.push(batchYear);
    }

    if (semester) {
      query += ` AND s.current_semester = ?`;
      params.push(semester);
    }

    if (category) {
      query += ` AND s.learner_category = ?`;
      params.push(category);
    }

    if (mentorId) {
      query += ` AND ma.mentor_id = ?`;
      params.push(mentorId);
    }

    if (departmentId) {
      query += ` AND s.department_id = ?`;
      params.push(departmentId);
    }

    // Count Total Query
    const countQuery = `SELECT COUNT(*) as total FROM (${query}) as count_table`;
    const [countRows] = await pool.query(countQuery, params);
    const total = countRows[0] ? countRows[0].total : 0;

    query += ` ORDER BY s.register_number ASC LIMIT ? OFFSET ?`;
    params.push(parseInt(limit), parseInt(offset));

    const [rows] = await pool.query(query, params);
    return { students: rows, total, page: parseInt(page), limit: parseInt(limit) };
  }

  async findById(studentId) {
    const [rows] = await pool.query(
      `SELECT s.*, u.email, u.status as account_status, d.name as department_name, d.code as department_code,
              c.code as course_code, c.name as course_name,
              m.id as assigned_mentor_id, m.employee_id as mentor_emp_id, CONCAT(m.first_name, ' ', IFNULL(m.last_name, '')) as mentor_name,
              m.phone as mentor_phone
       FROM students s
       JOIN users u ON s.user_id = u.id
       JOIN departments d ON s.department_id = d.id
       LEFT JOIN courses c ON s.course_id = c.id
       LEFT JOIN mentor_assignments ma ON s.id = ma.student_id AND ma.is_active = TRUE
       LEFT JOIN mentors m ON ma.mentor_id = m.id
       WHERE s.id = ? AND s.deleted_at IS NULL`,
      [studentId]
    );
    return rows[0] || null;
  }

  async findByUserId(userId) {
    const [rows] = await pool.query(
      `SELECT s.*, u.email, d.name as department_name 
       FROM students s 
       JOIN users u ON s.user_id = u.id 
       JOIN departments d ON s.department_id = d.id 
       WHERE s.user_id = ? AND s.deleted_at IS NULL`,
      [userId]
    );
    return rows[0] || null;
  }

  async createStudentTransaction({ userId, departmentId, registerNumber, firstName, lastName, batchYear, currentSemester, section, phone, parentPhone }) {
    const [result] = await pool.query(
      `INSERT INTO students 
       (user_id, department_id, register_number, first_name, last_name, batch_year, current_semester, section, phone, parent_phone) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [userId, departmentId, registerNumber, firstName, lastName || null, batchYear, currentSemester, section || 'A', phone || null, parentPhone || null]
    );
    return result.insertId;
  }

  async updateStudent(studentId, { firstName, lastName, currentSemester, section, learnerCategory, learnerNotes, phone, parentPhone }) {
    await pool.query(
      `UPDATE students 
       SET first_name = ?, last_name = ?, current_semester = ?, section = ?, 
           learner_category = IFNULL(?, learner_category), learner_notes = IFNULL(?, learner_notes),
           phone = ?, parent_phone = ?, updated_at = NOW() 
       WHERE id = ? AND deleted_at IS NULL`,
      [firstName, lastName || null, currentSemester, section || 'A', learnerCategory || null, learnerNotes || null, phone || null, parentPhone || null, studentId]
    );
  }

  async updatePersonalDetails(studentId, { firstName, lastName, email, phone, parentPhone, fatherName, motherName, bloodGroup, address, course, courseId, departmentId, profileImageUrl }) {
    await pool.query(
      `UPDATE students 
       SET first_name = IFNULL(?, first_name),
           last_name = IFNULL(?, last_name),
           email = IFNULL(?, email),
           phone = IFNULL(?, phone),
           parent_phone = IFNULL(?, parent_phone),
           father_name = IFNULL(?, father_name),
           mother_name = IFNULL(?, mother_name),
           blood_group = IFNULL(?, blood_group),
           address = IFNULL(?, address),
           course_id = IFNULL(?, course_id),
           course = IFNULL(?, course),
           department_id = IFNULL(?, department_id),
           profile_image_url = IFNULL(?, profile_image_url),
           updated_at = NOW() 
       WHERE id = ? AND deleted_at IS NULL`,
      [firstName || null, lastName || null, email || null, phone || null, parentPhone || null, fatherName || null, motherName || null, bloodGroup || null, address || null, courseId || null, course || null, departmentId || null, profileImageUrl || null, studentId]
    );
  }

  async updateLearnerStatus(studentId, category, notes) {
    await pool.query(
      `UPDATE students 
       SET learner_category = ?, learner_notes = ?, updated_at = NOW() 
       WHERE id = ? AND deleted_at IS NULL`,
      [category, notes || null, studentId]
    );
  }

  async hardDelete(studentId) {
    const [rows] = await pool.query(`SELECT user_id FROM students WHERE id = ?`, [studentId]);
    if (rows.length > 0 && rows[0].user_id) {
      await pool.query(`DELETE FROM users WHERE id = ?`, [rows[0].user_id]);
    }
    await pool.query(`DELETE FROM students WHERE id = ?`, [studentId]);
  }
}

export default new StudentRepository();
