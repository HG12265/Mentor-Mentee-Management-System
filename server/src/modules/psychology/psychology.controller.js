import pool from '../../config/db.js';
import { sendResponse } from '../../utils/apiResponse.js';
import AppError from '../../utils/AppError.js';
import { assertStudentAccess, getMentorIdByUserId, getStudentIdByUserId } from '../../utils/accessControl.js';
import { logStudentChange } from '../../services/studentAudit.service.js';
import { hashPassword } from '../../utils/hashUtils.js';
import { ROLES, isDeptLeadRole } from '../../constants/constants.js';

const getPsychStaffByUserId = async (userId) => {
  const [rows] = await pool.query(
    `SELECT * FROM psychology_staff WHERE user_id = ? AND deleted_at IS NULL LIMIT 1`,
    [userId]
  );
  return rows[0] || null;
};

const getPsychRoleId = async () => {
  const [rows] = await pool.query(`SELECT id FROM roles WHERE name = ? LIMIT 1`, [ROLES.PSYCHOLOGY_STAFF]);
  if (rows.length > 0) return rows[0].id;
  const [ins] = await pool.query(
    `INSERT INTO roles (name, description) VALUES (?, ?)`,
    [ROLES.PSYCHOLOGY_STAFF, 'Psychology Counsellor - Reviews counselling requests, approves/rejects, and records student remarks']
  );
  return ins.insertId;
};

class PsychologyController {
  async getStaff(req, res, next) {
    try {
      const onlyActive = req.user.role !== ROLES.ADMIN;
      const [rows] = await pool.query(
        `SELECT ps.*, u.email AS login_email, u.status AS login_status
         FROM psychology_staff ps
         LEFT JOIN users u ON ps.user_id = u.id
         WHERE ps.deleted_at IS NULL ${onlyActive ? "AND ps.status = 'Active'" : ''}
         ORDER BY ps.name ASC`
      );
      return sendResponse(res, 200, 'Psychology faculty members fetched', rows);
    } catch (error) {
      next(error);
    }
  }

  async createStaff(req, res, next) {
    try {
      const name = String(req.body.name || '').trim();
      if (!name) {
        throw new AppError('Faculty name is required.', 400);
      }
      const { email, phone, designation, specialization, password } = req.body;
      const cleanEmail = email ? String(email).trim() : null;

      let userId = null;
      const connection = await pool.getConnection();
      try {
        await connection.beginTransaction();

        if (cleanEmail) {
          const [existing] = await connection.query(
            `SELECT id FROM users WHERE email = ? AND deleted_at IS NULL LIMIT 1`,
            [cleanEmail]
          );
          if (existing.length > 0) {
            throw new AppError('A user account with this email already exists.', 400);
          }
          const psychRoleId = await getPsychRoleId();
          const passHash = await hashPassword(password || 'psych123');
          const [userRes] = await connection.query(
            `INSERT INTO users (role_id, department_id, email, password_hash, status) VALUES (?, NULL, ?, ?, 'Active')`,
            [psychRoleId, cleanEmail, passHash]
          );
          userId = userRes.insertId;
        }

        const [result] = await connection.query(
          `INSERT INTO psychology_staff (user_id, name, email, phone, designation, specialization, status)
           VALUES (?, ?, ?, ?, ?, ?, 'Active')`,
          [userId, name, cleanEmail, phone || null, designation || 'Psychology Counsellor', specialization || null]
        );

        await connection.commit();
        connection.release();

        return sendResponse(res, 201, 'Psychology faculty member added successfully', {
          id: result.insertId,
          userId,
          name,
          email: cleanEmail,
          phone,
          designation: designation || 'Psychology Counsellor',
          specialization,
          loginCreated: Boolean(userId)
        });
      } catch (err) {
        await connection.rollback();
        connection.release();
        throw err;
      }
    } catch (error) {
      next(error);
    }
  }

  async updateStaff(req, res, next) {
    try {
      const { id } = req.params;
      const { name, email, phone, designation, specialization, status } = req.body;
      const [result] = await pool.query(
        `UPDATE psychology_staff
         SET name = IFNULL(?, name),
             email = IFNULL(?, email),
             phone = IFNULL(?, phone),
             designation = IFNULL(?, designation),
             specialization = IFNULL(?, specialization),
             status = IFNULL(?, status),
             updated_at = NOW()
         WHERE id = ? AND deleted_at IS NULL`,
        [name || null, email || null, phone || null, designation || null, specialization || null, status || null, id]
      );
      if (result.affectedRows === 0) {
        throw new AppError('Psychology faculty member not found.', 404);
      }
      return sendResponse(res, 200, 'Psychology faculty member updated');
    } catch (error) {
      next(error);
    }
  }

  async deleteStaff(req, res, next) {
    try {
      const [result] = await pool.query(
        `UPDATE psychology_staff SET status = 'Inactive', deleted_at = NOW() WHERE id = ? AND deleted_at IS NULL`,
        [req.params.id]
      );
      if (result.affectedRows === 0) {
        throw new AppError('Psychology faculty member not found.', 404);
      }
      return sendResponse(res, 200, 'Psychology faculty member removed');
    } catch (error) {
      next(error);
    }
  }

  async getAvailability(req, res, next) {
    try {
      const { staffId, date } = req.query;
      if (!staffId || !date) {
        throw new AppError('staffId and date query parameters are required.', 400);
      }
      const [rows] = await pool.query(
        `SELECT time_slot
         FROM psychology_bookings
         WHERE psychology_staff_id = ? AND booking_date = ? AND status NOT IN ('Cancelled', 'Rejected')`,
        [staffId, date]
      );
      return sendResponse(res, 200, 'Booked time slots fetched', rows.map((r) => r.time_slot));
    } catch (error) {
      next(error);
    }
  }

  async getBookings(req, res, next) {
    try {
      let query = `
        SELECT pb.*,
               ps.name AS staff_name, ps.designation AS staff_designation, ps.specialization AS staff_specialization,
               s.register_number, s.first_name AS student_first_name, s.last_name AS student_last_name, s.department_id,
               CONCAT(m.first_name, ' ', IFNULL(m.last_name, '')) AS mentor_name
        FROM psychology_bookings pb
        JOIN psychology_staff ps ON pb.psychology_staff_id = ps.id
        JOIN students s ON pb.student_id = s.id
        LEFT JOIN mentors m ON pb.mentor_id = m.id
        WHERE s.deleted_at IS NULL
      `;
      const params = [];

      if (req.user.role === ROLES.STUDENT) {
        const student = await getStudentIdByUserId(req.user.id);
        if (!student) return sendResponse(res, 200, 'Psychology bookings fetched', []);
        query += ` AND pb.student_id = ?`;
        params.push(student.id);
      } else if (req.user.role === ROLES.PSYCHOLOGY_STAFF) {
        const staff = await getPsychStaffByUserId(req.user.id);
        if (!staff) return sendResponse(res, 200, 'Psychology bookings fetched', []);
        query += ` AND pb.psychology_staff_id = ?`;
        params.push(staff.id);
      } else if (req.user.role === ROLES.MENTOR || (isDeptLeadRole(req.user.role) && req.query.scope === 'mentor')) {
        const mentor = await getMentorIdByUserId(req.user.id);
        if (!mentor) return sendResponse(res, 200, 'Psychology bookings fetched', []);
        query += ` AND (pb.mentor_id = ? OR pb.student_id IN (SELECT student_id FROM mentor_assignments WHERE mentor_id = ? AND is_active = TRUE))`;
        params.push(mentor.id, mentor.id);
      } else if (isDeptLeadRole(req.user.role) && req.user.departmentId) {
        query += ` AND s.department_id = ?`;
        params.push(req.user.departmentId);
      }

      query += ` ORDER BY pb.booking_date DESC, pb.id DESC`;
      const [rows] = await pool.query(query, params);
      return sendResponse(res, 200, 'Psychology counselling bookings fetched', rows);
    } catch (error) {
      next(error);
    }
  }

  async createBooking(req, res, next) {
    try {
      const { psychologyStaffId, studentId, bookingDate, timeSlot, reason } = req.body;
      if (!psychologyStaffId || !studentId || !bookingDate || !timeSlot) {
        throw new AppError('Psychology staff, student, date, and time slot are required.', 400);
      }

      await assertStudentAccess(studentId, req.user);

      const [[staff]] = await pool.query(
        `SELECT id, name FROM psychology_staff WHERE id = ? AND status = 'Active' AND deleted_at IS NULL`,
        [psychologyStaffId]
      );
      if (!staff) {
        throw new AppError('Selected psychology faculty member is not available.', 404);
      }

      // Conflict check: is this staff already booked at this date + time slot?
      const [conflicts] = await pool.query(
        `SELECT id FROM psychology_bookings
         WHERE psychology_staff_id = ? AND booking_date = ? AND time_slot = ? AND status NOT IN ('Cancelled', 'Rejected')`,
        [psychologyStaffId, bookingDate, timeSlot]
      );
      if (conflicts.length > 0) {
        throw new AppError('Schedule booked: This psychology faculty member is already booked at the selected date and time slot.', 409);
      }

      const mentor = await getMentorIdByUserId(req.user.id);
      const mentorId = mentor ? mentor.id : null;

      const [result] = await pool.query(
        `INSERT INTO psychology_bookings (psychology_staff_id, student_id, mentor_id, booking_date, time_slot, reason, status)
         VALUES (?, ?, ?, ?, ?, ?, 'Pending')`,
        [psychologyStaffId, studentId, mentorId, bookingDate, timeSlot, reason || null]
      );

      await logStudentChange({
        studentId,
        currentUser: req.user,
        changeType: 'ASSIGN_PSYCHOLOGY_COUNSELLING',
        newData: { staff: staff.name, booking_date: bookingDate, time_slot: timeSlot },
        summary: `Requested psychology counselling with ${staff.name} on ${bookingDate} (${timeSlot})`
      });

      return sendResponse(res, 201, `Psychology counselling request sent to ${staff.name}`, {
        id: result.insertId,
        psychologyStaffId,
        studentId,
        bookingDate,
        timeSlot,
        status: 'Pending'
      });
    } catch (error) {
      next(error);
    }
  }

  async updateBookingStatus(req, res, next) {
    try {
      const { id } = req.params;
      const { status, remarks } = req.body;
      if (!['Pending', 'Scheduled', 'Approved', 'Rejected', 'Completed', 'Cancelled'].includes(status)) {
        throw new AppError('Invalid booking status.', 400);
      }

      const [[booking]] = await pool.query(`SELECT * FROM psychology_bookings WHERE id = ?`, [id]);
      if (!booking) {
        throw new AppError('Booking not found.', 404);
      }

      if (req.user.role === ROLES.PSYCHOLOGY_STAFF) {
        const staff = await getPsychStaffByUserId(req.user.id);
        if (!staff || booking.psychology_staff_id !== staff.id) {
          throw new AppError('Access Denied: You can only manage counselling requests assigned to you.', 403);
        }
      } else {
        await assertStudentAccess(booking.student_id, req.user);
      }

      const cleanRemarks = remarks !== undefined ? (String(remarks).trim() || null) : undefined;
      if (cleanRemarks !== undefined) {
        await pool.query(
          `UPDATE psychology_bookings SET status = ?, remarks = ?, updated_at = NOW() WHERE id = ?`,
          [status, cleanRemarks, id]
        );
      } else {
        await pool.query(
          `UPDATE psychology_bookings SET status = ?, updated_at = NOW() WHERE id = ?`,
          [status, id]
        );
      }

      if (cleanRemarks !== undefined && String(booking.remarks || '') !== String(cleanRemarks || '')) {
        await logStudentChange({
          studentId: booking.student_id,
          currentUser: req.user,
          changeType: 'UPDATE_PSYCHOLOGY_REMARKS',
          oldData: { remarks: booking.remarks || null },
          newData: { remarks: cleanRemarks },
          fieldMap: { psychology_remarks: 'remarks' },
          summary: `Updated psychology counselling remarks (${status})`
        });
      }

      return sendResponse(res, 200, `Booking marked as ${status}`);
    } catch (error) {
      next(error);
    }
  }

  async updateBookingRemarks(req, res, next) {
    try {
      const { id } = req.params;
      const { remarks, markCompleted } = req.body;
      const cleanRemarks = String(remarks ?? '').trim();

      if (!cleanRemarks) {
        throw new AppError('Please enter remarks for the student.', 400);
      }

      const [[booking]] = await pool.query(`SELECT * FROM psychology_bookings WHERE id = ?`, [id]);
      if (!booking) {
        throw new AppError('Booking not found.', 404);
      }

      if (req.user.role === ROLES.PSYCHOLOGY_STAFF) {
        const staff = await getPsychStaffByUserId(req.user.id);
        if (!staff || booking.psychology_staff_id !== staff.id) {
          throw new AppError('Access Denied: You can only add remarks for counselling requests assigned to you.', 403);
        }
      } else {
        await assertStudentAccess(booking.student_id, req.user);
      }

      const nextStatus = markCompleted ? 'Completed' : booking.status;
      await pool.query(
        `UPDATE psychology_bookings SET remarks = ?, status = ?, updated_at = NOW() WHERE id = ?`,
        [cleanRemarks, nextStatus, id]
      );

      await logStudentChange({
        studentId: booking.student_id,
        currentUser: req.user,
        changeType: 'UPDATE_PSYCHOLOGY_REMARKS',
        oldData: { remarks: booking.remarks || null },
        newData: { remarks: cleanRemarks },
        fieldMap: { psychology_remarks: 'remarks' },
        summary: 'Saved post-counselling psychology staff remarks'
      });

      return sendResponse(res, 200, 'Psychology counselling remarks saved successfully', {
        id: Number(id),
        remarks: cleanRemarks,
        status: nextStatus
      });
    } catch (error) {
      next(error);
    }
  }
}

export default new PsychologyController();
