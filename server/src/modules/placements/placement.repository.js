import pool from '../../config/db.js';

class PlacementRepository {
  async findAll({ studentId, mentorId, departmentId, type, status, page = 1, limit = 10 }) {
    const offset = (page - 1) * limit;
    let query = `
      SELECT sp.*, 
             s.register_number, s.first_name as student_first_name, s.last_name as student_last_name, s.batch_year
      FROM student_placements sp
      JOIN students s ON sp.student_id = s.id
      ${mentorId ? 'JOIN mentor_assignments ma ON ma.student_id = sp.student_id AND ma.is_active = TRUE' : ''}
      WHERE sp.deleted_at IS NULL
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

    if (studentId) {
      query += ` AND sp.student_id = ?`;
      params.push(studentId);
    }

    if (type) {
      query += ` AND sp.placement_type = ?`;
      params.push(type);
    }

    if (status) {
      query += ` AND sp.status = ?`;
      params.push(status);
    }

    const countQuery = `SELECT COUNT(*) as total FROM (${query}) as count_table`;
    const [countRows] = await pool.query(countQuery, params);
    const total = countRows[0] ? countRows[0].total : 0;

    query += ` ORDER BY sp.id DESC LIMIT ? OFFSET ?`;
    params.push(parseInt(limit), parseInt(offset));

    const [rows] = await pool.query(query, params);
    return { placements: rows, total, page: parseInt(page), limit: parseInt(limit) };
  }

  async create({ studentId, placementType, companyOrInstitution, designation, packageLpa, offerLetterUrl, status }) {
    const [result] = await pool.query(
      `INSERT INTO student_placements 
       (student_id, placement_type, company_or_institution, designation, package_lpa, offer_letter_url, status) 
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [studentId, placementType, companyOrInstitution, designation || null, packageLpa || null, offerLetterUrl || null, status || 'Selected']
    );
    return result.insertId;
  }
}

export default new PlacementRepository();
