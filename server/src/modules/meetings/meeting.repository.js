import pool from '../../config/db.js';

class MeetingRepository {
  async create({ mentorId, title, meetingType, meetingDate, meetingTime, duration, venueOrLink, agenda, studentIds = [] }) {
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();

      const [result] = await connection.query(
        `INSERT INTO mentor_meetings 
         (mentor_id, title, meeting_type, meeting_date, meeting_time, duration, venue_or_link, agenda) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [mentorId, title, meetingType, meetingDate, meetingTime, duration || '30 mins', venueOrLink, agenda || null]
      );
      const meetingId = result.insertId;

      if (Array.isArray(studentIds) && studentIds.length > 0) {
        const values = studentIds.map((sid) => [meetingId, parseInt(sid)]);
        await connection.query(
          `INSERT IGNORE INTO mentor_meeting_participants (meeting_id, student_id) VALUES ?`,
          [values]
        );
      }

      await connection.commit();
      connection.release();
      return meetingId;
    } catch (error) {
      await connection.rollback();
      connection.release();
      throw error;
    }
  }

  async findByMentor(mentorId) {
    const [rows] = await pool.query(
      `SELECT mm.*, 
              CONCAT(m.first_name, ' ', IFNULL(m.last_name, '')) as mentor_name,
              m.designation as mentor_designation,
              (SELECT COUNT(*) FROM mentor_meeting_participants mmp WHERE mmp.meeting_id = mm.id) as participant_count,
              (SELECT GROUP_CONCAT(CONCAT(s.register_number, ' ', s.first_name) SEPARATOR ', ')
               FROM mentor_meeting_participants mmp
               JOIN students s ON mmp.student_id = s.id
               WHERE mmp.meeting_id = mm.id) as participant_names
       FROM mentor_meetings mm
       JOIN mentors m ON mm.mentor_id = m.id
       WHERE mm.mentor_id = ?
       ORDER BY mm.meeting_date DESC, mm.meeting_time ASC`,
      [mentorId]
    );
    return rows;
  }

  async findForStudent(studentId) {
    const [rows] = await pool.query(
      `SELECT mm.*, 
              CONCAT(m.first_name, ' ', IFNULL(m.last_name, '')) as mentor_name,
              m.designation as mentor_designation,
              m.phone as mentor_phone,
              m.profile_image_url as mentor_photo,
              IFNULL(mmp.is_read, 0) as is_read
       FROM mentor_meetings mm
       JOIN mentors m ON mm.mentor_id = m.id
       LEFT JOIN mentor_meeting_participants mmp ON mmp.meeting_id = mm.id AND mmp.student_id = ?
       WHERE mm.status = 'Scheduled'
         AND (
           mmp.student_id = ?
           OR (
             NOT EXISTS (SELECT 1 FROM mentor_meeting_participants p2 WHERE p2.meeting_id = mm.id)
             AND EXISTS (SELECT 1 FROM mentor_assignments ma WHERE ma.mentor_id = mm.mentor_id AND ma.student_id = ? AND ma.is_active = TRUE)
           )
         )
       ORDER BY mm.meeting_date ASC, mm.meeting_time ASC`,
      [studentId, studentId, studentId]
    );
    return rows;
  }

  async markAsRead(meetingId, studentId) {
    await pool.query(
      `INSERT INTO mentor_meeting_participants (meeting_id, student_id, is_read)
       VALUES (?, ?, 1)
       ON DUPLICATE KEY UPDATE is_read = 1`,
      [meetingId, studentId]
    );
    return true;
  }

  async delete(meetingId, mentorId) {
    const [result] = await pool.query(
      `DELETE FROM mentor_meetings WHERE id = ? AND mentor_id = ?`,
      [meetingId, mentorId]
    );
    return result.affectedRows > 0;
  }
}

export default new MeetingRepository();
