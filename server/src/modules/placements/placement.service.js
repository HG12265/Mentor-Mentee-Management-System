import placementRepository from './placement.repository.js';
import AppError from '../../utils/AppError.js';
import { assertStudentAccess, getMentorIdByUserId, getStudentIdByUserId } from '../../utils/accessControl.js';
import { ROLES, isDeptLeadRole } from '../../constants/constants.js';

class PlacementService {
  async getPlacements(filters, currentUser) {
    let studentId = filters.studentId;
    let mentorId = null;
    let departmentId = null;

    if (currentUser.role === ROLES.STUDENT) {
      const student = await getStudentIdByUserId(currentUser.id);
      if (!student) {
        return { placements: [], total: 0, page: parseInt(filters.page || 1), limit: parseInt(filters.limit || 10) };
      }
      studentId = student.id;
    } else if (currentUser.role === ROLES.MENTOR) {
      const mentor = await getMentorIdByUserId(currentUser.id);
      if (!mentor) {
        return { placements: [], total: 0, page: parseInt(filters.page || 1), limit: parseInt(filters.limit || 10) };
      }
      mentorId = mentor.id;
    } else if (isDeptLeadRole(currentUser.role)) {
      if (filters.mentorId) {
        const requestedMentorId = parseInt(filters.mentorId, 10);
        if (!Number.isNaN(requestedMentorId)) {
          mentorId = requestedMentorId;
        }
        departmentId = currentUser.departmentId;
      } else if (filters.scope === 'mentor') {
        const mentor = await getMentorIdByUserId(currentUser.id);
        if (!mentor) {
          return { placements: [], total: 0, page: parseInt(filters.page || 1), limit: parseInt(filters.limit || 10) };
        }
        mentorId = mentor.id;
      } else {
        departmentId = currentUser.departmentId;
      }
    } else if (currentUser.role === ROLES.ADMIN && filters.mentorId) {
      const requestedMentorId = parseInt(filters.mentorId, 10);
      if (!Number.isNaN(requestedMentorId)) {
        mentorId = requestedMentorId;
      }
    }

    return placementRepository.findAll({ ...filters, studentId, mentorId, departmentId });
  }

  async createPlacement(data, file, currentUser) {
    let studentId = data.studentId;

    if (currentUser.role === ROLES.STUDENT) {
      const student = await getStudentIdByUserId(currentUser.id);
      if (!student) {
        throw new AppError('Student profile record missing for this account.', 400);
      }
      studentId = student.id;
    } else if (studentId) {
      await assertStudentAccess(studentId, currentUser);
    }

    let offerLetterUrl = null;
    if (file) {
      offerLetterUrl = `/uploads/placements/${file.filename}`;
    }

    const placementId = await placementRepository.create({
      ...data,
      studentId,
      offerLetterUrl
    });

    return { id: placementId, ...data, offerLetterUrl };
  }
}

export default new PlacementService();
