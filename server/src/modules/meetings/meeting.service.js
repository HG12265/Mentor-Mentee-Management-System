import meetingRepository from './meeting.repository.js';
import pool from '../../config/db.js';
import AppError from '../../utils/AppError.js';
import { ROLES, isDeptLeadRole } from '../../constants/constants.js';

class MeetingService {
  async createMeeting(data, currentUser) {
    if (currentUser.role !== ROLES.MENTOR && !isDeptLeadRole(currentUser.role)) {
      throw new AppError('Only faculty mentors can schedule mentee meetings.', 403);
    }

    const [mentorRows] = await pool.query(
      `SELECT id FROM mentors WHERE user_id = ? AND deleted_at IS NULL`,
      [currentUser.id]
    );

    if (mentorRows.length === 0) {
      throw new AppError('Faculty mentor profile record missing for this account.', 400);
    }

    const mentorId = mentorRows[0].id;

    if (!data.title || !data.meetingDate || !data.meetingTime || !data.venueOrLink) {
      throw new AppError('Meeting title, date, time, and venue/link are required fields.', 400);
    }

    const [assignedRows] = await pool.query(
      `SELECT student_id FROM mentor_assignments WHERE mentor_id = ? AND is_active = TRUE`,
      [mentorId]
    );
    const assignedSet = new Set(assignedRows.map((r) => Number(r.student_id)));

    if (assignedSet.size === 0) {
      throw new AppError('You do not have any assigned mentees to schedule a meeting for.', 400);
    }

    let selectedStudentIds = Array.isArray(data.studentIds)
      ? [...new Set(data.studentIds.map((id) => parseInt(id, 10)).filter(Boolean))]
      : [];

    if (selectedStudentIds.length === 0) {
      // If none explicitly passed, default to all active mentees of this mentor
      selectedStudentIds = [...assignedSet];
    } else {
      const invalidIds = selectedStudentIds.filter((sid) => !assignedSet.has(sid));
      if (invalidIds.length > 0) {
        throw new AppError('You can only schedule meetings for your own assigned mentees.', 403);
      }
    }

    const meetingId = await meetingRepository.create({
      mentorId,
      title: data.title,
      meetingType: data.meetingType || 'Online',
      meetingDate: data.meetingDate,
      meetingTime: data.meetingTime,
      duration: data.duration || '30 mins',
      venueOrLink: data.venueOrLink,
      agenda: data.agenda || '',
      studentIds: selectedStudentIds
    });

    return { id: meetingId, ...data, mentorId, studentIds: selectedStudentIds };
  }

  async markAsRead(meetingId, currentUser) {
    if (currentUser.role !== 'Student') return true;
    const [studentRows] = await pool.query(
      `SELECT id FROM students WHERE user_id = ? AND deleted_at IS NULL`,
      [currentUser.id]
    );
    if (studentRows.length === 0) return false;
    return meetingRepository.markAsRead(meetingId, studentRows[0].id);
  }

  async getMeetings(currentUser, filters = {}) {
    if (currentUser.role === 'Mentor') {
      const [mentorRows] = await pool.query(
        `SELECT id FROM mentors WHERE user_id = ? AND deleted_at IS NULL`,
        [currentUser.id]
      );
      if (mentorRows.length === 0) return [];
      return meetingRepository.findByMentor(mentorRows[0].id);
    } else if (currentUser.role === 'Student') {
      const [studentRows] = await pool.query(
        `SELECT id FROM students WHERE user_id = ? AND deleted_at IS NULL`,
        [currentUser.id]
      );
      if (studentRows.length === 0) return [];
      return meetingRepository.findForStudent(studentRows[0].id);
    } else if (isDeptLeadRole(currentUser.role) && filters.scope === 'mentor') {
      const [mentorRows] = await pool.query(
        `SELECT id FROM mentors WHERE user_id = ? AND deleted_at IS NULL`,
        [currentUser.id]
      );
      if (mentorRows.length === 0) return [];
      return meetingRepository.findByMentor(mentorRows[0].id);
    } else if (isDeptLeadRole(currentUser.role) && currentUser.departmentId) {
      const params = [currentUser.departmentId];
      let sql = `
        SELECT mm.*, CONCAT(m.first_name, ' ', IFNULL(m.last_name, '')) as mentor_name,
               m.designation as mentor_designation,
               m.profile_image_url as mentor_photo,
               (SELECT COUNT(*) FROM mentor_meeting_participants mmp WHERE mmp.meeting_id = mm.id) as participant_count,
               (SELECT GROUP_CONCAT(CONCAT(s.register_number, ' ', s.first_name) SEPARATOR ', ')
                FROM mentor_meeting_participants mmp
                JOIN students s ON mmp.student_id = s.id
                WHERE mmp.meeting_id = mm.id) as participant_names
        FROM mentor_meetings mm
        JOIN mentors m ON mm.mentor_id = m.id
        WHERE m.department_id = ?
      `;
      if (filters.mentorId) {
        sql += ` AND mm.mentor_id = ?`;
        params.push(parseInt(filters.mentorId, 10));
      }
      if (filters.meetingType) {
        sql += ` AND mm.meeting_type = ?`;
        params.push(filters.meetingType);
      }
      sql += ` ORDER BY mm.meeting_date DESC, mm.meeting_time ASC LIMIT 100`;
      const [rows] = await pool.query(sql, params);
      return rows;
    } else {
      // Admin sees all recent scheduled meetings (with optional filters)
      const params = [];
      let sql = `
        SELECT mm.*, CONCAT(m.first_name, ' ', IFNULL(m.last_name, '')) as mentor_name,
               m.designation as mentor_designation,
               m.profile_image_url as mentor_photo,
               (SELECT COUNT(*) FROM mentor_meeting_participants mmp WHERE mmp.meeting_id = mm.id) as participant_count,
               (SELECT GROUP_CONCAT(CONCAT(s.register_number, ' ', s.first_name) SEPARATOR ', ')
                FROM mentor_meeting_participants mmp
                JOIN students s ON mmp.student_id = s.id
                WHERE mmp.meeting_id = mm.id) as participant_names
        FROM mentor_meetings mm
        JOIN mentors m ON mm.mentor_id = m.id
        WHERE 1=1
      `;
      if (filters.mentorId) {
        sql += ` AND mm.mentor_id = ?`;
        params.push(parseInt(filters.mentorId, 10));
      }
      if (filters.meetingType) {
        sql += ` AND mm.meeting_type = ?`;
        params.push(filters.meetingType);
      }
      sql += ` ORDER BY mm.meeting_date DESC, mm.meeting_time ASC LIMIT 100`;
      const [rows] = await pool.query(sql, params);
      return rows;
    }
  }

  async deleteMeeting(meetingId, currentUser) {
    if (currentUser.role !== ROLES.MENTOR && currentUser.role !== ROLES.ADMIN && !isDeptLeadRole(currentUser.role)) {
      throw new AppError('Unauthorized to cancel this meeting.', 403);
    }

    const [mentorRows] = await pool.query(
      `SELECT id FROM mentors WHERE user_id = ? AND deleted_at IS NULL`,
      [currentUser.id]
    );

    const mentorId = mentorRows[0]?.id;

    if (currentUser.role === ROLES.ADMIN) {
      await pool.query(`DELETE FROM mentor_meetings WHERE id = ?`, [meetingId]);
      return true;
    }

    if (isDeptLeadRole(currentUser.role)) {
      const [delRes] = await pool.query(
        `DELETE mm FROM mentor_meetings mm
         JOIN mentors m ON mm.mentor_id = m.id
         WHERE mm.id = ? AND m.department_id = ?`,
        [meetingId, currentUser.departmentId]
      );
      if (delRes.affectedRows === 0) {
        throw new AppError('Meeting not found or unauthorized to delete.', 404);
      }
      return true;
    }

    const deleted = await meetingRepository.delete(meetingId, mentorId);
    if (!deleted) {
      throw new AppError('Meeting not found or unauthorized to delete.', 404);
    }
    return true;
  }
}

export default new MeetingService();
