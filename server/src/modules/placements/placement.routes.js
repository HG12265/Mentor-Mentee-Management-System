import express from 'express';
import placementController from './placement.controller.js';
import { createPlacementValidator } from './placement.validator.js';
import { handleValidationErrors } from '../../middleware/validation.middleware.js';
import { authenticateToken } from '../../middleware/auth.middleware.js';
import { requirePermission } from '../../middleware/permission.middleware.js';
import { upload } from '../../config/multer.config.js';
import { auditLogger } from '../../middleware/audit.middleware.js';

const router = express.Router();

router.use(authenticateToken);

// GET /api/v1/placements
router.get(
  '/',
  (req, res, next) => placementController.getPlacements(req, res, next)
);

// POST /api/v1/placements
router.post(
  '/',
  requirePermission('PLACEMENT_SUBMIT'),
  (req, res, next) => { req.uploadCategory = 'placements'; next(); },
  upload.single('offerLetter'),
  createPlacementValidator,
  handleValidationErrors,
  auditLogger('RECORD_PLACEMENT', 'PLACEMENTS'),
  (req, res, next) => placementController.createPlacement(req, res, next)
);

export default router;
