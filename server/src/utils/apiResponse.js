/**
  Standardized HTTP API Response Formatter
*/
export const sendResponse = (res, statusCode = 200, message = 'Success', data = null, meta = null) => {
  return res.status(statusCode).json({
    success: statusCode >= 200 && statusCode < 300,
    statusCode,
    message,
    data,
    errors: [],
    meta: meta || undefined
  });
};

export const sendError = (res, statusCode = 500, message = 'Internal Server Error', errors = []) => {
  return res.status(statusCode).json({
    success: false,
    statusCode,
    message,
    data: null,
    errors: Array.isArray(errors) ? errors : [errors]
  });
};
