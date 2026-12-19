import mentorService from './mentor.service.js';
import { sendResponse } from '../../utils/apiResponse.js';

class MentorController {
  async getAllMentors(req, res, next) {
    try {
      const filters = {
        search: req.query.search,
        page: req.query.page || 1,
        limit: req.query.limit || 10
      };

      const result = await mentorService.getMentors(filters, req.user);
      return sendResponse(res, 200, 'Faculty mentors fetched successfully', result.mentors, {
        total: result.total,
        page: result.page,
        limit: result.limit
      });
    } catch (error) {
      next(error);
    }
  }

  async getMentorById(req, res, next) {
    try {
      const result = await mentorService.getMentorById(req.params.id, req.user);
      return sendResponse(res, 200, 'Mentor profile fetched', result);
    } catch (error) {
      next(error);
    }
  }

  async createMentor(req, res, next) {
    try {
      const result = await mentorService.createMentor(req.body, req.user);
      return sendResponse(res, 201, 'Faculty mentor account created', result);
    } catch (error) {
      next(error);
    }
  }

  async assignMentees(req, res, next) {
    try {
      const { mentorId, studentIds, academicYear } = req.body;
      const result = await mentorService.assignMentees(mentorId, studentIds, academicYear, req.user);
      return sendResponse(res, 200, 'Mentees assigned to faculty mentor successfully', result);
    } catch (error) {
      next(error);
    }
  }

  async updateMentor(req, res, next) {
    try {
      await mentorService.updateMentor(req.params.id, req.body, req.user);
      return sendResponse(res, 200, 'Faculty mentor profile updated successfully');
    } catch (error) {
      next(error);
    }
  }

  async assignDepartmentRole(req, res, next) {
    try {
      const result = await mentorService.assignDepartmentRole(req.params.id, req.body.deptRole, req.user);
      return sendResponse(res, 200, `Faculty role updated to ${result.deptRole}`, result);
    } catch (error) {
      next(error);
    }
  }

  async deleteMentor(req, res, next) {
    try {
      await mentorService.deleteMentor(req.params.id, req.user);
      return sendResponse(res, 200, 'Faculty mentor record deleted successfully');
    } catch (error) {
      next(error);
    }
  }

  async getAutoAssignContext(req, res, next) {
    try {
      const result = await mentorService.getAutoAssignContext(
        { batchYear: req.query.batchYear, departmentId: req.query.departmentId },
        req.user
      );
      return sendResponse(res, 200, 'Auto-assign context fetched successfully', result);
    } catch (error) {
      next(error);
    }
  }

  async previewAutoAssign(req, res, next) {
    try {
      const result = await mentorService.buildAutoAssignPlan(req.body, req.user);
      return sendResponse(res, 200, 'Auto-assignment preview generated', result);
    } catch (error) {
      next(error);
    }
  }

  async executeAutoAssign(req, res, next) {
    try {
      const result = await mentorService.executeAutoAssign(req.body, req.user);
      return sendResponse(
        res,
        200,
        `Successfully assigned ${result.assignedCount} mentees across ${result.mentorCount} mentor(s)`,
        result
      );
    } catch (error) {
      next(error);
    }
  }
}

export default new MentorController();
