import counsellingRepository from './counselling.repository.js';
import AppError from '../../utils/AppError.js';
import { assertStudentAccess, getMentorIdByUserId, getStudentIdByUserId } from '../../utils/accessControl.js';
import { ROLES, isDeptLeadRole } from '../../constants/constants.js';

class CounsellingService {
  async getSessions(filters, currentUser) {
    let studentId = filters.studentId;
    let mentorId = filters.mentorId;
    let departmentId = null;

    if (currentUser.role === ROLES.STUDENT) {
      const student = await getStudentIdByUserId(currentUser.id);
      if (!student) {
        return { sessions: [], total: 0, page: parseInt(filters.page || 1), limit: parseInt(filters.limit || 10) };
      }
      studentId = student.id;
    } else if (currentUser.role === ROLES.MENTOR) {
      const mentor = await getMentorIdByUserId(currentUser.id);
      if (!mentor) {
        return { sessions: [], total: 0, page: parseInt(filters.page || 1), limit: parseInt(filters.limit || 10) };
      }
      mentorId = mentor.id;
    } else if (isDeptLeadRole(currentUser.role)) {
      if (filters.scope === 'mentor') {
        const mentor = await getMentorIdByUserId(currentUser.id);
        if (!mentor) {
          return { sessions: [], total: 0, page: parseInt(filters.page || 1), limit: parseInt(filters.limit || 10) };
        }
        mentorId = mentor.id;
      } else {
        departmentId = currentUser.departmentId;
      }
    }

    return counsellingRepository.findAll({ ...filters, studentId, mentorId, departmentId });
  }

  async createSession(sessionData, currentUser) {
    await assertStudentAccess(sessionData.studentId, currentUser);

    let mentorId = sessionData.mentorId;

    if (currentUser.role === ROLES.MENTOR || isDeptLeadRole(currentUser.role)) {
      const mentor = await getMentorIdByUserId(currentUser.id);
      if (mentor) {
        mentorId = mentor.id;
      } else if (currentUser.role === ROLES.MENTOR) {
        throw new AppError('Faculty mentor profile not found for this account.', 400);
      }
    }

    const sessionId = await counsellingRepository.createSession({ ...sessionData, mentorId });
    return { id: sessionId, ...sessionData, mentorId };
  }
}

export default new CounsellingService();
