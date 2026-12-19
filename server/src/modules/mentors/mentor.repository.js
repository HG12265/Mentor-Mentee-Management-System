import pool from '../../config/db.js';

class MentorRepository {
  async hasStudentAcademicYearColumn() {
    if (this._hasStudentAcademicYear !== undefined) {
      return this._hasStudentAcademicYear;
    }
    const [cols] = await pool.query(
      `SELECT COLUMN_NAME
       FROM INFORMATION_SCHEMA.COLUMNS
       WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'students' AND COLUMN_NAME = 'academic_year'`
    );
    this._hasStudentAcademicYear = cols.length > 0;
    return this._hasStudentAcademicYear;
  }

  async getSystemAcademicYear() {
    const [[row]] = await pool.query(
      `SELECT setting_value FROM system_settings WHERE setting_key = 'current_academic_year' LIMIT 1`
    );
    return row?.setting_value ? String(row.setting_value).trim() : null;
  }

  async findAll({ search, departmentId, page = 1, limit = 10 }) {
    const offset = (page - 1) * limit;
    let query = `
      SELECT m.id, m.user_id, m.department_id, m.employee_id, m.first_name, m.last_name, m.designation, m.phone, m.profile_image_url, m.is_hod, m.is_coordinator,
             u.email, u.status as account_status, r.name as dept_role, d.name as department_name, d.code as department_code,
             (SELECT COUNT(*) FROM mentor_assignments ma WHERE ma.mentor_id = m.id AND ma.is_active = TRUE) as assigned_mentee_count
      FROM mentors m
      JOIN users u ON m.user_id = u.id
      JOIN roles r ON u.role_id = r.id
      JOIN departments d ON m.department_id = d.id
      WHERE m.deleted_at IS NULL AND u.deleted_at IS NULL
    `;
    const params = [];

    if (search) {
      query += ` AND (m.first_name LIKE ? OR m.last_name LIKE ? OR m.employee_id LIKE ? OR u.email LIKE ?)`;
      const term = `%${search}%`;
      params.push(term, term, term, term);
    }

    if (departmentId) {
      query += ` AND m.department_id = ?`;
      params.push(departmentId);
    }

    const countQuery = `SELECT COUNT(*) as total FROM (${query}) as count_table`;
    const [countRows] = await pool.query(countQuery, params);
    const total = countRows[0] ? countRows[0].total : 0;

    query += ` ORDER BY m.employee_id ASC LIMIT ? OFFSET ?`;
    params.push(parseInt(limit), parseInt(offset));

    const [rows] = await pool.query(query, params);
    return { mentors: rows, total, page: parseInt(page), limit: parseInt(limit) };
  }

  async findById(mentorId) {
    const [rows] = await pool.query(
      `SELECT m.*, u.email, r.name as dept_role, d.name as department_name 
       FROM mentors m 
       JOIN users u ON m.user_id = u.id 
       JOIN roles r ON u.role_id = r.id
       JOIN departments d ON m.department_id = d.id 
       WHERE m.id = ? AND m.deleted_at IS NULL`,
      [mentorId]
    );
    return rows[0] || null;
  }

  async assignMentees(mentorId, studentIds, academicYear) {
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();

      for (const studentId of studentIds) {
        // Deactivate old mentor assignment for student if any
        await connection.query(
          `UPDATE mentor_assignments SET is_active = FALSE WHERE student_id = ?`,
          [studentId]
        );

        // Create active assignment
        await connection.query(
          `INSERT INTO mentor_assignments (mentor_id, student_id, academic_year, is_active) VALUES (?, ?, ?, TRUE)`,
          [mentorId, studentId, academicYear]
        );
      }

      await connection.commit();
      connection.release();
      return true;
    } catch (error) {
      await connection.rollback();
      connection.release();
      throw error;
    }
  }

  async deleteMentor(mentorId) {
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();

      const [rows] = await pool.query('SELECT user_id FROM mentors WHERE id = ?', [mentorId]);
      const userId = rows.length > 0 ? rows[0].user_id : null;

      const [[sessionCount]] = await pool.query(
        'SELECT COUNT(*) AS cnt FROM counselling_sessions WHERE mentor_id = ?',
        [mentorId]
      );

      if (sessionCount.cnt === 0) {
        // No counselling history: hard-delete assignments, mentor, and user so email is completely removed
        await connection.query('DELETE FROM mentor_assignments WHERE mentor_id = ?', [mentorId]);
        await connection.query('DELETE FROM mentors WHERE id = ?', [mentorId]);
        if (userId) {
          await connection.query('DELETE FROM users WHERE id = ?', [userId]);
        }
      } else {
        // Preserve historical counselling records while freeing the email for re-registration
        if (userId) {
          await connection.query(
            `UPDATE users
             SET email = LEFT(CONCAT('deleted_', id, '_', email), 150),
                 status = 'Inactive',
                 deleted_at = NOW()
             WHERE id = ?`,
            [userId]
          );
        }
        await connection.query('UPDATE mentors SET deleted_at = NOW() WHERE id = ?', [mentorId]);
        await connection.query('UPDATE mentor_assignments SET is_active = FALSE WHERE mentor_id = ?', [mentorId]);
      }

      await connection.commit();
      connection.release();
      return true;
    } catch (error) {
      await connection.rollback();
      connection.release();
      throw error;
    }
  }

  async getAutoAssignContext({ departmentId = null, batchYear = null }) {
    const batchParams = [];
    let batchQuery = `
      SELECT DISTINCT s.batch_year
      FROM students s
      WHERE s.deleted_at IS NULL AND s.batch_year IS NOT NULL AND TRIM(s.batch_year) != ''
    `;
    if (departmentId) {
      batchQuery += ` AND s.department_id = ?`;
      batchParams.push(departmentId);
    }
    batchQuery += ` ORDER BY s.batch_year DESC`;
    const [batchRows] = await pool.query(batchQuery, batchParams);
    const batches = batchRows.map((r) => r.batch_year);

    const selectedBatch = batchYear || batches[0] || null;
    const hasAcademicCol = await this.hasStudentAcademicYearColumn();
    const systemAcademicYear = await this.getSystemAcademicYear();

    let courses = [];
    let studentAcademicYears = [];

    if (selectedBatch) {
      const courseParams = [selectedBatch];
      let courseQuery = `
        SELECT
          COALESCE(NULLIF(TRIM(c.code), ''), NULLIF(TRIM(s.course), ''), 'General') AS course_key,
          COALESCE(MAX(c.name), MAX(NULLIF(TRIM(s.course), '')), 'General') AS course_name,
          COUNT(*) AS total_count,
          SUM(CASE WHEN ma.id IS NULL THEN 1 ELSE 0 END) AS unassigned_count,
          SUM(CASE WHEN ma.id IS NOT NULL THEN 1 ELSE 0 END) AS assigned_count
        FROM students s
        LEFT JOIN courses c ON s.course_id = c.id
        LEFT JOIN mentor_assignments ma ON s.id = ma.student_id AND ma.is_active = TRUE
        WHERE s.deleted_at IS NULL AND s.batch_year = ?
      `;
      if (departmentId) {
        courseQuery += ` AND s.department_id = ?`;
        courseParams.push(departmentId);
      }
      courseQuery += ` GROUP BY course_key ORDER BY course_key ASC`;
      const [courseRows] = await pool.query(courseQuery, courseParams);
      courses = courseRows.map((r) => ({
        courseKey: r.course_key,
        courseName: r.course_name,
        totalCount: Number(r.total_count || 0),
        unassignedCount: Number(r.unassigned_count || 0),
        assignedCount: Number(r.assigned_count || 0)
      }));

      if (hasAcademicCol) {
        const ayParams = [selectedBatch];
        let ayQuery = `
          SELECT DISTINCT NULLIF(TRIM(s.academic_year), '') AS academic_year
          FROM students s
          WHERE s.deleted_at IS NULL AND s.batch_year = ?
        `;
        if (departmentId) {
          ayQuery += ` AND s.department_id = ?`;
          ayParams.push(departmentId);
        }
        const [ayRows] = await pool.query(ayQuery, ayParams);
        studentAcademicYears = ayRows.map((r) => r.academic_year).filter(Boolean);
      }
    }

    const mentorParams = [];
    let mentorQuery = `
      SELECT m.id, m.user_id, m.department_id, m.employee_id, m.first_name, m.last_name,
             m.designation, m.phone, m.profile_image_url, m.is_hod, m.is_coordinator,
             u.email, r.name AS dept_role, d.name AS department_name, d.code AS department_code,
             (SELECT COUNT(*) FROM mentor_assignments ma WHERE ma.mentor_id = m.id AND ma.is_active = TRUE) AS assigned_mentee_count
      FROM mentors m
      JOIN users u ON m.user_id = u.id
      JOIN roles r ON u.role_id = r.id
      JOIN departments d ON m.department_id = d.id
      WHERE m.deleted_at IS NULL AND u.deleted_at IS NULL AND u.status = 'Active'
    `;
    if (departmentId) {
      mentorQuery += ` AND m.department_id = ?`;
      mentorParams.push(departmentId);
    }
    mentorQuery += ` ORDER BY m.employee_id ASC, m.id ASC`;
    const [mentors] = await pool.query(mentorQuery, mentorParams);

    const [departments] = await pool.query(`SELECT id, code, name FROM departments ORDER BY id ASC`);

    return {
      batches,
      selectedBatch,
      studentAcademicYears,
      defaultAcademicYear: studentAcademicYears[0] || systemAcademicYear || selectedBatch || '2025-2026',
      courses,
      mentors,
      departments
    };
  }

  async findEligibleStudentsForAutoAssign({ batchYear, departmentId = null, includeAssigned = false }) {
    const hasAcademicCol = await this.hasStudentAcademicYearColumn();
    const params = [batchYear];
    let query = `
      SELECT s.id, s.register_number, s.roll_number, s.first_name, s.last_name,
             s.department_id, s.batch_year, s.current_semester, s.section,
             ${hasAcademicCol ? 's.academic_year' : 'NULL AS academic_year'},
             COALESCE(NULLIF(TRIM(c.code), ''), NULLIF(TRIM(s.course), ''), 'General') AS course_key,
             COALESCE(c.name, s.course, 'General') AS course_name,
             ma.mentor_id AS assigned_mentor_id
      FROM students s
      LEFT JOIN courses c ON s.course_id = c.id
      LEFT JOIN mentor_assignments ma ON s.id = ma.student_id AND ma.is_active = TRUE
      WHERE s.deleted_at IS NULL AND s.batch_year = ?
    `;

    if (departmentId) {
      query += ` AND s.department_id = ?`;
      params.push(departmentId);
    }

    if (!includeAssigned) {
      query += ` AND ma.id IS NULL`;
    }

    query += ` ORDER BY s.register_number ASC, s.id ASC`;
    const [rows] = await pool.query(query, params);
    return rows;
  }

  async bulkAssignMentees(plan, fallbackAcademicYear) {
    const allStudentIds = [];
    for (const entry of plan) {
      for (const studentId of entry.studentIds || []) {
        allStudentIds.push(Number(studentId));
      }
    }

    if (allStudentIds.length === 0) {
      return { assignedCount: 0 };
    }

    const hasAcademicCol = await this.hasStudentAcademicYearColumn();
    const systemAcademicYear = await this.getSystemAcademicYear();

    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();

      const [studentRows] = await connection.query(
        `SELECT id, batch_year, ${hasAcademicCol ? 'academic_year' : 'NULL AS academic_year'}
         FROM students WHERE id IN (?)`,
        [allStudentIds]
      );
      const academicYearByStudentId = new Map(
        studentRows.map((row) => [
          row.id,
          (row.academic_year && String(row.academic_year).trim()) ||
            fallbackAcademicYear ||
            systemAcademicYear ||
            row.batch_year
        ])
      );

      const pairs = [];
      for (const entry of plan) {
        const mentorId = Number(entry.mentorId);
        for (const studentId of entry.studentIds || []) {
          const sid = Number(studentId);
          const studentAcademicYear =
            academicYearByStudentId.get(sid) || fallbackAcademicYear || systemAcademicYear || '2025-2026';
          pairs.push([mentorId, sid, studentAcademicYear, true]);
        }
      }

      await connection.query(
        `UPDATE mentor_assignments SET is_active = FALSE WHERE student_id IN (?) AND is_active = TRUE`,
        [allStudentIds]
      );

      await connection.query(
        `INSERT INTO mentor_assignments (mentor_id, student_id, academic_year, is_active) VALUES ?`,
        [pairs]
      );

      await connection.commit();
      connection.release();
      return { assignedCount: pairs.length };
    } catch (error) {
      await connection.rollback();
      connection.release();
      throw error;
    }
  }
}

export default new MentorRepository();
