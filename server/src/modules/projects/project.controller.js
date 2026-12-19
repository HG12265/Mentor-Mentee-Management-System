import pool from '../../config/db.js';
import AppError from '../../utils/AppError.js';
import { sendResponse } from '../../utils/apiResponse.js';
import { getMentorIdByUserId, getStudentIdByUserId } from '../../utils/accessControl.js';
import { ROLES, isDeptLeadRole } from '../../constants/constants.js';

class ProjectController {
  // GET /api/v1/projects
  async getProjects(req, res, next) {
    try {
      const user = req.user;
      const scope = req.query.scope;
      const search = req.query.search ? String(req.query.search).trim() : '';
      const filterMentorId = req.query.mentorId ? parseInt(req.query.mentorId, 10) : null;

      let query = `
        SELECT sp.*,
               s.register_number,
               s.first_name AS student_first_name,
               s.last_name AS student_last_name,
               s.batch_year,
               s.course,
               s.department_id,
               ma.mentor_id AS assigned_mentor_id,
               NULLIF(TRIM(CONCAT(m.first_name, ' ', IFNULL(m.last_name, ''))), '') AS mentor_name
        FROM student_projects sp
        JOIN students s ON sp.student_id = s.id AND s.deleted_at IS NULL
        LEFT JOIN mentor_assignments ma ON ma.student_id = s.id AND ma.is_active = TRUE
        LEFT JOIN mentors m ON ma.mentor_id = m.id AND m.deleted_at IS NULL
        WHERE sp.deleted_at IS NULL
      `;
      const params = [];

      if (user.role === ROLES.STUDENT) {
        const student = await getStudentIdByUserId(user.id);
        if (!student) return sendResponse(res, 200, 'Projects fetched', []);
        query += ` AND sp.student_id = ?`;
        params.push(student.id);
      } else if (user.role === ROLES.MENTOR) {
        const mentor = await getMentorIdByUserId(user.id);
        if (!mentor) return sendResponse(res, 200, 'Projects fetched', []);
        query += ` AND ma.mentor_id = ?`;
        params.push(mentor.id);
      } else if (isDeptLeadRole(user.role) && scope === 'mentor') {
        const mentor = await getMentorIdByUserId(user.id);
        if (!mentor) return sendResponse(res, 200, 'Projects fetched', []);
        query += ` AND ma.mentor_id = ?`;
        params.push(mentor.id);
      } else if (isDeptLeadRole(user.role)) {
        // Department-wide view: ONLY mentor-approved projects
        query += ` AND s.department_id = ? AND sp.verification_status = 'Approved'`;
        params.push(user.departmentId);
        if (filterMentorId && !Number.isNaN(filterMentorId)) {
          query += ` AND ma.mentor_id = ?`;
          params.push(filterMentorId);
        }
      } else if (user.role === ROLES.ADMIN) {
        // Admin view: ONLY mentor-approved projects
        query += ` AND sp.verification_status = 'Approved'`;
        if (filterMentorId && !Number.isNaN(filterMentorId)) {
          query += ` AND ma.mentor_id = ?`;
          params.push(filterMentorId);
        }
      } else {
        throw new AppError('Access Denied.', 403);
      }

      if (search) {
        const term = `%${search}%`;
        query += ` AND (sp.title LIKE ? OR sp.abstract LIKE ? OR sp.tech_stack LIKE ? OR s.register_number LIKE ? OR s.first_name LIKE ? OR s.last_name LIKE ?)`;
        params.push(term, term, term, term, term, term);
      }

      query += ` ORDER BY sp.id DESC`;
      const [rows] = await pool.query(query, params);
      return sendResponse(res, 200, 'Projects fetched successfully', rows);
    } catch (error) {
      next(error);
    }
  }

  // POST /api/v1/projects (Student submits project)
  async createProject(req, res, next) {
    try {
      const student = await getStudentIdByUserId(req.user.id);
      if (!student) {
        throw new AppError('Student profile not found for this account.', 404);
      }

      const title = String(req.body.title || '').trim();
      const abstract = String(req.body.abstract || '').trim();
      const techStack = req.body.techStack ? String(req.body.techStack).trim() : null;

      if (!title) {
        throw new AppError('Project title is required.', 400);
      }
      if (!abstract) {
        throw new AppError('Project abstract is required.', 400);
      }

      const [result] = await pool.query(
        `INSERT INTO student_projects (student_id, title, abstract, tech_stack, verification_status)
         VALUES (?, ?, ?, ?, 'Pending')`,
        [student.id, title, abstract, techStack || null]
      );

      return sendResponse(res, 201, 'Project submitted for mentor approval!', {
        id: result.insertId,
        studentId: student.id,
        title,
        abstract,
        techStack,
        verificationStatus: 'Pending'
      });
    } catch (error) {
      next(error);
    }
  }

  // PUT /api/v1/projects/:id/verify (Assigned mentor approves/rejects)
  async verifyProject(req, res, next) {
    try {
      const projectId = parseInt(req.params.id, 10);
      const { status, mentorRemarks = '' } = req.body;

      if (!['Approved', 'Rejected'].includes(status)) {
        throw new AppError('Status must be Approved or Rejected.', 400);
      }

      const mentor = await getMentorIdByUserId(req.user.id);
      if (!mentor) {
        throw new AppError('Only the assigned faculty mentor can approve or reject student projects.', 403);
      }

      const [[project]] = await pool.query(
        `SELECT sp.*, ma.mentor_id AS assigned_mentor_id
         FROM student_projects sp
         LEFT JOIN mentor_assignments ma ON ma.student_id = sp.student_id AND ma.is_active = TRUE
         WHERE sp.id = ? AND sp.deleted_at IS NULL`,
        [projectId]
      );
      if (!project) {
        throw new AppError('Project not found.', 404);
      }

      if (project.assigned_mentor_id !== mentor.id) {
        throw new AppError('Access Denied: Only this student’s assigned mentor can approve or reject this project.', 403);
      }

      await pool.query(
        `UPDATE student_projects
         SET verification_status = ?,
             verified_by_mentor_id = ?,
             mentor_remarks = ?,
             verified_at = NOW(),
             updated_at = NOW()
         WHERE id = ?`,
        [status, mentor.id, String(mentorRemarks || '').trim() || null, projectId]
      );

      return sendResponse(res, 200, `Project ${status.toLowerCase()} successfully!`, {
        id: projectId,
        status,
        mentorRemarks
      });
    } catch (error) {
      next(error);
    }
  }

  // DELETE /api/v1/projects/:id (Student can delete own pending/rejected project)
  async deleteProject(req, res, next) {
    try {
      const projectId = parseInt(req.params.id, 10);
      const student = await getStudentIdByUserId(req.user.id);
      if (!student) {
        throw new AppError('Student profile not found.', 404);
      }

      const [[project]] = await pool.query(
        `SELECT * FROM student_projects WHERE id = ? AND student_id = ? AND deleted_at IS NULL`,
        [projectId, student.id]
      );
      if (!project) {
        throw new AppError('Project not found.', 404);
      }
      if (project.verification_status === 'Approved') {
        throw new AppError('Approved projects cannot be deleted.', 400);
      }

      await pool.query(`UPDATE student_projects SET deleted_at = NOW() WHERE id = ?`, [projectId]);
      return sendResponse(res, 200, 'Project removed successfully.');
    } catch (error) {
      next(error);
    }
  }
}

export default new ProjectController();
