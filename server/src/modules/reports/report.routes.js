import express from 'express';
import reportController from './report.controller.js';
import { authenticateToken } from '../../middleware/auth.middleware.js';
import { requirePermission } from '../../middleware/permission.middleware.js';
import { auditLogger } from '../../middleware/audit.middleware.js';

const router = express.Router();

// ─── Public Unauthenticated Routes ──────────────────────────────────────
router.get('/public-stats', (req, res, next) => reportController.getPublicStats(req, res, next));

router.use(authenticateToken);

// ─── Real-Time Live Dashboard Stats ────────────────────────────────────
router.get('/dashboard-stats', (req, res, next) => reportController.getDashboardStats(req, res, next));

// ─── PDF Download ───────────────────────────────────────────────────────
// GET /api/v1/reports/mentee-pdf/:id
router.get(
  '/mentee-pdf/:id',
  requirePermission('REPORTS_GENERATE_MENTEE'),
  auditLogger('GENERATE_MENTEE_PDF', 'REPORTS'),
  (req, res, next) => reportController.downloadMenteePdf(req, res, next)
);

// ─── Department Summary ─────────────────────────────────────────────────
// GET /api/v1/reports/summary
router.get(
  '/summary',
  requirePermission('REPORTS_GENERATE'),
  (req, res, next) => reportController.getDepartmentSummary(req, res, next)
);

// ─── Overall Cumulative Report (Admin, Dept HOD, Dept Coordinator) ──────
// GET /api/v1/reports/cumulative
router.get(
  '/cumulative',
  requirePermission('REPORTS_GENERATE_DEPT'),
  (req, res, next) => reportController.getCumulativeReport(req, res, next)
);

// GET /api/v1/reports/cumulative-pdf
router.get(
  '/cumulative-pdf',
  requirePermission('REPORTS_GENERATE_DEPT'),
  auditLogger('GENERATE_CUMULATIVE_PDF', 'REPORTS'),
  (req, res, next) => reportController.downloadCumulativePdf(req, res, next)
);

// ─── Academic Marks (per student) ──────────────────────────────────────
// GET /api/v1/reports/academic/:studentId
router.get(
  '/academic/:studentId',
  requirePermission('REPORTS_GENERATE'),
  (req, res, next) => reportController.getAcademicMarks(req, res, next)
);
// GET /api/v1/reports/academic/:studentId/subjects
router.get(
  '/academic/:studentId/subjects',
  requirePermission('REPORTS_GENERATE'),
  (req, res, next) => reportController.getSubjectMarks(req, res, next)
);
// POST /api/v1/reports/academic/:studentId
router.post(
  '/academic/:studentId',
  requirePermission('ACADEMIC_MARKS_EDIT'),
  auditLogger('UPSERT_ACADEMIC_MARKS', 'REPORTS'),
  (req, res, next) => reportController.upsertAcademicMarks(req, res, next)
);
// POST /api/v1/reports/galley-upload
router.post(
  '/galley-upload',
  requirePermission('GALLEY_UPLOAD'),
  auditLogger('GALLEY_MARKS_UPLOAD', 'REPORTS'),
  (req, res, next) => reportController.uploadGalleyMarks(req, res, next)
);

// ─── Attendance (per student) ───────────────────────────────────────────
// GET /api/v1/reports/attendance/:studentId
router.get(
  '/attendance/:studentId',
  requirePermission('REPORTS_GENERATE'),
  (req, res, next) => reportController.getAttendance(req, res, next)
);
// POST /api/v1/reports/attendance/:studentId
router.post(
  '/attendance/:studentId',
  requirePermission('ATTENDANCE_EDIT'),
  auditLogger('UPSERT_ATTENDANCE', 'REPORTS'),
  (req, res, next) => reportController.upsertAttendance(req, res, next)
);

// ─── Mentor Observations (per student) ─────────────────────────────────
// GET /api/v1/reports/observations/:studentId
router.get(
  '/observations/:studentId',
  requirePermission('REPORTS_GENERATE'),
  (req, res, next) => reportController.getObservations(req, res, next)
);
// POST /api/v1/reports/observations/:studentId
router.post(
  '/observations/:studentId',
  requirePermission('COUNSELLING_CREATE'),
  auditLogger('UPSERT_OBSERVATION', 'REPORTS'),
  (req, res, next) => reportController.upsertObservation(req, res, next)
);

// DELETE /api/v1/reports/observations/item/:id
router.delete(
  '/observations/item/:id',
  requirePermission('COUNSELLING_CREATE'),
  auditLogger('DELETE_OBSERVATION', 'REPORTS'),
  (req, res, next) => reportController.deleteObservation(req, res, next)
);

export default router;
