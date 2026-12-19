import { sendError } from '../utils/apiResponse.js';

export const globalErrorHandler = (err, req, res, next) => {
  err.statusCode = err.statusCode || 500;
  err.message = err.message || 'An unexpected internal server error occurred.';

  console.error(`❌ [Error ${err.statusCode}]: ${err.message}`, err.stack);

  const errorsPayload = err.errors && err.errors.length > 0 
    ? err.errors 
    : [{ message: err.message }];

  return sendError(res, err.statusCode, err.message, errorsPayload);
};
