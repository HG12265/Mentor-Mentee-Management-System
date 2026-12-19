import express from 'express';
import achievementController from './achievement.controller.js';
import { submitAchievementValidator, verifyAchievementValidator } from './achievement.validator.js';
import { handleValidationErrors } from '../../middleware/validation.middleware.js';
import { authenticateToken } from '../../middleware/auth.middleware.js';
import { requirePermission, requireRoles } from '../../middleware/permission.middleware.js';
import { upload } from '../../config/multer.config.js';
import { auditLogger } from '../../middleware/audit.middleware.js';
import { ROLES } from '../../constants/constants.js';

const router = express.Router();

router.use(authenticateToken);

// GET /api/v1/achievements/bulk-download (Admin, Dept HOD & Dept Coordinator bulk ZIP download by class/category)
router.get(
  '/bulk-download',
  requireRoles(ROLES.ADMIN, ROLES.DEPT_HOD, ROLES.DEPT_COORDINATOR),
  (req, res, next) => achievementController.bulkDownloadCertificates(req, res, next)
);

// GET /api/v1/achievements
router.get(
  '/',
  (req, res, next) => achievementController.getAchievements(req, res, next)
);

// POST /api/v1/achievements (With file upload)
router.post(
  '/',
  requirePermission('ACHIEVEMENT_SUBMIT'),
  (req, res, next) => { req.uploadCategory = 'achievements'; next(); },
  upload.single('certificate'),
  submitAchievementValidator,
  handleValidationErrors,
  auditLogger('SUBMIT_ACHIEVEMENT', 'ACHIEVEMENTS'),
  (req, res, next) => achievementController.submitAchievement(req, res, next)
);

// PUT /api/v1/achievements/:id/verify
router.put(
  '/:id/verify',
  requirePermission('ACHIEVEMENT_VERIFY'),
  verifyAchievementValidator,
  handleValidationErrors,
  auditLogger('VERIFY_ACHIEVEMENT', 'ACHIEVEMENTS'),
  (req, res, next) => achievementController.verifyAchievement(req, res, next)
);

export default router;
