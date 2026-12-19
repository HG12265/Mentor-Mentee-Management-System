import { body } from 'express-validator';

export const createPlacementValidator = [
  body('placementType')
    .isIn(['On-Campus', 'Off-Campus', 'Internship', 'Higher Studies'])
    .withMessage('Invalid placement type'),
  body('companyOrInstitution')
    .trim()
    .notEmpty()
    .withMessage('Company or Institution name is required'),
  body('designation')
    .optional()
    .trim(),
  body('packageLpa')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Package LPA must be a positive number'),
  body('status')
    .optional()
    .isIn(['Selected', 'In-Process', 'Appeared'])
    .withMessage('Invalid placement status')
];
