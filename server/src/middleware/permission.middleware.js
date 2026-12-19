import { hasPermission } from '../config/permissions.config.js';
import AppError from '../utils/AppError.js';

export const requirePermission = (permissionKey) => {
  return (req, res, next) => {
    if (!req.user || !req.user.role) {
      return next(new AppError('User session context missing.', 401));
    }

    const permitted = hasPermission(req.user.role, permissionKey);
    if (!permitted) {
      return next(new AppError(`Access Denied: Required permission '${permissionKey}' is missing.`, 403));
    }

    next();
  };
};

export const requireRoles = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user || !req.user.role) {
      return next(new AppError('User session context missing.', 401));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(new AppError(`Access Denied: Required role '${allowedRoles.join(' or ')}' missing.`, 403));
    }

    next();
  };
};
