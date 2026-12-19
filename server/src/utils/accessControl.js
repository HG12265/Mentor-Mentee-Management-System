import pool from '../config/db.js';
import AppError from './AppError.js';
import { ROLES, isDeptLeadRole } from '../constants/constants.js';

export const getMentorIdByUserId = async (userId) => {
  const [rows] = await pool.query(
    `SELECT id, department_id FROM mentors WHERE user_id = ? AND deleted_at IS NULL`,
    [userId]
  );
  return rows[0] || null;
};

export const getStudentIdByUserId = async (userId) => {
  const [rows] = await pool.query(
    `SELECT id, department_id FROM students WHERE user_id = ? AND deleted_at IS NULL`,
    [userId]
  );
  return rows[0] || null;
};

/**
 * Verifies that `currentUser` is permitted to access/modify the given `studentId`.
 * - Admin: unrestricted
 * - Dept HOD: student must belong to currentUser.departmentId
 * - Mentor: student must be actively assigned to this mentor
 * - Student: student.user_id must equal currentUser.id
 */
export const assertStudentAccess = async (studentId, currentUser) => {
  const [rows] = await pool.query(
    `SELECT s.id, s.user_id, s.department_id, ma.mentor_id AS assigned_mentor_id
     FROM students s
     LEFT JOIN mentor_assignments ma ON s.id = ma.student_id AND ma.is_active = TRUE
     WHERE s.id = ? AND s.deleted_at IS NULL`,
    [studentId]
  );

  const student = rows[0];
  if (!student) {
    throw new AppError('Student record not found.', 404);
  }

  if (currentUser.role === ROLES.ADMIN) {
    return student;
  }

  if (isDeptLeadRole(currentUser.role)) {
    if (!currentUser.departmentId || student.department_id !== currentUser.departmentId) {
      throw new AppError('Access Denied: You can only manage students in your department.', 403);
    }
    return student;
  }

  if (currentUser.role === ROLES.MENTOR) {
    const mentor = await getMentorIdByUserId(currentUser.id);
    if (!mentor || student.assigned_mentor_id !== mentor.id) {
      throw new AppError('Access Denied: You can only access your assigned mentees.', 403);
    }
    return student;
  }

  if (currentUser.role === ROLES.STUDENT) {
    if (student.user_id !== currentUser.id) {
      throw new AppError('Access Denied: You can only access your own student details.', 403);
    }
    return student;
  }

  throw new AppError('Access Denied.', 403);
};
