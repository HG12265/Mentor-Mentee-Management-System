import pool from '../../config/db.js';
import { sendResponse } from '../../utils/apiResponse.js';
import AppError from '../../utils/AppError.js';
import { ROLES, isDeptLeadRole } from '../../constants/constants.js';

class DepartmentController {
  async getAllDepartments(req, res, next) {
    try {
      const [departments] = await pool.query(
        `SELECT d.*,
                (SELECT COUNT(*) FROM students s WHERE s.department_id = d.id AND s.deleted_at IS NULL) AS student_count,
                (SELECT COUNT(*) FROM mentors m WHERE m.department_id = d.id AND m.deleted_at IS NULL) AS mentor_count
         FROM departments d
         ORDER BY d.id ASC`
      );

      const [courses] = await pool.query(
        `SELECT c.*,
                (SELECT COUNT(*) FROM students s WHERE s.course_id = c.id AND s.deleted_at IS NULL) AS student_count
         FROM courses c
         ORDER BY c.id ASC`
      );

      const coursesByDept = {};
      for (const c of courses) {
        if (!coursesByDept[c.department_id]) coursesByDept[c.department_id] = [];
        coursesByDept[c.department_id].push(c);
      }

      const result = departments.map((d) => ({
        ...d,
        courses: coursesByDept[d.id] || []
      }));

      return sendResponse(res, 200, 'Departments and courses fetched successfully', result);
    } catch (error) {
      next(error);
    }
  }

  async createDepartment(req, res, next) {
    try {
      const code = String(req.body.code || '').trim().toUpperCase();
      const name = String(req.body.name || '').trim();
      if (!code || !name) {
        throw new AppError('Department code and name are required.', 400);
      }

      const [result] = await pool.query(
        `INSERT INTO departments (code, name) VALUES (?, ?)`,
        [code, name]
      );
      return sendResponse(res, 201, 'Department created successfully', { id: result.insertId, code, name, courses: [] });
    } catch (error) {
      if (error.code === 'ER_DUP_ENTRY') {
        return next(new AppError('A department with this code already exists.', 400));
      }
      next(error);
    }
  }

  async updateDepartment(req, res, next) {
    try {
      const { id } = req.params;
      const code = String(req.body.code || '').trim().toUpperCase();
      const name = String(req.body.name || '').trim();
      if (!code || !name) {
        throw new AppError('Department code and name are required.', 400);
      }

      const [result] = await pool.query(
        `UPDATE departments SET code = ?, name = ?, updated_at = NOW() WHERE id = ?`,
        [code, name, id]
      );
      if (result.affectedRows === 0) {
        throw new AppError('Department not found.', 404);
      }
      return sendResponse(res, 200, 'Department updated successfully', { id: Number(id), code, name });
    } catch (error) {
      if (error.code === 'ER_DUP_ENTRY') {
        return next(new AppError('A department with this code already exists.', 400));
      }
      next(error);
    }
  }

  async deleteDepartment(req, res, next) {
    try {
      const { id } = req.params;
      const [[stuCount]] = await pool.query(`SELECT COUNT(*) AS cnt FROM students WHERE department_id = ? AND deleted_at IS NULL`, [id]);
      const [[menCount]] = await pool.query(`SELECT COUNT(*) AS cnt FROM mentors WHERE department_id = ? AND deleted_at IS NULL`, [id]);
      if (stuCount.cnt > 0 || menCount.cnt > 0) {
        throw new AppError('Cannot delete department with active mentors or students.', 400);
      }
      const [result] = await pool.query(`DELETE FROM departments WHERE id = ?`, [id]);
      if (result.affectedRows === 0) {
        throw new AppError('Department not found.', 404);
      }
      return sendResponse(res, 200, 'Department deleted successfully');
    } catch (error) {
      next(error);
    }
  }

  async addCourse(req, res, next) {
    try {
      const deptId = parseInt(req.params.id);
      if (isDeptLeadRole(req.user.role) && req.user.departmentId !== deptId) {
        throw new AppError('Access Denied: You can only add courses to your own department.', 403);
      }

      const code = String(req.body.code || '').trim();
      const name = String(req.body.name || '').trim();
      if (!code || !name) {
        throw new AppError('Course code and name are required.', 400);
      }

      const [[dept]] = await pool.query(`SELECT id FROM departments WHERE id = ?`, [deptId]);
      if (!dept) {
        throw new AppError('Department not found.', 404);
      }

      const [result] = await pool.query(
        `INSERT INTO courses (department_id, code, name) VALUES (?, ?, ?)`,
        [deptId, code, name]
      );
      return sendResponse(res, 201, 'Course added to department successfully', {
        id: result.insertId,
        department_id: deptId,
        code,
        name
      });
    } catch (error) {
      if (error.code === 'ER_DUP_ENTRY') {
        return next(new AppError('This course code already exists in the department.', 400));
      }
      next(error);
    }
  }

  async deleteCourse(req, res, next) {
    try {
      const deptId = parseInt(req.params.id);
      const courseId = parseInt(req.params.courseId);
      if (isDeptLeadRole(req.user.role) && req.user.departmentId !== deptId) {
        throw new AppError('Access Denied: You can only remove courses from your own department.', 403);
      }

      const [result] = await pool.query(
        `DELETE FROM courses WHERE id = ? AND department_id = ?`,
        [courseId, deptId]
      );
      if (result.affectedRows === 0) {
        throw new AppError('Course not found in this department.', 404);
      }
      return sendResponse(res, 200, 'Course removed successfully');
    } catch (error) {
      next(error);
    }
  }
}

export default new DepartmentController();
