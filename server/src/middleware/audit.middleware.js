import { logAuditEvent } from '../services/audit.service.js';

export const auditLogger = (actionName, moduleName) => {
  return async (req, res, next) => {
    res.on('finish', () => {
      // Only log mutating actions or successful requests
      if (res.statusCode >= 200 && res.statusCode < 300) {
        const userId = req.user ? req.user.id : null;
        const details = JSON.stringify({
          method: req.method,
          url: req.originalUrl,
          body: req.body ? { ...req.body, password: undefined } : undefined
        });

        logAuditEvent({
          userId,
          action: actionName,
          module: moduleName,
          details,
          req
        }).catch((err) => console.error('Audit Logging Error:', err.message));
      }
    });
    next();
  };
};
