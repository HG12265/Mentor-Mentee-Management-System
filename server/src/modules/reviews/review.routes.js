import express from 'express';
import reviewController from './review.controller.js';
import { authenticateToken } from '../../middleware/auth.middleware.js';
import { requireRoles } from '../../middleware/permission.middleware.js';
import { ROLES } from '../../constants/constants.js';

const router = express.Router();

router.use(authenticateToken);

router.get('/', requireRoles(ROLES.ADMIN, ROLES.DEPT_HOD, ROLES.DEPT_COORDINATOR, ROLES.MENTOR), (req, res, next) =>
  reviewController.getReviews(req, res, next)
);

router.post('/', requireRoles(ROLES.ADMIN, ROLES.DEPT_HOD, ROLES.DEPT_COORDINATOR), (req, res, next) =>
  reviewController.createReview(req, res, next)
);

router.get('/:id', requireRoles(ROLES.ADMIN, ROLES.DEPT_HOD, ROLES.DEPT_COORDINATOR, ROLES.MENTOR), (req, res, next) =>
  reviewController.getReviewDetail(req, res, next)
);

router.delete('/:id', requireRoles(ROLES.ADMIN, ROLES.DEPT_HOD, ROLES.DEPT_COORDINATOR), (req, res, next) =>
  reviewController.deleteReview(req, res, next)
);

router.post('/:id/submit', requireRoles(ROLES.MENTOR, ROLES.DEPT_HOD, ROLES.DEPT_COORDINATOR), (req, res, next) =>
  reviewController.submitReview(req, res, next)
);

router.put(
  '/:id/submissions/:submissionId/decide',
  requireRoles(ROLES.DEPT_HOD),
  (req, res, next) => reviewController.decideSubmission(req, res, next)
);

router.get('/:id/pdf', requireRoles(ROLES.ADMIN, ROLES.DEPT_HOD, ROLES.DEPT_COORDINATOR, ROLES.MENTOR), (req, res, next) =>
  reviewController.downloadReviewPdf(req, res, next)
);

export default router;
