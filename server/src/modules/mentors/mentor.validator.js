import { body } from 'express-validator';

export const createMentorValidator = [
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email address is required')
    .isEmail()
    .withMessage('Provide a valid email address'),
  body('password')
    .optional()
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters'),
  body('firstName')
    .trim()
    .notEmpty()
    .withMessage('First name is required'),
  body('lastName')
    .optional()
    .trim(),
  body('designation')
    .optional()
    .trim(),
  body('phone')
    .optional()
    .trim()
];

export const assignMenteesValidator = [
  body('mentorId')
    .isInt()
    .withMessage('Valid mentor ID is required'),
  body('studentIds')
    .isArray({ min: 1 })
    .withMessage('Provide an array of student IDs to assign'),
  body('academicYear')
    .trim()
    .notEmpty()
    .withMessage('Academic year is required (e.g. 2025-2026)')
];

export const autoAssignPreviewValidator = [
  body('batchYear')
    .trim()
    .notEmpty()
    .withMessage('Batch year is required'),
  body('mode')
    .isIn(['random', 'sequential'])
    .withMessage('Mode must be either "random" or "sequential"'),
  body('allocations')
    .isArray({ min: 1 })
    .withMessage('Provide at least one mentor allocation row')
];

export const autoAssignExecuteValidator = [
  body('batchYear')
    .trim()
    .notEmpty()
    .withMessage('Batch / Academic year is required'),
  body('academicYear')
    .optional()
    .trim()
];
