import jwt from 'jsonwebtoken';
import { JWT_SECRET } from '../config/jwt.js';
import AppError from '../utils/AppError.js';
import pool from '../config/db.js';

export const authenticateToken = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return next(new AppError('Authentication required. Please provide a valid Bearer token.', 401));
    }

    const token = authHeader.split(' ')[1];
    if (!token) {
      return next(new AppError('Token missing from authorization header.', 401));
    }

    const decoded = jwt.verify(token, JWT_SECRET);

    // Fetch user details from database to verify active status and role
    const [users] = await pool.query(
      `SELECT u.id, u.role_id, u.department_id, u.email, u.status, r.name as role_name 
       FROM users u 
       JOIN roles r ON u.role_id = r.id 
       WHERE u.id = ? AND u.deleted_at IS NULL`,
      [decoded.userId]
    );

    if (!users || users.length === 0) {
      return next(new AppError('User profile associated with this token no longer exists.', 401));
    }

    const user = users[0];
    if (user.status !== 'Active') {
      return next(new AppError('Account is currently inactive. Contact department admin.', 403));
    }

    let departmentId = user.department_id || null;
    if (!departmentId && (user.role_name === 'Mentor' || user.role_name === 'Dept HOD' || user.role_name === 'Dept Coordinator')) {
      const [mRows] = await pool.query('SELECT department_id FROM mentors WHERE user_id = ? AND deleted_at IS NULL', [user.id]);
      if (mRows.length > 0) departmentId = mRows[0].department_id;
    } else if (!departmentId && user.role_name === 'Student') {
      const [sRows] = await pool.query('SELECT department_id FROM students WHERE user_id = ? AND deleted_at IS NULL', [user.id]);
      if (sRows.length > 0) departmentId = sRows[0].department_id;
    }

    req.user = {
      id: user.id,
      email: user.email,
      roleId: user.role_id,
      role: user.role_name,
      departmentId
    };

    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return next(new AppError('Invalid or expired authentication session. Please login again.', 401));
    }
    next(error);
  }
};
