import studentRepository from './student.repository.js';
import authRepository from '../auth/auth.repository.js';
import pool from '../../config/db.js';
import { hashPassword } from '../../utils/hashUtils.js';
import AppError from '../../utils/AppError.js';
import { assertStudentAccess, getMentorIdByUserId } from '../../utils/accessControl.js';
import { logStudentChange, getStudentChangeLogs } from '../../services/studentAudit.service.js';
import { ROLES, isDeptLeadRole } from '../../constants/constants.js';

class StudentService {
  async getStudents(filters, currentUser) {
    let mentorFilterId = null;
    let departmentId = null;

    if (currentUser.role === ROLES.MENTOR) {
      // Mentors can ONLY view their own assigned mentees
      const mentor = await getMentorIdByUserId(currentUser.id);
      if (!mentor) {
        return { students: [], total: 0, page: parseInt(filters.page || 1), limit: parseInt(filters.limit || 10) };
      }
      mentorFilterId = mentor.id;
    } else if (isDeptLeadRole(currentUser.role)) {
      if (filters.mentorId) {
        const requestedMentorId = parseInt(filters.mentorId, 10);
        if (!Number.isNaN(requestedMentorId)) {
          mentorFilterId = requestedMentorId;
        }
        departmentId = currentUser.departmentId;
      } else if (filters.scope === 'mentor') {
        const mentor = await getMentorIdByUserId(currentUser.id);
        if (!mentor) {
          return { students: [], total: 0, page: parseInt(filters.page || 1), limit: parseInt(filters.limit || 10) };
        }
        mentorFilterId = mentor.id;
      } else {
        departmentId = currentUser.departmentId;
      }
    } else if (currentUser.role === ROLES.ADMIN && filters.mentorId) {
      const requestedMentorId = parseInt(filters.mentorId, 10);
      if (!Number.isNaN(requestedMentorId)) {
        mentorFilterId = requestedMentorId;
      }
    }

    return studentRepository.findAll({ ...filters, mentorId: mentorFilterId, departmentId });
  }

  async getStudentById(studentId, currentUser) {
    await assertStudentAccess(studentId, currentUser);
    const student = await studentRepository.findById(studentId);
    if (!student) {
      throw new AppError('Student record not found', 404);
    }
    return student;
  }

  async getStudentByUserId(userId) {
    const student = await studentRepository.findByUserId(userId);
    if (!student) {
      throw new AppError('Student profile not associated with this user', 404);
    }
    return student;
  }

  async createStudent(studentData, currentUser) {
    // Check if email already exists
    const existingUser = await authRepository.findUserByEmail(studentData.email);
    if (existingUser) {
      throw new AppError('A user with this email address already exists.', 400);
    }

    // Default student role ID is 3
    const roleId = 3;
    const defaultPassword = studentData.password || 'student123';
    const passwordHash = await hashPassword(defaultPassword);

    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();

      // Dept HOD / Coordinator can only create students in their own department
      let deptId = isDeptLeadRole(currentUser?.role) && currentUser.departmentId
        ? currentUser.departmentId
        : (studentData.departmentId ? parseInt(studentData.departmentId) : 1);

      let courseId = studentData.courseId ? parseInt(studentData.courseId) : null;
      let courseName = studentData.course || 'MCA';
      if (courseId) {
        const [[courseRow]] = await connection.query(`SELECT id, department_id, code, name FROM courses WHERE id = ?`, [courseId]);
        if (!courseRow) {
          throw new AppError('Selected course does not exist.', 400);
        }
        if (isDeptLeadRole(currentUser?.role) && courseRow.department_id !== deptId) {
          throw new AppError('Access Denied: Selected course does not belong to your department.', 403);
        }
        deptId = courseRow.department_id;
        courseName = courseRow.code;
      }

      // Create User account
      const [userResult] = await connection.query(
        `INSERT INTO users (role_id, department_id, email, password_hash, status) VALUES (?, ?, ?, ?, 'Active')`,
        [roleId, deptId, studentData.email, passwordHash]
      );
      const newUserId = userResult.insertId;

      // Create Student profile with full personal details
      const [studentResult] = await connection.query(
        `INSERT INTO students 
         (user_id, department_id, roll_number, register_number, first_name, last_name, batch_year, current_semester, section, phone, parent_phone, email, father_name, mother_name, blood_group, address, course_id, course) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          newUserId,
          deptId,
          studentData.registerNumber,
          studentData.registerNumber,
          studentData.firstName,
          studentData.lastName || null,
          studentData.batchYear,
          studentData.currentSemester,
          studentData.section || 'A',
          studentData.phone || null,
          studentData.parentPhone || null,
          studentData.email || null,
          studentData.fatherName || null,
          studentData.motherName || null,
          studentData.bloodGroup || null,
          studentData.address || null,
          courseId,
          courseName
        ]
      );
      const studentId = studentResult.insertId;

      // Optional: Save initial Academic Marks if provided
      if (studentData.academicMarks && studentData.academicMarks.semesterNo) {
        const m = studentData.academicMarks;
        await connection.query(
          `INSERT INTO student_academic_marks
           (student_id, semester_no, internal_marks, university_marks, total_marks, grade, cgpa, percentage, arrear_count, arrear_subjects)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
           ON DUPLICATE KEY UPDATE
             internal_marks = VALUES(internal_marks), university_marks = VALUES(university_marks),
             total_marks = VALUES(total_marks), grade = VALUES(grade), cgpa = VALUES(cgpa), percentage = VALUES(percentage)`,
          [studentId, m.semesterNo, m.internalMarks || null, m.universityMarks || null, m.totalMarks || null, m.grade || null, m.cgpa || null, m.percentage || null, m.arrearCount || 0, m.arrearSubjects || null]
        );
      }

      // Optional: Save initial Attendance if provided
      if (studentData.attendance && studentData.attendance.semesterNo) {
        const a = studentData.attendance;
        await connection.query(
          `INSERT INTO student_attendance
           (student_id, semester_no, attendance_percentage, shortage_days, total_working_days, days_present)
           VALUES (?, ?, ?, ?, ?, ?)
           ON DUPLICATE KEY UPDATE
             attendance_percentage = VALUES(attendance_percentage), shortage_days = VALUES(shortage_days),
             total_working_days = VALUES(total_working_days), days_present = VALUES(days_present)`,
          [studentId, a.semesterNo, a.attendancePercentage || null, a.shortageDays || 0, a.totalWorkingDays || 120, a.daysPresent || null]
        );
      }

      await connection.commit();
      connection.release();

      await logStudentChange({
        studentId,
        currentUser,
        changeType: 'CREATE',
        newData: {
          register_number: studentData.registerNumber,
          first_name: studentData.firstName,
          last_name: studentData.lastName || null,
          email: studentData.email,
          batch_year: studentData.batchYear,
          current_semester: studentData.currentSemester,
          course: studentData.course || 'MCA'
        },
        summary: `Created student ${studentData.registerNumber}`
      });

      return { id: studentId, userId: newUserId, registerNumber: studentData.registerNumber };
    } catch (error) {
      await connection.rollback();
      connection.release();
      if (error.code === 'ER_DUP_ENTRY') {
        throw new AppError('Register Number or Email already registered.', 400);
      }
      throw error;
    }
  }

  async bulkCreateStudents(studentsList, currentUser, { departmentId: reqDeptId, courseId: reqCourseId } = {}) {
    const results = {
      imported: 0,
      skipped: 0,
      errors: []
    };

    const hashedPassword = await hashPassword('student123');
    let departmentId = isDeptLeadRole(currentUser?.role) && currentUser.departmentId
      ? currentUser.departmentId
      : (reqDeptId ? parseInt(reqDeptId) : 1);

    let resolvedCourseId = reqCourseId ? parseInt(reqCourseId) : null;
    let resolvedCourseCode = null;
    if (resolvedCourseId) {
      const [[courseRow]] = await pool.query(`SELECT id, department_id, code FROM courses WHERE id = ?`, [resolvedCourseId]);
      if (!courseRow) {
        throw new AppError('Selected course does not exist.', 400);
      }
      if (isDeptLeadRole(currentUser?.role) && courseRow.department_id !== departmentId) {
        throw new AppError('Access Denied: Selected course does not belong to your department.', 403);
      }
      departmentId = courseRow.department_id;
      resolvedCourseCode = courseRow.code;
    }

    for (let i = 0; i < studentsList.length; i++) {
      const s = studentsList[i];
      const regNo = String(s.registerNumber || s.regNo || s['Register Number'] || '').trim();
      const email = String(s.email || s['Email Address'] || s['Email'] || `${regNo.toLowerCase()}@periyar.edu`).trim();
      const firstName = String(s.firstName || s['First Name'] || '').trim();
      const lastName = String(s.lastName || s['Last Name'] || '').trim();
      const batchYear = String(s.batchYear || s['Batch Year'] || '2024-2026').trim();
      const semester = parseInt(s.currentSemester || s['Current Semester'] || s.semester || 1);
      const course = resolvedCourseCode || String(s.course || s['Course'] || 'MCA').trim();
      const bloodGroup = String(s.bloodGroup || s['Blood Group'] || '').trim();
      const fatherName = String(s.fatherName || s['Father Name'] || s["Father's Name"] || '').trim();
      const motherName = String(s.motherName || s['Mother Name'] || s["Mother's Name"] || '').trim();
      const phone = String(s.phone || s['Student Phone Number'] || s['Student Phone'] || s['Phone'] || '').trim();
      const parentPhone = String(s.parentPhone || s['Parent / Guardian Contact Number'] || s['Parent Contact Number'] || s['Parent Phone'] || '').trim();
      const address = String(s.address || s['Residential Address'] || s['Address'] || '').trim();
      const profileImageUrl = String(s.profileImageUrl || s.photoUrl || s['Photo URL'] || s['profile_image_url'] || '').trim();

      if (!regNo || !firstName) {
        results.skipped++;
        results.errors.push(`Row ${i + 1}: Missing Register Number or First Name.`);
        continue;
      }

      const connection = await pool.getConnection();
      try {
        await connection.beginTransaction();

        // 1. Create User
        const [userResult] = await connection.query(
          `INSERT INTO users (role_id, department_id, email, password_hash, status) VALUES (3, ?, ?, ?, 'Active')`,
          [departmentId, email, hashedPassword]
        );
        const userId = userResult.insertId;

        // 2. Create Student
        const [stuRes] = await connection.query(
          `INSERT INTO students 
           (user_id, department_id, roll_number, register_number, first_name, last_name, batch_year, current_semester, section, phone, parent_phone, email, father_name, mother_name, course_id, course, blood_group, address, profile_image_url)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [userId, departmentId, regNo, regNo, firstName, lastName || null, batchYear, semester, 'A', phone || null, parentPhone || null, email, fatherName || null, motherName || null, resolvedCourseId, course, bloodGroup || 'O+', address || null, profileImageUrl || null]
        );

        await connection.commit();
        connection.release();
        results.imported++;

        await logStudentChange({
          studentId: stuRes.insertId,
          currentUser,
          changeType: 'CREATE',
          newData: { register_number: regNo, first_name: firstName, email, batch_year: batchYear, current_semester: semester, course },
          summary: `Bulk imported student ${regNo}`
        });
      } catch (err) {
        await connection.rollback();
        connection.release();
        results.skipped++;
        if (err.code === 'ER_DUP_ENTRY') {
          results.errors.push(`Row ${i + 1} (${regNo}): Duplicate Reg No or Email.`);
        } else {
          results.errors.push(`Row ${i + 1} (${regNo}): ${err.message}`);
        }
      }
    }

    return results;
  }

  async updateLearnerStatus(studentId, category, notes, currentUser) {
    await assertStudentAccess(studentId, currentUser);
    const oldStudent = await studentRepository.findById(studentId);
    if (!oldStudent) {
      throw new AppError('Student record not found.', 404);
    }

    await studentRepository.updateLearnerStatus(studentId, category, notes);

    await logStudentChange({
      studentId,
      currentUser,
      changeType: 'UPDATE_LEARNER_STATUS',
      oldData: oldStudent,
      newData: { learnerCategory: category, learnerNotes: notes },
      fieldMap: {
        learner_category: { oldKey: 'learner_category', newKey: 'learnerCategory' },
        learner_notes: { oldKey: 'learner_notes', newKey: 'learnerNotes' }
      }
    });

    return { id: studentId, learnerCategory: category, learnerNotes: notes };
  }

  async updatePersonalDetails(studentId, data, currentUser) {
    await assertStudentAccess(studentId, currentUser);
    const oldStudent = await studentRepository.findById(studentId);
    if (!oldStudent) {
      throw new AppError('Student record not found.', 404);
    }

    const payload = { ...data };
    if (payload.courseId) {
      const [[courseRow]] = await pool.query(`SELECT id, department_id, code FROM courses WHERE id = ?`, [payload.courseId]);
      if (!courseRow) throw new AppError('Selected course not found.', 400);
      payload.course = courseRow.code;
      if (currentUser?.role === ROLES.ADMIN) {
        payload.departmentId = courseRow.department_id;
      }
    }
    if (currentUser?.role !== ROLES.ADMIN) {
      delete payload.departmentId;
    }

    await studentRepository.updatePersonalDetails(studentId, payload);

    await logStudentChange({
      studentId,
      currentUser,
      changeType: 'UPDATE_PERSONAL',
      oldData: oldStudent,
      newData: data,
      fieldMap: {
        first_name: { oldKey: 'first_name', newKey: 'firstName' },
        last_name: { oldKey: 'last_name', newKey: 'lastName' },
        email: { oldKey: 'email', newKey: 'email' },
        phone: { oldKey: 'phone', newKey: 'phone' },
        parent_phone: { oldKey: 'parent_phone', newKey: 'parentPhone' },
        father_name: { oldKey: 'father_name', newKey: 'fatherName' },
        mother_name: { oldKey: 'mother_name', newKey: 'motherName' },
        blood_group: { oldKey: 'blood_group', newKey: 'bloodGroup' },
        address: { oldKey: 'address', newKey: 'address' },
        course: { oldKey: 'course', newKey: 'course' },
        profile_image_url: { oldKey: 'profile_image_url', newKey: 'profileImageUrl' }
      }
    });

    return studentRepository.findById(studentId);
  }

  async deleteStudent(studentId, currentUser) {
    await assertStudentAccess(studentId, currentUser);
    const student = await studentRepository.findById(studentId);
    if (!student) {
      throw new AppError('Student record not found.', 404);
    }
    await studentRepository.hardDelete(studentId);
    return true;
  }

  async getChangeLogs(studentId, currentUser, query = {}) {
    await assertStudentAccess(studentId, currentUser);
    return getStudentChangeLogs({ studentId, page: query.page, limit: query.limit });
  }

  async getAllChangeLogs(currentUser, query = {}) {
    const departmentId = isDeptLeadRole(currentUser.role) ? currentUser.departmentId : null;
    return getStudentChangeLogs({ departmentId, page: query.page, limit: query.limit });
  }
}

export default new StudentService();
