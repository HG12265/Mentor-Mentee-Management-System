export const ROLES = {
  ADMIN: 'Admin',
  DEPT_HOD: 'Dept HOD',
  DEPT_COORDINATOR: 'Dept Coordinator',
  PSYCHOLOGY_STAFF: 'Psychology Staff',
  MENTOR: 'Mentor',
  STUDENT: 'Student'
};

export const isDeptLeadRole = (role) =>
  role === ROLES.DEPT_HOD || role === ROLES.DEPT_COORDINATOR;

export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  UNPROCESSABLE_ENTITY: 422,
  INTERNAL_SERVER_ERROR: 500
};

export const ERROR_MESSAGES = {
  UNAUTHORIZED: 'Authentication required. Please log in.',
  INVALID_TOKEN: 'Invalid or expired token. Please log in again.',
  FORBIDDEN: 'Access denied. You do not have permission for this resource.',
  NOT_FOUND: 'Requested resource not found.',
  INTERNAL_ERROR: 'An internal server error occurred.',
  VALIDATION_ERROR: 'Input validation failed.'
};
