import achievementService from './achievement.service.js';
import { sendResponse } from '../../utils/apiResponse.js';
import pool from '../../config/db.js';
import AppError from '../../utils/AppError.js';
import { buildZipBuffer } from '../../utils/zipBuilder.js';
import { ROLES, isDeptLeadRole } from '../../constants/constants.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const UPLOADS_ROOT = path.resolve(__dirname, '../../../uploads');

class AchievementController {
  async getAchievements(req, res, next) {
    try {
      const categories = req.query.categories
        ? String(req.query.categories).split(',').map((c) => c.trim()).filter(Boolean)
        : null;

      const filters = {
        studentId: req.query.studentId,
        mentorId: req.query.mentorId || null,
        scope: req.query.scope,
        category: req.query.category,
        categories,
        status: req.query.status,
        course: req.query.course,
        batchYear: req.query.batchYear,
        semester: req.query.semester,
        page: req.query.page || 1,
        limit: req.query.limit || 10
      };

      const result = await achievementService.getAchievements(filters, req.user);
      return sendResponse(res, 200, 'Student achievements fetched', result.achievements, {
        total: result.total,
        page: result.page,
        limit: result.limit
      });
    } catch (error) {
      next(error);
    }
  }

  async submitAchievement(req, res, next) {
    try {
      const result = await achievementService.submitAchievement(req.body, req.file, req.user);
      return sendResponse(res, 201, 'Achievement submitted for mentor verification', result);
    } catch (error) {
      next(error);
    }
  }

  async verifyAchievement(req, res, next) {
    try {
      const { status } = req.body;
      const result = await achievementService.verifyAchievement(req.params.id, status, req.user);
      return sendResponse(res, 200, `Achievement status updated to ${status}`, result);
    } catch (error) {
      next(error);
    }
  }

  async bulkDownloadCertificates(req, res, next) {
    try {
      const { category, categories, status, course, batchYear, semester, mentorId } = req.query;
      const categoryList = categories
        ? String(categories).split(',').map((c) => c.trim()).filter(Boolean)
        : null;
      let query = `
        SELECT sa.id, sa.title, sa.category, sa.certificate_url,
               s.register_number, s.first_name, s.last_name, s.course, s.batch_year, s.current_semester
        FROM student_achievements sa
        JOIN students s ON sa.student_id = s.id
        ${mentorId ? 'JOIN mentor_assignments ma ON ma.student_id = sa.student_id AND ma.is_active = TRUE' : ''}
        WHERE sa.deleted_at IS NULL
          AND s.deleted_at IS NULL
          AND sa.certificate_url IS NOT NULL
          AND sa.certificate_url != ''
      `;
      const params = [];

      if (mentorId) {
        query += ` AND ma.mentor_id = ?`;
        params.push(parseInt(mentorId, 10));
      }
      if (isDeptLeadRole(req.user.role) && req.user.departmentId) {
        query += ` AND s.department_id = ?`;
        params.push(req.user.departmentId);
      }
      if (category) {
        query += ` AND sa.category = ?`;
        params.push(category);
      } else if (categoryList && categoryList.length > 0) {
        query += ` AND sa.category IN (?)`;
        params.push(categoryList);
      }
      if (status) {
        query += ` AND sa.verification_status = ?`;
        params.push(status);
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

      query += ` ORDER BY s.register_number ASC, sa.id ASC`;
      const [rows] = await pool.query(query, params);

      const zipEntries = [];
      const usedNames = new Map();

      for (const row of rows) {
        const relPath = String(row.certificate_url || '').replace(/^\/+/, '').replace(/^uploads[\\/]/, '');
        const absPath = path.resolve(UPLOADS_ROOT, relPath);
        // Path traversal guard
        if (!absPath.startsWith(UPLOADS_ROOT) || !fs.existsSync(absPath)) {
          continue;
        }

        const ext = path.extname(absPath) || '.pdf';
        const safeBase = `${row.register_number}_${row.first_name || 'Student'}_${row.category || 'Cert'}_${row.title || 'File'}`
          .replace(/[^a-zA-Z0-9_\-]/g, '_')
          .slice(0, 120);

        const count = (usedNames.get(safeBase) || 0) + 1;
        usedNames.set(safeBase, count);
        const entryName = count > 1 ? `${safeBase}_${count}${ext}` : `${safeBase}${ext}`;

        zipEntries.push({
          name: entryName,
          data: fs.readFileSync(absPath)
        });
      }

      if (zipEntries.length === 0) {
        throw new AppError('No uploaded certificate files found for the selected class/filters.', 404);
      }

      const zipBuffer = buildZipBuffer(zipEntries);
      const labelParts = [category || 'All_Certificates', course || null, batchYear || null, semester ? `Sem${semester}` : null].filter(Boolean);
      const fileName = `${labelParts.join('_').replace(/[^a-zA-Z0-9_\-]/g, '_')}.zip`;

      res.setHeader('Content-Type', 'application/zip');
      res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);
      return res.send(zipBuffer);
    } catch (error) {
      next(error);
    }
  }
}

export default new AchievementController();
