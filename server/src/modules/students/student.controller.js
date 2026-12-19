import studentService from './student.service.js';
import { sendResponse } from '../../utils/apiResponse.js';
import pool from '../../config/db.js';
import path from 'path';
import { assertStudentAccess, getStudentIdByUserId } from '../../utils/accessControl.js';
import { logStudentChange } from '../../services/studentAudit.service.js';
import { ROLES, isDeptLeadRole } from '../../constants/constants.js';

class StudentController {
  async getAllStudents(req, res, next) {
    try {
      const filters = {
        search: req.query.search,
        batchYear: req.query.batchYear,
        semester: req.query.semester,
        category: req.query.category,
        mentorId: req.query.mentorId || null,
        assignedOnly: req.query.assignedOnly,
        scope: req.query.scope,
        page: req.query.page || 1,
        limit: req.query.limit || 10
      };

      const result = await studentService.getStudents(filters, req.user);
      return sendResponse(res, 200, 'Student list fetched successfully', result.students, {
        total: result.total,
        page: result.page,
        limit: result.limit
      });
    } catch (error) {
      next(error);
    }
  }

  async getStudentById(req, res, next) {
    try {
      const result = await studentService.getStudentById(req.params.id, req.user);
      return sendResponse(res, 200, 'Student details fetched', result);
    } catch (error) {
      next(error);
    }
  }

  async createStudent(req, res, next) {
    try {
      const result = await studentService.createStudent(req.body, req.user);
      return sendResponse(res, 201, 'Student created successfully', result);
    } catch (error) {
      next(error);
    }
  }

  async bulkCreateStudents(req, res, next) {
    try {
      const { students, departmentId, courseId } = req.body;
      if (!Array.isArray(students) || students.length === 0) {
        return sendResponse(res, 400, 'Please provide an array of student records to import.');
      }
      const result = await studentService.bulkCreateStudents(students, req.user, { departmentId, courseId });
      return sendResponse(res, 200, `Bulk import finished. ${result.imported} imported, ${result.skipped} skipped.`, result);
    } catch (error) {
      next(error);
    }
  }

  async updateLearnerStatus(req, res, next) {
    try {
      const { learnerCategory, learnerNotes } = req.body;
      const result = await studentService.updateLearnerStatus(req.params.id, learnerCategory, learnerNotes, req.user);
      return sendResponse(res, 200, 'Student learner category updated', result);
    } catch (error) {
      next(error);
    }
  }

  async updatePersonalDetails(req, res, next) {
    try {
      const result = await studentService.updatePersonalDetails(req.params.id, req.body, req.user);
      return sendResponse(res, 200, 'Personal details updated successfully', result);
    } catch (error) {
      next(error);
    }
  }

  async deleteStudent(req, res, next) {
    try {
      await studentService.deleteStudent(req.params.id, req.user);
      return sendResponse(res, 200, 'Student record deleted successfully');
    } catch (error) {
      next(error);
    }
  }

  async getStudentChangeLogs(req, res, next) {
    try {
      const result = await studentService.getChangeLogs(req.params.id, req.user, req.query);
      return sendResponse(res, 200, 'Student change history fetched', result.logs, {
        total: result.total,
        page: result.page,
        limit: result.limit
      });
    } catch (error) {
      next(error);
    }
  }

  async getAllStudentChangeLogs(req, res, next) {
    try {
      const result = await studentService.getAllChangeLogs(req.user, req.query);
      return sendResponse(res, 200, 'Department student change logs fetched', result.logs, {
        total: result.total,
        page: result.page,
        limit: result.limit
      });
    } catch (error) {
      next(error);
    }
  }

  async uploadAvatar(req, res, next) {
    try {
      if (!req.file) {
        return sendResponse(res, 400, 'No image file uploaded.');
      }
      const url = `/uploads/avatars/${req.file.filename}`;
      let studentId = req.query.studentId || req.body.studentId;

      if (req.user && req.user.role === ROLES.STUDENT) {
        const ownStudent = await getStudentIdByUserId(req.user.id);
        if (!ownStudent) return sendResponse(res, 404, 'Student profile not found.');
        studentId = ownStudent.id;
      } else if (studentId) {
        await assertStudentAccess(studentId, req.user);
      }

      if (studentId) {
        const [[oldRow]] = await pool.query('SELECT profile_image_url FROM students WHERE id = ?', [studentId]);
        await pool.query('UPDATE students SET profile_image_url = ? WHERE id = ?', [url, studentId]);
        await logStudentChange({
          studentId,
          currentUser: req.user,
          changeType: 'UPDATE_AVATAR',
          oldData: oldRow || {},
          newData: { profile_image_url: url },
          fieldMap: { profile_image_url: 'profile_image_url' }
        });
      }

      return sendResponse(res, 200, 'Profile photo updated successfully', { url });
    } catch (error) { next(error); }
  }

  async bulkUploadPhotos(req, res, next) {
    try {
      const files = req.files || [];
      if (files.length === 0) {
        return sendResponse(res, 400, 'No photo files uploaded.');
      }

      const photoMap = {};
      for (const file of files) {
        const baseName = path.parse(file.originalname).name;
        const regNoMatch = baseName.match(/(\d{10,15})/);
        const regNo = regNoMatch ? regNoMatch[1] : baseName;
        const avatarUrl = `/uploads/avatars/${file.filename}`;

        photoMap[regNo] = avatarUrl;

        if (isDeptLeadRole(req.user?.role) && req.user.departmentId) {
          await pool.query(
            `UPDATE students SET profile_image_url = ? WHERE register_number = ? AND department_id = ?`,
            [avatarUrl, regNo, req.user.departmentId]
          );
        } else {
          await pool.query(
            `UPDATE students SET profile_image_url = ? WHERE register_number = ?`,
            [avatarUrl, regNo]
          );
        }
      }

      return sendResponse(res, 200, `Uploaded ${files.length} student photos successfully!`, { photoMap });
    } catch (error) { next(error); }
  }
}

export default new StudentController();
