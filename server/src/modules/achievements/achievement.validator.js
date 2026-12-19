import { body, param } from 'express-validator';

export const submitAchievementValidator = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Achievement title is required'),
  body('category')
    .isIn(['Technical', 'Sports', 'Cultural', 'Academic', 'Certification', 'Hackathon', 'SWAYAM'])
    .withMessage('Invalid achievement category'),
  body('eventDate')
    .optional()
    .isISO8601()
    .withMessage('Valid event date is required (YYYY-MM-DD)'),
  body('achievementLevel')
    .optional()
    .isIn(['Department', 'College', 'State', 'National', 'International'])
    .withMessage('Invalid achievement level')
];

export const verifyAchievementValidator = [
  param('id')
    .isInt()
    .withMessage('Valid achievement ID is required'),
  body('status')
    .isIn(['Approved', 'Rejected'])
    .withMessage('Verification status must be Approved or Rejected')
];
