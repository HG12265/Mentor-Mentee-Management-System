import pool from '../config/db.js';

export const logAuditEvent = async ({ userId, action, module, details, req }) => {
  try {
    const ipAddress = req ? (req.headers['x-forwarded-for'] || req.socket.remoteAddress || '127.0.0.1') : '127.0.0.1';
    const userAgent = req ? req.headers['user-agent'] : 'System';

    await pool.query(
      `INSERT INTO audit_logs (user_id, action, module, details, ip_address, user_agent) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      [userId || null, action, module, details || null, ipAddress, userAgent]
    );
  } catch (error) {
    console.error('Failed to log audit record:', error.message);
  }
};
