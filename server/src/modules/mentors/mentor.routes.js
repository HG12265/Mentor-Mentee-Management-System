import express from 'express';
import mentorController from './mentor.controller.js';
import {
  createMentorValidator,
  assignMenteesValidator,
  autoAssignPreviewValidator,
  autoAssignExecuteValidator
} from './mentor.validator.js';
import { handleValidationErrors } from '../../middleware/validation.middleware.js';
import { authenticateToken } from '../../middleware/auth.middleware.js';
import { requirePermission, requireRoles } from '../../middleware/permission.middleware.js';
import { auditLogger } from '../../middleware/audit.middleware.js';
import { ROLES } from '../../constants/constants.js';

const router = express.Router();

router.use(authenticateToken);

// GET /api/v1/mentors
router.get(
  '/',
  requirePermission('MENTOR_VIEW_ALL'),
  (req, res, next) => mentorController.getAllMentors(req, res, next)
);

// GET /api/v1/mentors/auto-assign/context
router.get(
  '/auto-assign/context',
  requirePermission('MENTOR_ASSIGN'),
  (req, res, next) => mentorController.getAutoAssignContext(req, res, next)
);

// POST /api/v1/mentors/auto-assign/preview
router.post(
  '/auto-assign/preview',
  requirePermission('MENTOR_ASSIGN'),
  autoAssignPreviewValidator,
  handleValidationErrors,
  (req, res, next) => mentorController.previewAutoAssign(req, res, next)
);

// POST /api/v1/mentors/auto-assign/execute
router.post(
  '/auto-assign/execute',
  requirePermission('MENTOR_ASSIGN'),
  autoAssignExecuteValidator,
  handleValidationErrors,
  auditLogger('MENTEE_AUTO_ASSIGNMENT', 'MENTORS'),
  (req, res, next) => mentorController.executeAutoAssign(req, res, next)
);

// GET /api/v1/mentors/:id
router.get(
  '/:id',
  requirePermission('MENTOR_VIEW_ALL'),
  (req, res, next) => mentorController.getMentorById(req, res, next)
);

// POST /api/v1/mentors
router.post(
  '/',
  requirePermission('MENTOR_CREATE'),
  createMentorValidator,
  handleValidationErrors,
  auditLogger('MENTOR_CREATE', 'MENTORS'),
  (req, res, next) => mentorController.createMentor(req, res, next)
);

// POST /api/v1/mentors/assign
router.post(
  '/assign',
  requirePermission('MENTOR_ASSIGN'),
  assignMenteesValidator,
  handleValidationErrors,
  auditLogger('MENTEE_ASSIGNMENT', 'MENTORS'),
  (req, res, next) => mentorController.assignMentees(req, res, next)
);

// PUT /api/v1/mentors/:id
router.put(
  '/:id',
  requirePermission('MENTOR_CREATE'),
  auditLogger('UPDATE_MENTOR', 'MENTORS'),
  (req, res, next) => mentorController.updateMentor(req, res, next)
);

// PUT /api/v1/mentors/:id/role (Admin only: assign Mentor / Dept Coordinator / Dept HOD)
router.put(
  '/:id/role',
  requireRoles(ROLES.ADMIN),
  auditLogger('ASSIGN_MENTOR_ROLE', 'MENTORS'),
  (req, res, next) => mentorController.assignDepartmentRole(req, res, next)
);

// DELETE /api/v1/mentors/:id
router.delete(
  '/:id',
  requirePermission('MENTOR_MANAGE'),
  auditLogger('DELETE_MENTOR', 'MENTORS'),
  (req, res, next) => mentorController.deleteMentor(req, res, next)
);

export default router;
