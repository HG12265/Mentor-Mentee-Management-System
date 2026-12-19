import { body, param, query } from 'express-validator';

export const createStudentValidator = [
  body('email')
    .trim()
    .notEmpty() // required
    .withMessage('Email address is required')
    .isEmail()
    .withMessage('Provide a valid email address'),
  body('password')
    .optional()
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long'),
  body('registerNumber')
    .trim()
    .notEmpty()
    .withMessage('Register number is required'),
  body('firstName')
    .trim()
    .notEmpty()
    .withMessage('First name is required'),
  body('lastName')
    .optional()
    .trim(),
  body('departmentId')
    .optional()
    .isInt()
    .withMessage('Department ID must be an integer'),
  body('courseId')
    .optional()
    .isInt()
    .withMessage('Course ID must be an integer'),
  body('batchYear')
    .trim()
    .notEmpty()
    .withMessage('Batch year is required (e.g. 2022-2026)'),
  body('currentSemester')
    .isInt({ min: 1, max: 8 })
    .withMessage('Current semester must be between 1 and 8'),
  body('section')
    .optional()
    .trim(),
  body('learnerCategory')
    .optional()
    .isIn(['Normal', 'Slow Learner', 'Advanced Learner'])
    .withMessage('Invalid learner category'),
  body('phone')
    .optional()
    .trim(),
  body('parentPhone')
    .optional()
    .trim(),
  body('fatherName')
    .optional()
    .trim(),
  body('motherName')
    .optional()
    .trim(),
  body('bloodGroup')
    .optional()
    .trim(),
  body('address')
    .optional()
    .trim(),
  body('course')
    .optional()
    .trim(),
  body('academicMarks')
    .optional(),
  body('attendance')
    .optional()
];

export const updateLearnerStatusValidator = [
  param('id')
    .isInt()
    .withMessage('Valid student ID is required'),
  body('learnerCategory')
    .isIn(['Normal', 'Slow Learner', 'Advanced Learner'])
    .withMessage('Learner category must be Normal, Slow Learner, or Advanced Learner'),
  body('learnerNotes')
    .optional()
    .trim()
];
