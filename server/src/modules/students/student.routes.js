import express from 'express';
import studentController from './student.controller.js';
import { createStudentValidator, updateLearnerStatusValidator } from './student.validator.js';
import { handleValidationErrors } from '../../middleware/validation.middleware.js';
import { authenticateToken } from '../../middleware/auth.middleware.js';
import { requirePermission } from '../../middleware/permission.middleware.js';
import { auditLogger } from '../../middleware/audit.middleware.js';

import multer from 'multer';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.resolve(__dirname, '../../../uploads/avatars');
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const name = path.basename(file.originalname, ext).replace(/[^a-zA-Z0-9_\-]/g, '_');
    cb(null, `${Date.now()}_${name}${ext}`);
  }
});

const upload = multer({ storage });

const router = express.Router();

// All routes require authenticated JWT
router.use(authenticateToken);

// POST /api/v1/students/upload-avatar
router.post(
  '/upload-avatar',
  upload.single('file'),
  (req, res, next) => studentController.uploadAvatar(req, res, next)
);

// POST /api/v1/students/bulk-upload-photos
router.post(
  '/bulk-upload-photos',
  requirePermission('STUDENT_CREATE'),
  upload.array('photos', 200),
  (req, res, next) => studentController.bulkUploadPhotos(req, res, next)
);

// GET /api/v1/students/change-logs/all
router.get(
  '/change-logs/all',
  requirePermission('AUDIT_VIEW'),
  (req, res, next) => studentController.getAllStudentChangeLogs(req, res, next)
);

// GET /api/v1/students
router.get(
  '/',
  requirePermission('STUDENT_VIEW_ALL'),
  (req, res, next) => studentController.getAllStudents(req, res, next)
);

// GET /api/v1/students/:id/change-logs
router.get(
  '/:id/change-logs',
  requirePermission('AUDIT_VIEW'),
  (req, res, next) => studentController.getStudentChangeLogs(req, res, next)
);

// GET /api/v1/students/:id
router.get(
  '/:id',
  (req, res, next) => studentController.getStudentById(req, res, next)
);

// POST /api/v1/students
router.post(
  '/',
  requirePermission('STUDENT_CREATE'),
  createStudentValidator,
  handleValidationErrors,
  auditLogger('STUDENT_CREATE', 'STUDENTS'),
  (req, res, next) => studentController.createStudent(req, res, next)
);

// POST /api/v1/students/bulk-import
router.post(
  '/bulk-import',
  requirePermission('STUDENT_CREATE'),
  auditLogger('STUDENT_BULK_IMPORT', 'STUDENTS'),
  (req, res, next) => studentController.bulkCreateStudents(req, res, next)
);

// PUT /api/v1/students/:id/learner-status
router.put(
  '/:id/learner-status',
  requirePermission('STUDENT_LEARNER_STATUS_UPDATE'),
  updateLearnerStatusValidator,
  handleValidationErrors,
  auditLogger('UPDATE_LEARNER_STATUS', 'STUDENTS'),
  (req, res, next) => studentController.updateLearnerStatus(req, res, next)
);

// PUT /api/v1/students/:id/personal
router.put(
  '/:id/personal',
  requirePermission('STUDENT_UPDATE'),
  auditLogger('UPDATE_PERSONAL_DETAILS', 'STUDENTS'),
  (req, res, next) => studentController.updatePersonalDetails(req, res, next)
);

// DELETE /api/v1/students/:id
router.delete(
  '/:id',
  requirePermission('STUDENT_DELETE'),
  auditLogger('STUDENT_DELETE', 'STUDENTS'),
  (req, res, next) => studentController.deleteStudent(req, res, next)
);

export default router;
