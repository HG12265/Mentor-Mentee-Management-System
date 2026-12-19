import express from 'express';
import authController from './auth.controller.js';
import { loginValidator, changePasswordValidator } from './auth.validator.js';
import { handleValidationErrors } from '../../middleware/validation.middleware.js';
import { authenticateToken } from '../../middleware/auth.middleware.js';
import { auditLogger } from '../../middleware/audit.middleware.js';

const router = express.Router();

// POST /api/v1/auth/login
router.post(
  '/login',
  loginValidator,
  handleValidationErrors,
  auditLogger('USER_LOGIN', 'AUTH'),
  (req, res, next) => authController.login(req, res, next)
);

// GET /api/v1/auth/me
router.get(
  '/me',
  authenticateToken,
  (req, res, next) => authController.getMe(req, res, next)
);

// PUT /api/v1/auth/change-password
router.put(
  '/change-password',
  authenticateToken,
  changePasswordValidator,
  handleValidationErrors,
  auditLogger('USER_CHANGE_PASSWORD', 'AUTH'),
  (req, res, next) => authController.changePassword(req, res, next)
);

export default router;
