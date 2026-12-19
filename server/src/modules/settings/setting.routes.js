import express from 'express';
import settingController from './setting.controller.js';
import { authenticateToken } from '../../middleware/auth.middleware.js';
import { requirePermission } from '../../middleware/permission.middleware.js';
import { auditLogger } from '../../middleware/audit.middleware.js';

const router = express.Router();

router.use(authenticateToken);

// GET /api/v1/settings
router.get(
  '/',
  requirePermission('SETTINGS_MANAGE'),
  (req, res, next) => settingController.getSettings(req, res, next)
);

// PUT /api/v1/settings
router.put(
  '/',
  requirePermission('SETTINGS_MANAGE'),
  auditLogger('UPDATE_SETTINGS', 'SETTINGS'),
  (req, res, next) => settingController.updateSettings(req, res, next)
);

// GET /api/v1/settings/audit-logs
router.get(
  '/audit-logs',
  requirePermission('AUDIT_VIEW'),
  (req, res, next) => settingController.getAuditLogs(req, res, next)
);

export default router;
