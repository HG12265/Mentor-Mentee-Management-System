import express from 'express';
import counsellingController from './counselling.controller.js';
import { createCounsellingValidator } from './counselling.validator.js';
import { handleValidationErrors } from '../../middleware/validation.middleware.js';
import { authenticateToken } from '../../middleware/auth.middleware.js';
import { requirePermission } from '../../middleware/permission.middleware.js';
import { auditLogger } from '../../middleware/audit.middleware.js';

const router = express.Router();

router.use(authenticateToken);

// GET /api/v1/counselling
router.get(
  '/',
  (req, res, next) => counsellingController.getSessions(req, res, next)
);

// POST /api/v1/counselling
router.post(
  '/',
  requirePermission('COUNSELLING_CREATE'),
  createCounsellingValidator,
  handleValidationErrors,
  auditLogger('CREATE_COUNSELLING_SESSION', 'COUNSELLING'),
  (req, res, next) => counsellingController.createSession(req, res, next)
);

export default router;
