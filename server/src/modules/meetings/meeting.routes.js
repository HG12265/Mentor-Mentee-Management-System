import express from 'express';
import meetingController from './meeting.controller.js';
import { authenticateToken } from '../../middleware/auth.middleware.js';
import { auditLogger } from '../../middleware/audit.middleware.js';

const router = express.Router();

router.use(authenticateToken);

// GET /api/v1/meetings
router.get(
  '/',
  (req, res, next) => meetingController.getMeetings(req, res, next)
);

// POST /api/v1/meetings
router.post(
  '/',
  auditLogger('SCHEDULE_MEETING', 'MEETINGS'),
  (req, res, next) => meetingController.createMeeting(req, res, next)
);

// PUT /api/v1/meetings/:id/read
router.put(
  '/:id/read',
  (req, res, next) => meetingController.markAsRead(req, res, next)
);

// DELETE /api/v1/meetings/:id
router.delete(
  '/:id',
  auditLogger('CANCEL_MEETING', 'MEETINGS'),
  (req, res, next) => meetingController.deleteMeeting(req, res, next)
);

export default router;
