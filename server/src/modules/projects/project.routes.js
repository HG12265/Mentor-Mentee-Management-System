import express from 'express';
import projectController from './project.controller.js';
import { authenticateToken } from '../../middleware/auth.middleware.js';
import { requireRoles } from '../../middleware/permission.middleware.js';
import { ROLES } from '../../constants/constants.js';

const router = express.Router();

router.use(authenticateToken);

router.get(
  '/',
  requireRoles(ROLES.ADMIN, ROLES.DEPT_HOD, ROLES.DEPT_COORDINATOR, ROLES.MENTOR, ROLES.STUDENT),
  (req, res, next) => projectController.getProjects(req, res, next)
);

router.post(
  '/',
  requireRoles(ROLES.STUDENT),
  (req, res, next) => projectController.createProject(req, res, next)
);

router.put(
  '/:id/verify',
  requireRoles(ROLES.MENTOR, ROLES.DEPT_HOD, ROLES.DEPT_COORDINATOR),
  (req, res, next) => projectController.verifyProject(req, res, next)
);

router.delete(
  '/:id',
  requireRoles(ROLES.STUDENT),
  (req, res, next) => projectController.deleteProject(req, res, next)
);

export default router;
