import pool from '../../config/db.js';
import AppError from '../../utils/AppError.js';
import { sendResponse } from '../../utils/apiResponse.js';
import { getMentorIdByUserId } from '../../utils/accessControl.js';
import { ROLES, isDeptLeadRole } from '../../constants/constants.js';
import reportService from '../../services/report.service.js';

class ReviewController {
  // GET /api/v1/reviews
  async getReviews(req, res, next) {
    try {
      const user = req.user;
      const isDeptLead = isDeptLeadRole(user.role);
      const isAdmin = user.role === ROLES.ADMIN;

      let mentorId = null;
      let departmentId = null;

      if (user.role === ROLES.MENTOR) {
        const mentor = await getMentorIdByUserId(user.id);
        if (!mentor) return sendResponse(res, 200, 'Reviews fetched', []);
        mentorId = mentor.id;
        departmentId = mentor.department_id;
      } else if (isDeptLead) {
        departmentId = user.departmentId;
        const mentor = await getMentorIdByUserId(user.id);
        mentorId = mentor ? mentor.id : null;
      } else if (isAdmin && req.query.departmentId) {
        departmentId = parseInt(req.query.departmentId, 10);
      }

      const params = [];
      let query = `
        SELECT r.*,
               d.name AS department_name,
               d.code AS department_code,
               (SELECT COUNT(*) FROM mentors m WHERE m.department_id = r.department_id AND m.deleted_at IS NULL) AS total_mentors,
               (SELECT COUNT(*) FROM review_submissions rs WHERE rs.review_id = r.id AND rs.status = 'Pending Approval') AS pending_count,
               (SELECT COUNT(*) FROM review_submissions rs WHERE rs.review_id = r.id AND rs.status = 'Approved') AS approved_count,
               (SELECT COUNT(*) FROM review_submissions rs WHERE rs.review_id = r.id AND rs.status = 'Rejected') AS rejected_count,
               (SELECT COUNT(*) FROM review_submissions rs WHERE rs.review_id = r.id AND rs.status = 'Draft') AS draft_count
        FROM reviews r
        JOIN departments d ON r.department_id = d.id
        WHERE 1=1
      `;

      if (departmentId) {
        query += ` AND r.department_id = ?`;
        params.push(departmentId);
      }

      query += ` ORDER BY r.review_date DESC, r.review_number DESC, r.id DESC`;
      const [reviews] = await pool.query(query, params);

      // Attach logged-in mentor's own submission status if applicable
      let mySubMap = new Map();
      if (mentorId && reviews.length > 0) {
        const [mySubs] = await pool.query(
          `SELECT review_id, id, status, hod_remarks, submitted_at, reviewed_at
           FROM review_submissions
           WHERE mentor_id = ? AND review_id IN (?)`,
          [mentorId, reviews.map((r) => r.id)]
        );
        mySubMap = new Map(mySubs.map((s) => [s.review_id, s]));
      }

      const enriched = reviews.map((r) => ({
        ...r,
        total_mentors: Number(r.total_mentors || 0),
        pending_count: Number(r.pending_count || 0),
        approved_count: Number(r.approved_count || 0),
        rejected_count: Number(r.rejected_count || 0),
        draft_count: Number(r.draft_count || 0),
        my_submission: mySubMap.get(r.id) || null
      }));

      return sendResponse(res, 200, 'Reviews fetched successfully', enriched);
    } catch (error) {
      next(error);
    }
  }

  // POST /api/v1/reviews (HOD, Dept Coordinator, Admin)
  async createReview(req, res, next) {
    try {
      const {
        reviewNumber = 1,
        title,
        reviewDate,
        academicYear = '2025-2026',
        batchYear = null,
        course = null,
        maxMarks = 100,
        description = null,
        departmentId
      } = req.body;

      const cleanTitle = String(title || '').trim();
      if (!cleanTitle || !reviewDate) {
        throw new AppError('Review title and review date are required.', 400);
      }

      const num = parseInt(reviewNumber, 10) || 1;
      const targetDeptId = isDeptLeadRole(req.user.role)
        ? req.user.departmentId
        : (departmentId ? parseInt(departmentId, 10) : 1);

      const [result] = await pool.query(
        `INSERT INTO reviews
         (department_id, review_number, title, review_date, academic_year, batch_year, course, max_marks, description, created_by_user_id)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          targetDeptId,
          num,
          cleanTitle,
          reviewDate,
          academicYear || '2025-2026',
          batchYear || null,
          course || null,
          Number(maxMarks) || 100,
          description || null,
          req.user.id
        ]
      );

      return sendResponse(res, 201, 'Review schedule posted successfully', {
        id: result.insertId,
        departmentId: targetDeptId,
        reviewNumber: num,
        title: cleanTitle,
        reviewDate
      });
    } catch (error) {
      next(error);
    }
  }

  // DELETE /api/v1/reviews/:id
  async deleteReview(req, res, next) {
    try {
      const [[review]] = await pool.query(`SELECT * FROM reviews WHERE id = ?`, [req.params.id]);
      if (!review) {
        throw new AppError('Review not found.', 404);
      }
      if (isDeptLeadRole(req.user.role) && review.department_id !== req.user.departmentId) {
        throw new AppError('Access Denied: You can only delete reviews in your department.', 403);
      }
      await pool.query(`DELETE FROM reviews WHERE id = ?`, [req.params.id]);
      return sendResponse(res, 200, 'Review deleted successfully');
    } catch (error) {
      next(error);
    }
  }

  // GET /api/v1/reviews/:id
  async getReviewDetail(req, res, next) {
    try {
      const reviewId = parseInt(req.params.id, 10);
      const [[review]] = await pool.query(
        `SELECT r.*, d.name AS department_name, d.code AS department_code
         FROM reviews r
         JOIN departments d ON r.department_id = d.id
         WHERE r.id = ?`,
        [reviewId]
      );
      if (!review) {
        throw new AppError('Review not found.', 404);
      }

      if (isDeptLeadRole(req.user.role) && review.department_id !== req.user.departmentId) {
        throw new AppError('Access Denied: You can only view reviews in your department.', 403);
      }

      const loggedInMentor = await getMentorIdByUserId(req.user.id);
      let mySubmission = null;
      let myMentees = [];

      // If user has a mentor profile, fetch their assigned mentees + saved entries
      if (loggedInMentor) {
        const [[sub]] = await pool.query(
          `SELECT * FROM review_submissions WHERE review_id = ? AND mentor_id = ?`,
          [reviewId, loggedInMentor.id]
        );
        mySubmission = sub || null;

        const mParams = [reviewId, loggedInMentor.id];
        let mQuery = `
          SELECT s.id AS student_id, s.register_number, s.first_name, s.last_name,
                 s.batch_year, s.current_semester,
                 COALESCE(NULLIF(TRIM(c.code), ''), NULLIF(TRIM(s.course), ''), 'General') AS course_key,
                 re.attendance_status, re.project_title, re.marks, re.remarks
          FROM mentor_assignments ma
          JOIN students s ON ma.student_id = s.id AND s.deleted_at IS NULL
          LEFT JOIN courses c ON s.course_id = c.id
          LEFT JOIN review_entries re ON re.review_id = ? AND re.student_id = s.id
          WHERE ma.mentor_id = ? AND ma.is_active = TRUE
        `;
        if (review.batch_year) {
          mQuery += ` AND s.batch_year = ?`;
          mParams.push(review.batch_year);
        }
        if (review.course) {
          mQuery += ` AND COALESCE(NULLIF(TRIM(c.code), ''), NULLIF(TRIM(s.course), ''), 'General') = ?`;
          mParams.push(review.course);
        }
        mQuery += ` ORDER BY s.register_number ASC`;

        const [rows] = await pool.query(mQuery, mParams);
        myMentees = rows;
      }

      // For HOD / Dept Coordinator / Admin: fetch all mentor submissions & status overview
      let mentorOverview = [];
      if (req.user.role === ROLES.ADMIN || isDeptLeadRole(req.user.role)) {
        const [mentors] = await pool.query(
          `SELECT m.id AS mentor_id, m.first_name, m.last_name, m.designation, m.employee_id,
                  (SELECT COUNT(*) FROM mentor_assignments ma WHERE ma.mentor_id = m.id AND ma.is_active = TRUE) AS mentee_count
           FROM mentors m
           WHERE m.department_id = ? AND m.deleted_at IS NULL
           ORDER BY m.employee_id ASC, m.id ASC`,
          [review.department_id]
        );

        const [subs] = await pool.query(
          `SELECT rs.*,
                  (SELECT COUNT(*) FROM review_entries re WHERE re.submission_id = rs.id) AS entry_count,
                  (SELECT SUM(CASE WHEN re.attendance_status = 'Present' THEN 1 ELSE 0 END) FROM review_entries re WHERE re.submission_id = rs.id) AS present_count
           FROM review_submissions rs
           WHERE rs.review_id = ?`,
          [reviewId]
        );
        const subMap = new Map(subs.map((s) => [s.mentor_id, s]));

        const [allEntries] = await pool.query(
          `SELECT re.*, s.register_number, s.first_name, s.last_name, s.batch_year,
                  COALESCE(NULLIF(TRIM(c.code), ''), NULLIF(TRIM(s.course), ''), 'General') AS course_key
           FROM review_entries re
           JOIN students s ON re.student_id = s.id
           LEFT JOIN courses c ON s.course_id = c.id
           WHERE re.review_id = ?
           ORDER BY s.register_number ASC`,
          [reviewId]
        );
        const entriesBySub = new Map();
        for (const e of allEntries) {
          if (!entriesBySub.has(e.submission_id)) entriesBySub.set(e.submission_id, []);
          entriesBySub.get(e.submission_id).push(e);
        }

        mentorOverview = mentors.map((m) => {
          const s = subMap.get(m.mentor_id) || null;
          return {
            mentorId: m.mentor_id,
            mentorName: `${m.first_name} ${m.last_name || ''}`.trim(),
            designation: m.designation,
            employeeId: m.employee_id,
            menteeCount: Number(m.mentee_count || 0),
            submissionId: s?.id || null,
            status: s?.status || 'Not Started',
            hodRemarks: s?.hod_remarks || null,
            submittedAt: s?.submitted_at || null,
            reviewedAt: s?.reviewed_at || null,
            entryCount: Number(s?.entry_count || 0),
            presentCount: Number(s?.present_count || 0),
            entries: s ? (entriesBySub.get(s.id) || []) : []
          };
        });
      }

      return sendResponse(res, 200, 'Review details fetched', {
        review,
        mySubmission,
        myMentees,
        mentorOverview
      });
    } catch (error) {
      next(error);
    }
  }

  // POST /api/v1/reviews/:id/submit (Mentor saves draft or submits for HOD approval)
  async submitReview(req, res, next) {
    try {
      const reviewId = parseInt(req.params.id, 10);
      const { entries = [], submitForApproval = true } = req.body;

      const mentor = await getMentorIdByUserId(req.user.id);
      if (!mentor) {
        throw new AppError('Only faculty mentors with a mentor profile can submit reviews.', 403);
      }

      const [[review]] = await pool.query(`SELECT * FROM reviews WHERE id = ?`, [reviewId]);
      if (!review) {
        throw new AppError('Review not found.', 404);
      }
      if (review.department_id !== mentor.department_id) {
        throw new AppError('Access Denied: Review belongs to another department.', 403);
      }

      if (!Array.isArray(entries) || entries.length === 0) {
        throw new AppError('Please enter attendance and marks for at least one mentee.', 400);
      }

      // Ensure all students belong to this mentor
      const [assignedRows] = await pool.query(
        `SELECT student_id FROM mentor_assignments WHERE mentor_id = ? AND is_active = TRUE`,
        [mentor.id]
      );
      const assignedSet = new Set(assignedRows.map((r) => Number(r.student_id)));
      for (const e of entries) {
        if (!assignedSet.has(Number(e.studentId))) {
          throw new AppError('Access Denied: You can only review your own assigned mentees.', 403);
        }
      }

      const nextStatus = submitForApproval ? 'Pending Approval' : 'Draft';
      const connection = await pool.getConnection();
      try {
        await connection.beginTransaction();

        const [existingSub] = await connection.query(
          `SELECT id, status FROM review_submissions WHERE review_id = ? AND mentor_id = ?`,
          [reviewId, mentor.id]
        );

        let submissionId;
        if (existingSub.length > 0) {
          if (existingSub[0].status === 'Approved') {
            throw new AppError('This review submission has already been approved by the HOD.', 400);
          }
          submissionId = existingSub[0].id;
          await connection.query(
            `UPDATE review_submissions
             SET status = ?, submitted_at = IF(? = 'Pending Approval', NOW(), submitted_at), updated_at = NOW()
             WHERE id = ?`,
            [nextStatus, nextStatus, submissionId]
          );
        } else {
          const [ins] = await connection.query(
            `INSERT INTO review_submissions (review_id, mentor_id, status, submitted_at)
             VALUES (?, ?, ?, IF(? = 'Pending Approval', NOW(), NULL))`,
            [reviewId, mentor.id, nextStatus, nextStatus]
          );
          submissionId = ins.insertId;
        }

        for (const e of entries) {
          const attendanceStatus = e.attendanceStatus === 'Absent' ? 'Absent' : 'Present';
          const title = e.projectTitle ? String(e.projectTitle).trim() : null;
          const marks = e.marks !== '' && e.marks !== null && e.marks !== undefined ? Number(e.marks) : null;
          const remarks = e.remarks ? String(e.remarks).trim() : null;

          await connection.query(
            `INSERT INTO review_entries (submission_id, review_id, student_id, attendance_status, project_title, marks, remarks)
             VALUES (?, ?, ?, ?, ?, ?, ?)
             ON DUPLICATE KEY UPDATE
               submission_id = VALUES(submission_id),
               attendance_status = VALUES(attendance_status),
               project_title = VALUES(project_title),
               marks = VALUES(marks),
               remarks = VALUES(remarks),
               updated_at = NOW()`,
            [submissionId, reviewId, Number(e.studentId), attendanceStatus, title, marks, remarks]
          );
        }

        await connection.commit();
        connection.release();

        return sendResponse(
          res,
          200,
          submitForApproval
            ? 'Review submitted for HOD approval successfully!'
            : 'Review draft saved successfully!',
          { submissionId, status: nextStatus }
        );
      } catch (err) {
        await connection.rollback();
        connection.release();
        throw err;
      }
    } catch (error) {
      next(error);
    }
  }

  // PUT /api/v1/reviews/:id/submissions/:submissionId/decide (HOD / Coordinator / Admin approve or reject)
  async decideSubmission(req, res, next) {
    try {
      const reviewId = parseInt(req.params.id, 10);
      const submissionId = parseInt(req.params.submissionId, 10);
      const { status, hodRemarks = '' } = req.body;

      if (!['Approved', 'Rejected'].includes(status)) {
        throw new AppError('Status must be Approved or Rejected.', 400);
      }

      const [[sub]] = await pool.query(
        `SELECT rs.*, r.department_id
         FROM review_submissions rs
         JOIN reviews r ON rs.review_id = r.id
         WHERE rs.id = ? AND rs.review_id = ?`,
        [submissionId, reviewId]
      );
      if (!sub) {
        throw new AppError('Review submission not found.', 404);
      }

      if (isDeptLeadRole(req.user.role) && sub.department_id !== req.user.departmentId) {
        throw new AppError('Access Denied: Submission belongs to another department.', 403);
      }

      await pool.query(
        `UPDATE review_submissions
         SET status = ?, hod_remarks = ?, reviewed_by_user_id = ?, reviewed_at = NOW(), updated_at = NOW()
         WHERE id = ?`,
        [status, String(hodRemarks || '').trim() || null, req.user.id, submissionId]
      );

      return sendResponse(res, 200, `Review submission ${status.toLowerCase()} successfully!`, {
        submissionId,
        status,
        hodRemarks
      });
    } catch (error) {
      next(error);
    }
  }

  // GET /api/v1/reviews/:id/pdf
  async downloadReviewPdf(req, res, next) {
    try {
      const reviewId = parseInt(req.params.id, 10);
      const [[review]] = await pool.query(
        `SELECT r.*, d.name AS department_name, d.code AS department_code
         FROM reviews r
         JOIN departments d ON r.department_id = d.id
         WHERE r.id = ?`,
        [reviewId]
      );
      if (!review) {
        throw new AppError('Review not found.', 404);
      }

      let targetMentorId = req.query.mentorId ? parseInt(req.query.mentorId, 10) : null;
      if (req.user.role === ROLES.MENTOR) {
        const mentor = await getMentorIdByUserId(req.user.id);
        if (!mentor) throw new AppError('Mentor profile not found.', 404);
        targetMentorId = mentor.id;
      } else if (isDeptLeadRole(req.user.role) && review.department_id !== req.user.departmentId) {
        throw new AppError('Access Denied: Review belongs to another department.', 403);
      }

      let mentor = null;
      let submission = null;
      let entries = [];

      if (targetMentorId) {
        const [[mRow]] = await pool.query(
          `SELECT id, first_name, last_name, designation FROM mentors WHERE id = ?`,
          [targetMentorId]
        );
        mentor = mRow || null;

        const [[sRow]] = await pool.query(
          `SELECT * FROM review_submissions WHERE review_id = ? AND mentor_id = ?`,
          [reviewId, targetMentorId]
        );
        submission = sRow || null;

        const [eRows] = await pool.query(
          `SELECT s.register_number, s.first_name, s.last_name,
                  re.attendance_status, re.project_title, re.marks, re.remarks
           FROM mentor_assignments ma
           JOIN students s ON ma.student_id = s.id AND s.deleted_at IS NULL
           LEFT JOIN review_entries re ON re.review_id = ? AND re.student_id = s.id
           WHERE ma.mentor_id = ? AND ma.is_active = TRUE
           ORDER BY s.register_number ASC`,
          [reviewId, targetMentorId]
        );
        entries = eRows;
      } else {
        const [eRows] = await pool.query(
          `SELECT s.register_number, s.first_name, s.last_name,
                  re.attendance_status, re.project_title, re.marks, re.remarks
           FROM review_entries re
           JOIN students s ON re.student_id = s.id AND s.deleted_at IS NULL
           WHERE re.review_id = ?
           ORDER BY s.register_number ASC`,
          [reviewId]
        );
        entries = eRows;
      }

      const pdfDoc = reportService.generateReviewReportPdf({
        review,
        mentor,
        submission,
        entries
      });

      const safeTitle = String(review.title || `Review_${review.review_number}`).replace(/[^a-zA-Z0-9]+/g, '_');
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename=Review_Report_${safeTitle}.pdf`);

      pdfDoc.pipe(res);
      pdfDoc.end();
    } catch (error) {
      next(error);
    }
  }
}

export default new ReviewController();
