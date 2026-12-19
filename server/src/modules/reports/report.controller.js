import reportService from '../../services/report.service.js';
import studentRepository from '../students/student.repository.js';
import counsellingRepository from '../counselling/counselling.repository.js';
import achievementRepository from '../achievements/achievement.repository.js';
import { academicRepository, attendanceRepository, observationRepository } from '../academic/academic.repository.js';
import { sendResponse } from '../../utils/apiResponse.js';
import AppError from '../../utils/AppError.js';
import pool from '../../config/db.js';
import { assertStudentAccess, getMentorIdByUserId } from '../../utils/accessControl.js';
import { logStudentChange } from '../../services/studentAudit.service.js';
import { ROLES, isDeptLeadRole } from '../../constants/constants.js';

class ReportController {
  async downloadMenteePdf(req, res, next) {
    try {
      const studentId = req.params.id;
      await assertStudentAccess(studentId, req.user);

      // Fetch student with mentor name + department
      const [studentRows] = await pool.query(
        `SELECT s.*,
                d.name AS department_name,
                CONCAT(m.first_name, ' ', COALESCE(m.last_name, '')) AS mentor_name,
                u.email
         FROM students s
         LEFT JOIN departments d ON s.department_id = d.id
         LEFT JOIN mentor_assignments ma ON ma.student_id = s.id AND ma.is_active = TRUE
         LEFT JOIN mentors m ON m.id = ma.mentor_id
         LEFT JOIN users u ON u.id = s.user_id
         WHERE s.id = ? AND s.deleted_at IS NULL`,
        [studentId]
      );

      if (!studentRows || studentRows.length === 0) {
        throw new AppError('Student profile record not found', 404);
      }
      const student = studentRows[0];

      // Fetch all 6 data sources in parallel
      const [
        counsellingResult,
        achievementResult,
        placementResult,
        academicMarks,
        attendanceRecords,
        observationRecords
      ] = await Promise.all([
        counsellingRepository.findAll({ studentId, limit: 200 }),
        achievementRepository.findAll({ studentId, limit: 100 }),
        pool.query(
          `SELECT * FROM student_placements WHERE student_id = ? AND deleted_at IS NULL ORDER BY created_at DESC`,
          [studentId]
        ),
        academicRepository.findByStudent(studentId),
        attendanceRepository.findByStudent(studentId),
        observationRepository.findByStudent(studentId)
      ]);

      const sessions  = counsellingResult.sessions  || [];
      const achievements = achievementResult.achievements || [];
      const placements   = placementResult[0] || [];

      // Generate PDF with all 8 sections
      const pdfDoc = reportService.generateStudentProfilePdf(
        student,
        sessions,
        achievements,
        placements,
        academicMarks,
        attendanceRecords,
        observationRecords
      );

      const safeName = `${student.register_number || studentId}_${student.first_name || 'Student'}`;
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename=Mentor_Record_${safeName}.pdf`);

      pdfDoc.pipe(res);
      pdfDoc.end();
    } catch (error) {
      next(error);
    }
  }

  async getPublicStats(req, res, next) {
    try {
      const [[students]]     = await pool.query(`SELECT COUNT(*) AS total FROM students WHERE deleted_at IS NULL`);
      const [[mentors]]      = await pool.query(`SELECT COUNT(*) AS total FROM mentors WHERE deleted_at IS NULL`);
      const [[achievements]] = await pool.query(`SELECT COUNT(*) AS total FROM student_achievements WHERE deleted_at IS NULL`);
      const [[placements]]   = await pool.query(`SELECT COUNT(*) AS total FROM student_placements WHERE deleted_at IS NULL`);
      const [[batches]]      = await pool.query(`SELECT COUNT(DISTINCT batch_year) AS total FROM students WHERE deleted_at IS NULL AND batch_year IS NOT NULL AND batch_year != ''`);

      return sendResponse(res, 200, 'Public homepage statistics fetched successfully', {
        students: students?.total || 0,
        mentors: mentors?.total || 0,
        achievements: achievements?.total || 0,
        placements: placements?.total || 0,
        batches: batches?.total || 0
      });
    } catch (error) {
      next(error);
    }
  }

  async getDashboardStats(req, res, next) {
    try {
      const userId = req.user.id;
      const role = req.user.role;
      const roleUpper = (role || '').toUpperCase();

      if (role === ROLES.ADMIN || isDeptLeadRole(role) || roleUpper.includes('ADMIN') || roleUpper.includes('HOD') || roleUpper.includes('COORDINATOR')) {
        const isDeptLead = isDeptLeadRole(role) && req.user.departmentId;
        const deptId = req.user.departmentId;

        const [[students]] = isDeptLead
          ? await pool.query(`SELECT COUNT(*) AS total FROM students WHERE department_id = ? AND deleted_at IS NULL`, [deptId])
          : await pool.query(`SELECT COUNT(*) AS total FROM students WHERE deleted_at IS NULL`);
        const [[mentors]] = isDeptLead
          ? await pool.query(`SELECT COUNT(*) AS total FROM mentors WHERE department_id = ? AND deleted_at IS NULL`, [deptId])
          : await pool.query(`SELECT COUNT(*) AS total FROM mentors WHERE deleted_at IS NULL`);
        const [[sessions]] = isDeptLead
          ? await pool.query(`SELECT COUNT(*) AS total FROM counselling_sessions cs JOIN students s ON cs.student_id = s.id WHERE s.department_id = ? AND cs.deleted_at IS NULL`, [deptId])
          : await pool.query(`SELECT COUNT(*) AS total FROM counselling_sessions WHERE deleted_at IS NULL`);
        const [[placements]] = isDeptLead
          ? await pool.query(`SELECT COUNT(*) AS total FROM student_placements sp JOIN students s ON sp.student_id = s.id WHERE s.department_id = ? AND sp.deleted_at IS NULL`, [deptId])
          : await pool.query(`SELECT COUNT(*) AS total FROM student_placements WHERE deleted_at IS NULL`);
        const [[slowLearners]] = isDeptLead
          ? await pool.query(`SELECT COUNT(*) AS total FROM students WHERE department_id = ? AND learner_category = 'Slow Learner' AND deleted_at IS NULL`, [deptId])
          : await pool.query(`SELECT COUNT(*) AS total FROM students WHERE learner_category = 'Slow Learner' AND deleted_at IS NULL`);
        const [[achievements]] = isDeptLead
          ? await pool.query(`SELECT COUNT(*) AS total FROM student_achievements sa JOIN students s ON sa.student_id = s.id WHERE s.department_id = ? AND sa.deleted_at IS NULL`, [deptId])
          : await pool.query(`SELECT COUNT(*) AS total FROM student_achievements WHERE deleted_at IS NULL`);

        return sendResponse(res, 200, `${role} real-time dashboard stats fetched`, {
          role,
          totalStudents: students?.total || 0,
          totalMentors: mentors?.total || 0,
          totalSessions: sessions?.total || 0,
          totalPlacements: placements?.total || 0,
          slowLearnersCount: slowLearners?.total || 0,
          totalAchievements: achievements?.total || 0
        });
      }

      if (roleUpper === 'MENTOR' || roleUpper.includes('MENTOR')) {
        const [[mentorRow]] = await pool.query(`SELECT id FROM mentors WHERE user_id = ? AND deleted_at IS NULL`, [userId]);
        const mentorId = mentorRow?.id;

        let assignedMentees = 0;
        let mySessions = 0;
        let slowLearnerMentees = 0;
        let pendingAchievements = 0;

        if (mentorId) {
          const [[m1]] = await pool.query(`SELECT COUNT(*) AS total FROM mentor_assignments WHERE mentor_id = ? AND is_active = TRUE`, [mentorId]);
          assignedMentees = m1?.total || 0;

          const [[m2]] = await pool.query(`SELECT COUNT(*) AS total FROM counselling_sessions WHERE mentor_id = ? AND deleted_at IS NULL`, [mentorId]);
          mySessions = m2?.total || 0;

          const [[m3]] = await pool.query(
            `SELECT COUNT(*) AS total FROM students s 
             JOIN mentor_assignments ma ON ma.student_id = s.id 
             WHERE ma.mentor_id = ? AND ma.is_active = TRUE AND s.learner_category = 'Slow Learner' AND s.deleted_at IS NULL`,
            [mentorId]
          );
          slowLearnerMentees = m3?.total || 0;

          const [[m4]] = await pool.query(
            `SELECT COUNT(*) AS total FROM student_achievements sa 
             JOIN mentor_assignments ma ON ma.student_id = sa.student_id 
             WHERE ma.mentor_id = ? AND ma.is_active = TRUE AND sa.verification_status = 'Pending' AND sa.deleted_at IS NULL`,
            [mentorId]
          );
          pendingAchievements = m4?.total || 0;
        }

        return sendResponse(res, 200, 'Mentor real-time dashboard stats fetched', {
          role: 'Mentor',
          assignedMentees,
          mySessions,
          slowLearnerMentees,
          pendingAchievements
        });
      }

      // Student Role
      const [[studentRow]] = await pool.query(`SELECT id, current_semester, batch_year FROM students WHERE user_id = ? AND deleted_at IS NULL`, [userId]);
      const studentId = studentRow?.id;

      let counsellingCount = 0;
      let achievementsCount = 0;
      let placementsCount = 0;

      if (studentId) {
        const [[s1]] = await pool.query(`SELECT COUNT(*) AS total FROM counselling_sessions WHERE student_id = ? AND deleted_at IS NULL`, [studentId]);
        counsellingCount = s1?.total || 0;

        const [[s2]] = await pool.query(`SELECT COUNT(*) AS total FROM student_achievements WHERE student_id = ? AND deleted_at IS NULL`, [studentId]);
        achievementsCount = s2?.total || 0;

        const [[s3]] = await pool.query(`SELECT COUNT(*) AS total FROM student_placements WHERE student_id = ? AND deleted_at IS NULL`, [studentId]);
        placementsCount = s3?.total || 0;
      }

      return sendResponse(res, 200, 'Student real-time dashboard stats fetched', {
        role: 'Student',
        currentSemester: studentRow?.current_semester || 'Semester 1',
        batchYear: studentRow?.batch_year || 'N/A',
        counsellingCount,
        achievementsCount,
        placementsCount
      });
    } catch (error) {
      next(error);
    }
  }

  async getDepartmentSummary(req, res, next) {
    try {
      const isDeptLead = isDeptLeadRole(req.user.role) && req.user.departmentId;
      const deptId = req.user.departmentId;

      const [[studentCount]] = isDeptLead
        ? await pool.query(`SELECT COUNT(*) AS total FROM students WHERE department_id = ? AND deleted_at IS NULL`, [deptId])
        : await pool.query(`SELECT COUNT(*) AS total FROM students WHERE deleted_at IS NULL`);
      const [[mentorCount]] = isDeptLead
        ? await pool.query(`SELECT COUNT(*) AS total FROM mentors WHERE department_id = ? AND deleted_at IS NULL`, [deptId])
        : await pool.query(`SELECT COUNT(*) AS total FROM mentors WHERE deleted_at IS NULL`);
      const [[sessions]] = isDeptLead
        ? await pool.query(`SELECT COUNT(*) AS total FROM counselling_sessions cs JOIN students s ON cs.student_id = s.id WHERE s.department_id = ? AND cs.deleted_at IS NULL`, [deptId])
        : await pool.query(`SELECT COUNT(*) AS total FROM counselling_sessions WHERE deleted_at IS NULL`);
      const [[placements]] = isDeptLead
        ? await pool.query(`SELECT COUNT(*) AS total FROM student_placements sp JOIN students s ON sp.student_id = s.id WHERE s.department_id = ? AND sp.deleted_at IS NULL`, [deptId])
        : await pool.query(`SELECT COUNT(*) AS total FROM student_placements WHERE deleted_at IS NULL`);
      const [[slowLearners]] = isDeptLead
        ? await pool.query(`SELECT COUNT(*) AS total FROM students WHERE department_id = ? AND learner_category = 'Slow Learner' AND deleted_at IS NULL`, [deptId])
        : await pool.query(`SELECT COUNT(*) AS total FROM students WHERE learner_category = 'Slow Learner' AND deleted_at IS NULL`);
      const [[advLearners]] = isDeptLead
        ? await pool.query(`SELECT COUNT(*) AS total FROM students WHERE department_id = ? AND learner_category = 'Advanced Learner' AND deleted_at IS NULL`, [deptId])
        : await pool.query(`SELECT COUNT(*) AS total FROM students WHERE learner_category = 'Advanced Learner' AND deleted_at IS NULL`);
      const [[settingsRow]]  = await pool.query(`SELECT setting_value FROM system_settings WHERE setting_key = 'current_academic_year' LIMIT 1`);
      const [[deptRow]] = isDeptLead
        ? await pool.query(`SELECT name FROM departments WHERE id = ? LIMIT 1`, [deptId])
        : [[{ name: 'All Departments' }]];

      return sendResponse(res, 200, 'Department summary report compiled', {
        academicYear:               settingsRow?.setting_value || '2025-2026',
        department:                 deptRow?.name || 'Department of Computer Science',
        totalStudents:              studentCount.total,
        totalMentors:               mentorCount.total,
        activeCounsellingSessions:  sessions.total,
        placementsRecorded:         placements.total,
        slowLearnersIdentified:     slowLearners.total,
        advancedLearnersIdentified: advLearners.total
      });
    } catch (error) {
      next(error);
    }
  }

  // ── GET /api/v1/reports/academic/:studentId ──────────────────────────
  async getAcademicMarks(req, res, next) {
    try {
      await assertStudentAccess(req.params.studentId, req.user);
      const data = await academicRepository.findByStudent(req.params.studentId);
      return sendResponse(res, 200, 'Academic marks fetched', data);
    } catch (error) { next(error); }
  }

  async upsertAcademicMarks(req, res, next) {
    try {
      const studentId = req.params.studentId;
      await assertStudentAccess(studentId, req.user);
      const { semesterNo, ...data } = req.body;
      const [[oldRow]] = await pool.query(
        `SELECT * FROM student_academic_marks WHERE student_id = ? AND semester_no = ?`,
        [studentId, semesterNo]
      );
      await academicRepository.upsert(studentId, semesterNo, data);
      await logStudentChange({
        studentId,
        currentUser: req.user,
        changeType: 'UPDATE_ACADEMIC_MARKS',
        oldData: oldRow || {},
        newData: { semesterNo, ...data },
        fieldMap: {
          [`sem_${semesterNo}_grade`]: { oldKey: 'grade', newKey: 'grade' },
          [`sem_${semesterNo}_cgpa`]: { oldKey: 'cgpa', newKey: 'cgpa' },
          [`sem_${semesterNo}_percentage`]: { oldKey: 'percentage', newKey: 'percentage' },
          [`sem_${semesterNo}_arrear_count`]: { oldKey: 'arrear_count', newKey: 'arrearCount' },
          [`sem_${semesterNo}_arrear_subjects`]: { oldKey: 'arrear_subjects', newKey: 'arrearSubjects' }
        },
        summary: `Updated Semester ${semesterNo} academic marks`
      });
      return sendResponse(res, 200, 'Academic marks saved successfully');
    } catch (error) { next(error); }
  }

  // ── GET /api/v1/reports/attendance/:studentId ───────────────────────
  async getAttendance(req, res, next) {
    try {
      await assertStudentAccess(req.params.studentId, req.user);
      const data = await attendanceRepository.findByStudent(req.params.studentId);
      return sendResponse(res, 200, 'Attendance records fetched', data);
    } catch (error) { next(error); }
  }

  async upsertAttendance(req, res, next) {
    try {
      const studentId = req.params.studentId;
      await assertStudentAccess(studentId, req.user);
      const { semesterNo, ...data } = req.body;
      const [[oldRow]] = await pool.query(
        `SELECT * FROM student_attendance WHERE student_id = ? AND semester_no = ?`,
        [studentId, semesterNo]
      );
      await attendanceRepository.upsert(studentId, semesterNo, data);
      await logStudentChange({
        studentId,
        currentUser: req.user,
        changeType: 'UPDATE_ATTENDANCE',
        oldData: oldRow || {},
        newData: { semesterNo, ...data },
        fieldMap: {
          [`sem_${semesterNo}_attendance_pct`]: { oldKey: 'attendance_percentage', newKey: 'attendancePercentage' },
          [`sem_${semesterNo}_shortage_days`]: { oldKey: 'shortage_days', newKey: 'shortageDays' },
          [`sem_${semesterNo}_working_days`]: { oldKey: 'total_working_days', newKey: 'totalWorkingDays' },
          [`sem_${semesterNo}_days_present`]: { oldKey: 'days_present', newKey: 'daysPresent' }
        },
        summary: `Updated Semester ${semesterNo} attendance`
      });
      return sendResponse(res, 200, 'Attendance record saved successfully');
    } catch (error) { next(error); }
  }

  // ── GET /api/v1/reports/observations/:studentId ─────────────────────
  async getObservations(req, res, next) {
    try {
      await assertStudentAccess(req.params.studentId, req.user);
      const data = await observationRepository.findByStudent(req.params.studentId);
      return sendResponse(res, 200, 'Mentor observations fetched', data);
    } catch (error) { next(error); }
  }

  async upsertObservation(req, res, next) {
    try {
      const studentId = req.params.studentId;
      await assertStudentAccess(studentId, req.user);
      const { semesterNo, ...data } = req.body;
      const [[oldRow]] = await pool.query(
        `SELECT * FROM mentor_observations WHERE student_id = ? AND semester_no = ?`,
        [studentId, semesterNo]
      );
      await observationRepository.upsert(studentId, semesterNo, data);
      await logStudentChange({
        studentId,
        currentUser: req.user,
        changeType: 'UPDATE_OBSERVATION',
        oldData: oldRow || {},
        newData: { semesterNo, ...data },
        fieldMap: {
          [`sem_${semesterNo}_overall_improvement`]: { oldKey: 'overall_improvement', newKey: 'overallImprovement' },
          [`sem_${semesterNo}_mentor_remarks`]: { oldKey: 'mentor_remarks', newKey: 'mentorRemarks' }
        },
        summary: `Updated Semester ${semesterNo} mentor observation`
      });
      return sendResponse(res, 200, 'Mentor observation saved successfully');
    } catch (error) { next(error); }
  }

  async deleteObservation(req, res, next) {
    try {
      const [[obs]] = await pool.query(`SELECT student_id, semester_no FROM mentor_observations WHERE id = ?`, [req.params.id]);
      if (!obs) {
        throw new AppError('Observation record not found.', 404);
      }
      await assertStudentAccess(obs.student_id, req.user);
      await observationRepository.delete(req.params.id);
      await logStudentChange({
        studentId: obs.student_id,
        currentUser: req.user,
        changeType: 'DELETE_OBSERVATION',
        newData: { semester_no: obs.semester_no },
        summary: `Deleted Semester ${obs.semester_no} mentor observation`
      });
      return sendResponse(res, 200, 'Mentor observation deleted successfully');
    } catch (error) { next(error); }
  }

  // ── GET /api/v1/reports/academic/:studentId/subjects ─────────────────
  async getSubjectMarks(req, res, next) {
    try {
      await assertStudentAccess(req.params.studentId, req.user);
      const [rows] = await pool.query(
        `SELECT * FROM student_subject_marks WHERE student_id = ? ORDER BY semester_no ASC, paper_code ASC`,
        [req.params.studentId]
      );
      return sendResponse(res, 200, 'Subject-wise marks fetched', rows);
    } catch (error) { next(error); }
  }

  // ── POST /api/v1/reports/galley-upload ───────────────────────────────
  async uploadGalleyMarks(req, res, next) {
    try {
      const semesterNo = parseInt(req.body.semesterNo);
      const rows = req.body.rows;

      if (!semesterNo || semesterNo < 1 || semesterNo > 8) {
        throw new AppError('Valid semester number (1-8) is required.', 400);
      }
      if (!Array.isArray(rows) || rows.length === 0) {
        throw new AppError('No galley rows provided.', 400);
      }

      // Fetch ALL active registered students (Admin uploads galley for all students whose reg_no exists)
      const [students] = await pool.query(
        `SELECT id, register_number, first_name, last_name
         FROM students
         WHERE deleted_at IS NULL`
      );

      const studentByReg = new Map();
      for (const s of students) {
        if (s.register_number) {
          studentByReg.set(String(s.register_number).trim().toUpperCase(), s);
        }
      }

      let skippedUnregistered = 0;
      const seenPairs = new Map();
      const duplicatesMap = new Map();
      const groupedByStudent = new Map();

      for (const r of rows) {
        const regNo = String(r.reg_no ?? r.regNo ?? r['Register Number'] ?? '').trim().toUpperCase();
        const paperCode = String(r.p_code ?? r.paperCode ?? r['Paper Code'] ?? r['Subject Code'] ?? '').trim().toUpperCase();
        if (!regNo || !paperCode) continue;

        const student = studentByReg.get(regNo);
        if (!student) {
          skippedUnregistered++;
          continue;
        }

        const pairKey = `${regNo}::${paperCode}`;
        const count = (seenPairs.get(pairKey) || 0) + 1;
        seenPairs.set(pairKey, count);
        if (count > 1) {
          duplicatesMap.set(pairKey, { regNo, paperCode, count });
        }

        if (!groupedByStudent.has(student.id)) {
          groupedByStudent.set(student.id, { mentee: student, papers: [] });
        }
        groupedByStudent.get(student.id).papers.push({
          paperCode,
          intMark: Number(String(r.int_mark ?? r.internalMarks ?? 0).trim()) || 0,
          intMax: Number(String(r.int_max ?? r.internalMax ?? 0).trim()) || 0,
          extMark: Number(String(r.ext_mark ?? r.externalMarks ?? 0).trim()) || 0,
          extMax: Number(String(r.ext_max ?? r.externalMax ?? 0).trim()) || 0,
          total: Number(String(r.total ?? r.totalMarks ?? 0).trim()) || 0,
          totalMax: Number(String(r.total_max ?? r.totalMax ?? 100).trim()) || 100,
          result: String(r.result ?? 'PASS').trim().toUpperCase(),
          examYear: String(r.YEAR ?? r.examYear ?? '').trim() || null
        });
      }

      if (duplicatesMap.size > 0) {
        return res.status(400).json({
          status: 'error',
          message: 'Duplicate subject code(s) found for mentee(s). Please remove duplicates in the galley before uploading.',
          duplicates: Array.from(duplicatesMap.values())
        });
      }

      let totalPapersSaved = 0;
      const updatedRegNumbers = [];

      for (const [studentId, { mentee, papers }] of groupedByStudent.entries()) {
        for (const p of papers) {
          await pool.query(
            `INSERT INTO student_subject_marks
             (student_id, semester_no, subject_code, subject_name, paper_code, internal_marks, internal_max, external_marks, external_max, total_marks, max_marks, total_max, grade, is_arrear, result, exam_year)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
             ON DUPLICATE KEY UPDATE
               subject_code   = VALUES(subject_code),
               subject_name   = VALUES(subject_name),
               internal_marks = VALUES(internal_marks),
               internal_max   = VALUES(internal_max),
               external_marks = VALUES(external_marks),
               external_max   = VALUES(external_max),
               total_marks    = VALUES(total_marks),
               max_marks      = VALUES(max_marks),
               total_max      = VALUES(total_max),
               grade          = VALUES(grade),
               is_arrear      = VALUES(is_arrear),
               result         = VALUES(result),
               exam_year      = VALUES(exam_year),
               updated_at     = NOW()`,
            [
              studentId,
              semesterNo,
              p.paperCode,
              p.paperCode,
              p.paperCode,
              p.intMark,
              p.intMax,
              p.extMark,
              p.extMax,
              p.total,
              p.totalMax,
              p.totalMax,
              p.result,
              p.result !== 'PASS' ? 1 : 0,
              p.result,
              p.examYear
            ]
          );
          totalPapersSaved++;
        }

        const sumInt = papers.reduce((acc, p) => acc + p.intMark, 0);
        const sumExt = papers.reduce((acc, p) => acc + p.extMark, 0);
        const sumTotal = papers.reduce((acc, p) => acc + p.total, 0);
        const sumMax = papers.reduce((acc, p) => acc + p.totalMax, 0) || (papers.length * 100);
        const percentage = sumMax > 0 ? Number(((sumTotal / sumMax) * 100).toFixed(2)) : 0;
        const cgpa = Number((percentage / 10).toFixed(2));
        const arrearPapers = papers.filter((p) => p.result !== 'PASS');
        const arrearCount = arrearPapers.length;
        const arrearSubjects = arrearPapers.map((p) => p.paperCode).join(', ') || null;

        let grade = 'F';
        if (arrearCount === 0) {
          if (percentage >= 90) grade = 'O';
          else if (percentage >= 80) grade = 'A+';
          else if (percentage >= 70) grade = 'A';
          else if (percentage >= 60) grade = 'B+';
          else if (percentage >= 50) grade = 'B';
          else if (percentage >= 40) grade = 'C';
        } else {
          grade = 'RA';
        }

        await academicRepository.upsert(studentId, semesterNo, {
          internalMarks: sumInt,
          universityMarks: sumExt,
          totalMarks: sumTotal,
          grade,
          cgpa,
          percentage,
          arrearCount,
          arrearSubjects
        });

        await logStudentChange({
          studentId,
          currentUser: req.user,
          changeType: 'UPDATE_ACADEMIC_MARKS',
          newData: {
            semester_no: semesterNo,
            papers_count: papers.length,
            total_marks: sumTotal,
            percentage,
            arrear_count: arrearCount
          },
          summary: `Uploaded Semester ${semesterNo} galley marks (${papers.length} papers, ${percentage}%)`
        });

        updatedRegNumbers.push(mentee.register_number);
      }

      return sendResponse(res, 200, `Galley upload complete: updated ${updatedRegNumbers.length} student(s) (${totalPapersSaved} papers).`, {
        updatedStudents: updatedRegNumbers.length,
        totalPapersSaved,
        skippedUnregistered,
        updatedRegNumbers
      });
    } catch (error) { next(error); }
  }

  async compileCumulativeData(filters, currentUser) {
    const isDeptLead = isDeptLeadRole(currentUser.role);
    const departmentId = isDeptLead
      ? currentUser.departmentId
      : (filters.departmentId ? parseInt(filters.departmentId, 10) : null);
    const batchYear = filters.batchYear ? String(filters.batchYear).trim() : null;
    const course = filters.course ? String(filters.course).trim() : null;

    const studentParams = [];
    let studentQuery = `
      SELECT
        s.id,
        s.register_number,
        s.first_name,
        s.last_name,
        s.batch_year,
        s.current_semester,
        s.learner_category,
        s.department_id,
        d.code AS department_code,
        d.name AS department_name,
        COALESCE(NULLIF(TRIM(c.code), ''), NULLIF(TRIM(s.course), ''), 'General') AS course_key,
        COALESCE(c.name, s.course, 'General') AS course_name,
        ma.mentor_id AS assigned_mentor_id,
        NULLIF(TRIM(CONCAT(m.first_name, ' ', IFNULL(m.last_name, ''))), '') AS mentor_name,
        COALESCE(cs_agg.session_count, 0) AS counselling_count,
        COALESCE(ach_agg.total_achievements, 0) AS total_achievements,
        COALESCE(ach_agg.approved_achievements, 0) AS approved_achievements,
        COALESCE(ach_agg.pending_achievements, 0) AS pending_achievements,
        COALESCE(ach_agg.certificate_count, 0) AS certificate_count,
        COALESCE(pl_agg.placement_count, 0) AS placement_count,
        COALESCE(pl_agg.selected_count, 0) AS selected_placements,
        att_agg.avg_attendance,
        acad_agg.avg_cgpa,
        COALESCE(acad_agg.total_arrears, 0) AS total_arrears
      FROM students s
      JOIN departments d ON s.department_id = d.id
      LEFT JOIN courses c ON s.course_id = c.id
      LEFT JOIN mentor_assignments ma ON s.id = ma.student_id AND ma.is_active = TRUE
      LEFT JOIN mentors m ON ma.mentor_id = m.id AND m.deleted_at IS NULL
      LEFT JOIN (
        SELECT student_id, COUNT(*) AS session_count
        FROM counselling_sessions
        WHERE deleted_at IS NULL
        GROUP BY student_id
      ) cs_agg ON cs_agg.student_id = s.id
      LEFT JOIN (
        SELECT student_id,
               COUNT(*) AS total_achievements,
               SUM(CASE WHEN verification_status = 'Approved' THEN 1 ELSE 0 END) AS approved_achievements,
               SUM(CASE WHEN verification_status = 'Pending' THEN 1 ELSE 0 END) AS pending_achievements,
               SUM(CASE WHEN category IN ('SWAYAM', 'Certification') THEN 1 ELSE 0 END) AS certificate_count
        FROM student_achievements
        WHERE deleted_at IS NULL
        GROUP BY student_id
      ) ach_agg ON ach_agg.student_id = s.id
      LEFT JOIN (
        SELECT student_id,
               COUNT(*) AS placement_count,
               SUM(CASE WHEN status = 'Selected' THEN 1 ELSE 0 END) AS selected_count
        FROM student_placements
        WHERE deleted_at IS NULL
        GROUP BY student_id
      ) pl_agg ON pl_agg.student_id = s.id
      LEFT JOIN (
        SELECT student_id, ROUND(AVG(attendance_percentage), 2) AS avg_attendance
        FROM student_attendance
        GROUP BY student_id
      ) att_agg ON att_agg.student_id = s.id
      LEFT JOIN (
        SELECT student_id,
               ROUND(AVG(cgpa), 2) AS avg_cgpa,
               SUM(COALESCE(arrear_count, 0)) AS total_arrears
        FROM student_academic_marks
        GROUP BY student_id
      ) acad_agg ON acad_agg.student_id = s.id
      WHERE s.deleted_at IS NULL
    `;

    if (departmentId) {
      studentQuery += ` AND s.department_id = ?`;
      studentParams.push(departmentId);
    }
    if (batchYear) {
      studentQuery += ` AND s.batch_year = ?`;
      studentParams.push(batchYear);
    }
    if (course) {
      studentQuery += ` AND COALESCE(NULLIF(TRIM(c.code), ''), NULLIF(TRIM(s.course), ''), 'General') = ?`;
      studentParams.push(course);
    }
    studentQuery += ` ORDER BY s.batch_year DESC, course_key ASC, s.register_number ASC`;

    const [students] = await pool.query(studentQuery, studentParams);

    const mentorParams = [];
    let mentorQuery = `
      SELECT m.id, m.department_id, m.employee_id, m.first_name, m.last_name, m.designation,
             m.is_hod, m.is_coordinator, r.name AS dept_role,
             d.code AS department_code, d.name AS department_name
      FROM mentors m
      JOIN users u ON m.user_id = u.id
      JOIN roles r ON u.role_id = r.id
      JOIN departments d ON m.department_id = d.id
      WHERE m.deleted_at IS NULL AND u.deleted_at IS NULL
    `;
    if (departmentId) {
      mentorQuery += ` AND m.department_id = ?`;
      mentorParams.push(departmentId);
    }
    mentorQuery += ` ORDER BY m.employee_id ASC, m.id ASC`;
    const [mentors] = await pool.query(mentorQuery, mentorParams);

    const [departments] = await pool.query(`SELECT id, code, name FROM departments ORDER BY id ASC`);
    const filterBatchParams = [];
    let filterBatchSql = `SELECT DISTINCT batch_year FROM students WHERE deleted_at IS NULL AND batch_year IS NOT NULL AND TRIM(batch_year) != ''`;
    if (departmentId) {
      filterBatchSql += ` AND department_id = ?`;
      filterBatchParams.push(departmentId);
    }
    filterBatchSql += ` ORDER BY batch_year DESC`;
    const [batchRows] = await pool.query(filterBatchSql, filterBatchParams);

    const filterCourseParams = [];
    let filterCourseSql = `
      SELECT DISTINCT COALESCE(NULLIF(TRIM(c.code), ''), NULLIF(TRIM(s.course), ''), 'General') AS course_key
      FROM students s
      LEFT JOIN courses c ON s.course_id = c.id
      WHERE s.deleted_at IS NULL
    `;
    if (departmentId) {
      filterCourseSql += ` AND s.department_id = ?`;
      filterCourseParams.push(departmentId);
    }
    filterCourseSql += ` ORDER BY course_key ASC`;
    const [courseFilterRows] = await pool.query(filterCourseSql, filterCourseParams);

    const [[settingsRow]] = await pool.query(
      `SELECT setting_value FROM system_settings WHERE setting_key = 'current_academic_year' LIMIT 1`
    );

    // Aggregate KPIs, Course/Batch Breakdown, and Mentor Summary
    let assignedStudents = 0;
    let normalLearners = 0;
    let slowLearners = 0;
    let advancedLearners = 0;
    let totalCounsellingSessions = 0;
    let totalAchievements = 0;
    let approvedAchievements = 0;
    let totalCertificates = 0;
    let totalPlacements = 0;
    let selectedPlacements = 0;
    let totalArrears = 0;
    let attSum = 0;
    let attCount = 0;
    let cgpaSum = 0;
    let cgpaCount = 0;

    const groupMap = new Map();
    const mentorStatsMap = new Map(
      mentors.map((m) => [
        m.id,
        {
          mentorId: m.id,
          mentorName: `${m.first_name} ${m.last_name || ''}`.trim(),
          employeeId: m.employee_id,
          designation: m.designation,
          deptRole: m.dept_role || (m.is_hod ? 'Dept HOD' : m.is_coordinator ? 'Dept Coordinator' : 'Mentor'),
          departmentCode: m.department_code,
          departmentName: m.department_name,
          filteredMentees: 0,
          slowLearnerMentees: 0,
          counsellingSessions: 0,
          approvedAchievements: 0,
          placements: 0
        }
      ])
    );

    for (const s of students) {
      const isAssigned = Boolean(s.assigned_mentor_id);
      if (isAssigned) assignedStudents += 1;

      if (s.learner_category === 'Slow Learner') slowLearners += 1;
      else if (s.learner_category === 'Advanced Learner') advancedLearners += 1;
      else normalLearners += 1;

      const sess = Number(s.counselling_count || 0);
      const totAch = Number(s.total_achievements || 0);
      const appAch = Number(s.approved_achievements || 0);
      const certs = Number(s.certificate_count || 0);
      const plac = Number(s.placement_count || 0);
      const selPlac = Number(s.selected_placements || 0);
      const arrears = Number(s.total_arrears || 0);

      totalCounsellingSessions += sess;
      totalAchievements += totAch;
      approvedAchievements += appAch;
      totalCertificates += certs;
      totalPlacements += plac;
      selectedPlacements += selPlac;
      totalArrears += arrears;

      const hasAtt = s.avg_attendance !== null && s.avg_attendance !== undefined;
      const attVal = hasAtt ? Number(s.avg_attendance) : 0;
      if (hasAtt) {
        attSum += attVal;
        attCount += 1;
      }

      const hasCgpa = s.avg_cgpa !== null && s.avg_cgpa !== undefined;
      const cgpaVal = hasCgpa ? Number(s.avg_cgpa) : 0;
      if (hasCgpa) {
        cgpaSum += cgpaVal;
        cgpaCount += 1;
      }

      const groupKey = `${s.batch_year}__${s.course_key}`;
      if (!groupMap.has(groupKey)) {
        groupMap.set(groupKey, {
          batchYear: s.batch_year,
          courseKey: s.course_key,
          courseName: s.course_name,
          totalStudents: 0,
          assignedStudents: 0,
          slowLearners: 0,
          advancedLearners: 0,
          counsellingSessions: 0,
          approvedAchievements: 0,
          placements: 0,
          attSum: 0,
          attCount: 0,
          cgpaSum: 0,
          cgpaCount: 0
        });
      }
      const grp = groupMap.get(groupKey);
      grp.totalStudents += 1;
      if (isAssigned) grp.assignedStudents += 1;
      if (s.learner_category === 'Slow Learner') grp.slowLearners += 1;
      if (s.learner_category === 'Advanced Learner') grp.advancedLearners += 1;
      grp.counsellingSessions += sess;
      grp.approvedAchievements += appAch;
      grp.placements += plac;
      if (hasAtt) {
        grp.attSum += attVal;
        grp.attCount += 1;
      }
      if (hasCgpa) {
        grp.cgpaSum += cgpaVal;
        grp.cgpaCount += 1;
      }

      if (s.assigned_mentor_id && mentorStatsMap.has(s.assigned_mentor_id)) {
        const ms = mentorStatsMap.get(s.assigned_mentor_id);
        ms.filteredMentees += 1;
        if (s.learner_category === 'Slow Learner') ms.slowLearnerMentees += 1;
        ms.counsellingSessions += sess;
        ms.approvedAchievements += appAch;
        ms.placements += plac;
      }
    }

    const courseBatchBreakdown = Array.from(groupMap.values()).map((g) => ({
      batchYear: g.batchYear,
      courseKey: g.courseKey,
      courseName: g.courseName,
      totalStudents: g.totalStudents,
      assignedStudents: g.assignedStudents,
      slowLearners: g.slowLearners,
      advancedLearners: g.advancedLearners,
      counsellingSessions: g.counsellingSessions,
      approvedAchievements: g.approvedAchievements,
      placements: g.placements,
      avgAttendance: g.attCount > 0 ? Number((g.attSum / g.attCount).toFixed(2)) : null,
      avgCgpa: g.cgpaCount > 0 ? Number((g.cgpaSum / g.cgpaCount).toFixed(2)) : null
    }));

    const selectedDeptObj = departmentId
      ? departments.find((d) => Number(d.id) === Number(departmentId))
      : null;

    return {
      meta: {
        departmentId,
        departmentName: selectedDeptObj ? `${selectedDeptObj.code} — ${selectedDeptObj.name}` : 'All Departments',
        batchYear: batchYear || null,
        course: course || null,
        academicYear: settingsRow?.setting_value || '2025-2026',
        generatedBy: currentUser.email,
        generatedByRole: currentUser.role
      },
      filterOptions: {
        departments,
        batches: batchRows.map((b) => b.batch_year),
        courses: courseFilterRows.map((c) => c.course_key)
      },
      summary: {
        totalStudents: students.length,
        assignedStudents,
        unassignedStudents: students.length - assignedStudents,
        totalMentors: mentors.length,
        normalLearners,
        slowLearners,
        advancedLearners,
        totalCounsellingSessions,
        totalAchievements,
        approvedAchievements,
        totalCertificates,
        totalPlacements,
        selectedPlacements,
        totalArrears,
        avgAttendance: attCount > 0 ? Number((attSum / attCount).toFixed(2)) : null,
        avgCgpa: cgpaCount > 0 ? Number((cgpaSum / cgpaCount).toFixed(2)) : null
      },
      courseBatchBreakdown,
      mentorSummary: Array.from(mentorStatsMap.values()),
      students
    };
  }

  async getCumulativeReport(req, res, next) {
    try {
      const data = await this.compileCumulativeData(req.query, req.user);
      return sendResponse(res, 200, 'Overall cumulative report compiled successfully', data);
    } catch (error) {
      next(error);
    }
  }

  async downloadCumulativePdf(req, res, next) {
    try {
      const data = await this.compileCumulativeData(req.query, req.user);
      const pdfDoc = reportService.generateCumulativeReportPdf(data);

      const scopeSlug = data.meta.departmentId ? `Dept_${data.meta.departmentId}` : 'All_Departments';
      const batchSlug = data.meta.batchYear ? `_${data.meta.batchYear}` : '';
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader(
        'Content-Disposition',
        `attachment; filename=Cumulative_Report_${scopeSlug}${batchSlug}.pdf`
      );

      pdfDoc.pipe(res);
      pdfDoc.end();
    } catch (error) {
      next(error);
    }
  }
}

export default new ReportController();
