import { body } from 'express-validator';

export const createCounsellingValidator = [
  body('studentId')
    .isInt()
    .withMessage('Valid student ID is required'),
  body('semester')
    .isInt({ min: 1, max: 8 })
    .withMessage('Semester must be an integer between 1 and 8'),
  body('sessionDate')
    .isISO8601()
    .withMessage('Valid session date is required (YYYY-MM-DD)'),
  body('category')
    .optional()
    .isIn(['Academic', 'Attendance', 'Career', 'Personal', 'Disciplinary'])
    .withMessage('Invalid counselling category'),
  body('discussionSummary')
    .trim()
    .notEmpty()
    .withMessage('Discussion summary is required'),
  body('actionPlan')
    .optional()
    .trim(),
  body('mentorRemarks')
    .optional()
    .trim()
];
