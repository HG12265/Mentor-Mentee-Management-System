import express from 'express';
import psychologyController from './psychology.controller.js';
import { authenticateToken } from '../../middleware/auth.middleware.js';
import { requireRoles } from '../../middleware/permission.middleware.js';
import { ROLES } from '../../constants/constants.js';

const router = express.Router();

router.use(authenticateToken);

// Psychology Staff Directory
router.get('/staff', (req, res, next) => psychologyController.getStaff(req, res, next));
router.post('/staff', requireRoles(ROLES.ADMIN), (req, res, next) => psychologyController.createStaff(req, res, next));
router.put('/staff/:id', requireRoles(ROLES.ADMIN), (req, res, next) => psychologyController.updateStaff(req, res, next));
router.delete('/staff/:id', requireRoles(ROLES.ADMIN), (req, res, next) => psychologyController.deleteStaff(req, res, next));

// Slot Availability Check
router.get('/availability', (req, res, next) => psychologyController.getAvailability(req, res, next));

// Psychology Counselling Bookings
router.get('/bookings', (req, res, next) => psychologyController.getBookings(req, res, next));
router.post(
  '/bookings',
  requireRoles(ROLES.MENTOR, ROLES.DEPT_HOD, ROLES.DEPT_COORDINATOR),
  (req, res, next) => psychologyController.createBooking(req, res, next)
);
router.put(
  '/bookings/:id/status',
  requireRoles(ROLES.MENTOR, ROLES.DEPT_HOD, ROLES.DEPT_COORDINATOR, ROLES.PSYCHOLOGY_STAFF, ROLES.ADMIN),
  (req, res, next) => psychologyController.updateBookingStatus(req, res, next)
);
router.put(
  '/bookings/:id/remarks',
  requireRoles(ROLES.MENTOR, ROLES.DEPT_HOD, ROLES.DEPT_COORDINATOR, ROLES.PSYCHOLOGY_STAFF, ROLES.ADMIN),
  (req, res, next) => psychologyController.updateBookingRemarks(req, res, next)
);

export default router;
