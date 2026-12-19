import authService from './auth.service.js';
import { sendResponse } from '../../utils/apiResponse.js';

class AuthController {
  async login(req, res, next) {
    try {
      const { email, password } = req.body;
      const result = await authService.login(email, password);
      return sendResponse(res, 200, 'Authentication successful', result);
    } catch (error) {
      next(error);
    }
  }

  async getMe(req, res, next) {
    try {
      const result = await authService.getAuthenticatedUser(
        req.user.id,
        req.user.role,
        req.user.email
      );
      return sendResponse(res, 200, 'Current user profile fetched', result);
    } catch (error) {
      next(error);
    }
  }

  async changePassword(req, res, next) {
    try {
      const { currentPassword, newPassword } = req.body;
      await authService.changePassword(req.user.id, currentPassword, newPassword);
      return sendResponse(res, 200, 'Password updated successfully');
    } catch (error) {
      next(error);
    }
  }
}

export default new AuthController();
