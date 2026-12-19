import { validationResult } from 'express-validator';
import AppError from '../utils/AppError.js';

export const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const formattedErrors = errors.array().map((err) => ({
      field: err.path || err.param,
      message: err.msg
    }));
    return next(new AppError('Validation Error: Please check form input fields.', 422, formattedErrors));
  }
  next();
};
