import counsellingService from './counselling.service.js';
import { sendResponse } from '../../utils/apiResponse.js';

class CounsellingController {
  async getSessions(req, res, next) {
    try {
      const filters = {
        studentId: req.query.studentId,
        mentorId: req.query.mentorId,
        semester: req.query.semester,
        category: req.query.category,
        mySessionsOnly: req.query.mySessionsOnly,
        page: req.query.page || 1,
        limit: req.query.limit || 10
      };

      const result = await counsellingService.getSessions(filters, req.user);
      return sendResponse(res, 200, 'Counselling records fetched successfully', result.sessions, {
        total: result.total,
        page: result.page,
        limit: result.limit
      });
    } catch (error) {
      next(error);
    }
  }

  async createSession(req, res, next) {
    try {
      const result = await counsellingService.createSession(req.body, req.user);
      return sendResponse(res, 201, 'Counselling session record created', result);
    } catch (error) {
      next(error);
    }
  }
}

export default new CounsellingController();
