import express from 'express';
import departmentController from './department.controller.js';
import { authenticateToken } from '../../middleware/auth.middleware.js';
import { requireRoles } from '../../middleware/permission.middleware.js';
import { ROLES } from '../../constants/constants.js';

const router = express.Router();

router.use(authenticateToken);

// GET /api/v1/departments (all authenticated users can read departments & courses for dropdowns/display)
router.get('/', (req, res, next) => departmentController.getAllDepartments(req, res, next));

// Admin only: create / update / delete departments
router.post('/', requireRoles(ROLES.ADMIN), (req, res, next) => departmentController.createDepartment(req, res, next));
router.put('/:id', requireRoles(ROLES.ADMIN), (req, res, next) => departmentController.updateDepartment(req, res, next));
router.delete('/:id', requireRoles(ROLES.ADMIN), (req, res, next) => departmentController.deleteDepartment(req, res, next));

// Admin, Dept HOD, or Dept Coordinator (own dept): add / delete courses inside a department
router.post('/:id/courses', requireRoles(ROLES.ADMIN, ROLES.DEPT_HOD, ROLES.DEPT_COORDINATOR), (req, res, next) => departmentController.addCourse(req, res, next));
router.delete('/:id/courses/:courseId', requireRoles(ROLES.ADMIN, ROLES.DEPT_HOD, ROLES.DEPT_COORDINATOR), (req, res, next) => departmentController.deleteCourse(req, res, next));

export default router;
