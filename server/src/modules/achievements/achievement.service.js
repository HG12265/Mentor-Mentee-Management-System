import achievementRepository from './achievement.repository.js';
import pool from '../../config/db.js';
import AppError from '../../utils/AppError.js';
import { assertStudentAccess, getMentorIdByUserId, getStudentIdByUserId } from '../../utils/accessControl.js';
import { ROLES, isDeptLeadRole } from '../../constants/constants.js';

class AchievementService {
  async getAchievements(filters, currentUser) {
    let studentId = filters.studentId;
    let mentorId = null;
    let departmentId = null;

    if (currentUser.role === ROLES.STUDENT) {
      const student = await getStudentIdByUserId(currentUser.id);
      if (!student) {
        return { achievements: [], total: 0, page: parseInt(filters.page || 1), limit: parseInt(filters.limit || 10) };
      }
      studentId = student.id;
    } else if (currentUser.role === ROLES.MENTOR) {
      const mentor = await getMentorIdByUserId(currentUser.id);
      if (!mentor) {
        return { achievements: [], total: 0, page: parseInt(filters.page || 1), limit: parseInt(filters.limit || 10) };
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
          return { achievements: [], total: 0, page: parseInt(filters.page || 1), limit: parseInt(filters.limit || 10) };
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

    return achievementRepository.findAll({ ...filters, studentId, mentorId, departmentId });
  }

  async submitAchievement(data, file, currentUser) {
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

    let certificateUrl = null;
    if (file) {
      certificateUrl = `/uploads/achievements/${file.filename}`;
    }

    const achievementId = await achievementRepository.create({
      ...data,
      studentId,
      certificateUrl
    });

    return { id: achievementId, ...data, certificateUrl };
  }

  async verifyAchievement(achievementId, status, currentUser) {
    const [achRows] = await pool.query(
      `SELECT student_id FROM student_achievements WHERE id = ? AND deleted_at IS NULL`,
      [achievementId]
    );
    if (!achRows.length) {
      throw new AppError('Achievement record not found.', 404);
    }
    await assertStudentAccess(achRows[0].student_id, currentUser);

    let mentorId = null;
    if (currentUser.role === ROLES.MENTOR || isDeptLeadRole(currentUser.role)) {
      const mentor = await getMentorIdByUserId(currentUser.id);
      if (mentor) mentorId = mentor.id;
    }

    await achievementRepository.updateVerification(achievementId, status, mentorId);
    return { id: achievementId, verificationStatus: status, verifiedBy: mentorId };
  }
}

export default new AchievementService();
