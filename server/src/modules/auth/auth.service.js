import jwt from 'jsonwebtoken';
import authRepository from './auth.repository.js';
import { comparePassword, hashPassword } from '../../utils/hashUtils.js';
import { JWT_SECRET, JWT_EXPIRES_IN } from '../../config/jwt.js';
import AppError from '../../utils/AppError.js';
import pool from '../../config/db.js';

class AuthService {
  async login(email, password) {
    const user = await authRepository.findUserByEmail(email);

    if (!user) {
      throw new AppError('Invalid email or password.', 401);
    }

    if (user.status !== 'Active') {
      throw new AppError('Your account has been deactivated. Please contact the department administrator.', 403);
    }

    const isMatch = await comparePassword(password, user.password_hash);
    if (!isMatch) {
      throw new AppError('Invalid email or password.', 401);
    }

    // Fetch user profile based on role
    const profile = await authRepository.getUserProfile(user.id, user.role_name);

    // Generate JWT Payload
    const token = jwt.sign(
      {
        userId: user.id,
        email: user.email,
        roleId: user.role_id,
        role: user.role_name,
        departmentId: user.department_id || profile?.department_id || null
      },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );

    return {
      token,
      user: {
        id: user.id,
        email: user.email,
        role: user.role_name,
        profile
      }
    };
  }

  async getAuthenticatedUser(userId, roleName, email) {
    const profile = await authRepository.getUserProfile(userId, roleName);
    return {
      id: userId,
      email,
      role: roleName,
      profile
    };
  }

  async changePassword(userId, currentPassword, newPassword) {
    const [rows] = await pool.query(
      `SELECT id, password_hash FROM users WHERE id = ? AND deleted_at IS NULL`,
      [userId]
    );
    const user = rows[0];
    if (!user) {
      throw new AppError('User account not found.', 404);
    }

    const isMatch = await comparePassword(currentPassword, user.password_hash);
    if (!isMatch) {
      throw new AppError('Current password is incorrect.', 400);
    }

    if (currentPassword === newPassword) {
      throw new AppError('New password must be different from your current password.', 400);
    }

    const newHash = await hashPassword(newPassword);
    await pool.query(
      `UPDATE users SET password_hash = ?, updated_at = NOW() WHERE id = ?`,
      [newHash, userId]
    );

    return true;
  }
}

export default new AuthService();
