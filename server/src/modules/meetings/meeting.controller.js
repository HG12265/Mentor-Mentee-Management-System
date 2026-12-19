import meetingService from './meeting.service.js';
import { sendResponse } from '../../utils/apiResponse.js';

class MeetingController {
  async createMeeting(req, res, next) {
    try {
      const result = await meetingService.createMeeting(req.body, req.user);
      return sendResponse(res, 201, 'Mentee meeting scheduled successfully', result);
    } catch (error) {
      next(error);
    }
  }

  async getMeetings(req, res, next) {
    try {
      const result = await meetingService.getMeetings(req.user, {
        scope: req.query.scope,
        mentorId: req.query.mentorId,
        meetingType: req.query.meetingType
      });
      return sendResponse(res, 200, 'Scheduled meetings fetched successfully', result);
    } catch (error) {
      next(error);
    }
  }

  async deleteMeeting(req, res, next) {
    try {
      await meetingService.deleteMeeting(req.params.id, req.user);
      return sendResponse(res, 200, 'Meeting cancelled successfully');
    } catch (error) {
      next(error);
    }
  }

  async markAsRead(req, res, next) {
    try {
      await meetingService.markAsRead(req.params.id, req.user);
      return sendResponse(res, 200, 'Meeting notification marked as read');
    } catch (error) {
      next(error);
    }
  }
}

export default new MeetingController();
