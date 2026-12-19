import placementService from './placement.service.js';
import { sendResponse } from '../../utils/apiResponse.js';

class PlacementController {
  async getPlacements(req, res, next) {
    try {
      const filters = {
        studentId: req.query.studentId,
        mentorId: req.query.mentorId || null,
        scope: req.query.scope,
        type: req.query.type,
        status: req.query.status,
        page: req.query.page || 1,
        limit: req.query.limit || 10
      };

      const result = await placementService.getPlacements(filters, req.user);
      return sendResponse(res, 200, 'Placement & internship records fetched', result.placements, {
        total: result.total,
        page: result.page,
        limit: result.limit
      });
    } catch (error) {
      next(error);
    }
  }

  async createPlacement(req, res, next) {
    try {
      const result = await placementService.createPlacement(req.body, req.file, req.user);
      return sendResponse(res, 201, 'Placement offer recorded successfully', result);
    } catch (error) {
      next(error);
    }
  }
}

export default new PlacementController();
