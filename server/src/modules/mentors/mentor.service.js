import mentorRepository from './mentor.repository.js';
import authRepository from '../auth/auth.repository.js';
import pool from '../../config/db.js';
import { hashPassword } from '../../utils/hashUtils.js';
import AppError from '../../utils/AppError.js';
import { ROLES, isDeptLeadRole } from '../../constants/constants.js';

function shuffleArray(items) {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function compareStudentsSequentially(a, b) {
  const regA = String(a.register_number || '');
  const regB = String(b.register_number || '');
  const cmp = regA.localeCompare(regB, undefined, { numeric: true, sensitivity: 'base' });
  if (cmp !== 0) return cmp;
  return Number(a.id) - Number(b.id);
}

class MentorService {
  async resolveRoleIdByName(roleName) {
    const [rows] = await pool.query(`SELECT id FROM roles WHERE name = ? LIMIT 1`, [roleName]);
    if (rows.length > 0) return rows[0].id;

    if (roleName === ROLES.DEPT_COORDINATOR) {
      const [ins] = await pool.query(
        `INSERT INTO roles (name, description) VALUES (?, ?)`,
        [ROLES.DEPT_COORDINATOR, 'Department Faculty Coordinator - Equal rights as Dept HOD for assigned department']
      );
      return ins.insertId;
    }
    if (roleName === ROLES.DEPT_HOD) return 4;
    return 2;
  }

  resolveDeptRoleSelection(data = {}) {
    const rawRole = data.deptRole ? String(data.deptRole).trim() : null;
    const isHodFlag =
      rawRole === ROLES.DEPT_HOD ||
      data.isHod === true ||
      data.isHod === 'true' ||
      data.isHod === 1 ||
      data.isHod === 'Yes';
    const isCoordFlag =
      !isHodFlag &&
      (rawRole === ROLES.DEPT_COORDINATOR ||
        data.isCoordinator === true ||
        data.isCoordinator === 'true' ||
        data.isCoordinator === 1 ||
        data.isCoordinator === 'Yes');

    if (isHodFlag) {
      return { roleName: ROLES.DEPT_HOD, isHod: 1, isCoordinator: 0 };
    }
    if (isCoordFlag) {
      return { roleName: ROLES.DEPT_COORDINATOR, isHod: 0, isCoordinator: 1 };
    }
    return { roleName: ROLES.MENTOR, isHod: 0, isCoordinator: 0 };
  }

  async getMentors(filters, currentUser) {
    const departmentId = isDeptLeadRole(currentUser?.role) ? currentUser.departmentId : null;
    return mentorRepository.findAll({ ...filters, departmentId });
  }

  async getMentorById(mentorId, currentUser) {
    const mentor = await mentorRepository.findById(mentorId);
    if (!mentor) {
      throw new AppError('Mentor record not found', 404);
    }
    if (isDeptLeadRole(currentUser?.role) && mentor.department_id !== currentUser.departmentId) {
      throw new AppError('Access Denied: You can only view mentors in your department.', 403);
    }
    return mentor;
  }

  async createMentor(mentorData, currentUser) {
    const existingUser = await authRepository.findUserByEmail(mentorData.email);
    if (existingUser) {
      throw new AppError('A user with this email address already exists.', 400);
    }

    const canAssignDeptLead = currentUser?.role === ROLES.ADMIN;
    const roleSelection = canAssignDeptLead
      ? this.resolveDeptRoleSelection(mentorData)
      : { roleName: ROLES.MENTOR, isHod: 0, isCoordinator: 0 };
    const roleId = await this.resolveRoleIdByName(roleSelection.roleName);
    const defaultPassword = mentorData.password || 'mentor123';
    const passwordHash = await hashPassword(defaultPassword);

    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();

      const deptId = isDeptLeadRole(currentUser?.role) && currentUser.departmentId
        ? currentUser.departmentId
        : (mentorData.departmentId || 1);

      const [userResult] = await connection.query(
        `INSERT INTO users (role_id, department_id, email, password_hash, status) VALUES (?, ?, ?, ?, 'Active')`,
        [roleId, deptId, mentorData.email, passwordHash]
      );
      const newUserId = userResult.insertId;

      const autoEmpId = `FAC-${Date.now().toString().slice(-6)}`;

      const [mentorResult] = await connection.query(
        `INSERT INTO mentors (user_id, department_id, employee_id, first_name, last_name, designation, phone, profile_image_url, is_hod, is_coordinator) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          newUserId,
          deptId,
          autoEmpId,
          mentorData.firstName,
          mentorData.lastName || null,
          mentorData.designation || null,
          mentorData.phone || null,
          mentorData.profileImageUrl || null,
          roleSelection.isHod,
          roleSelection.isCoordinator
        ]
      );

      await connection.commit();
      connection.release();

      return {
        id: mentorResult.insertId,
        userId: newUserId,
        employeeId: autoEmpId,
        deptRole: roleSelection.roleName,
        isHod: Boolean(roleSelection.isHod),
        isCoordinator: Boolean(roleSelection.isCoordinator)
      };
    } catch (error) {
      await connection.rollback();
      connection.release();
      if (error.code === 'ER_DUP_ENTRY') {
        throw new AppError('Employee ID already registered.', 400);
      }
      throw error;
    }
  }

  async assignMentees(mentorId, studentIds, academicYear, currentUser) {
    const mentor = await mentorRepository.findById(mentorId);
    if (!mentor) {
      throw new AppError('Mentor record not found.', 404);
    }
    if (isDeptLeadRole(currentUser?.role) && mentor.department_id !== currentUser.departmentId) {
      throw new AppError('Access Denied: You can only assign mentees within your department.', 403);
    }

    if (isDeptLeadRole(currentUser?.role) && Array.isArray(studentIds) && studentIds.length > 0) {
      const [outsideDept] = await pool.query(
        `SELECT id FROM students WHERE id IN (?) AND department_id != ? AND deleted_at IS NULL`,
        [studentIds, currentUser.departmentId]
      );
      if (outsideDept.length > 0) {
        throw new AppError('Access Denied: One or more selected students belong to another department.', 403);
      }
    }

    await mentorRepository.assignMentees(mentorId, studentIds, academicYear);
    return { mentorId, assignedCount: studentIds.length, academicYear };
  }

  async updateMentor(mentorId, data, currentUser) {
    const mentor = await mentorRepository.findById(mentorId);
    if (!mentor) {
      throw new AppError('Mentor record not found.', 404);
    }
    if (isDeptLeadRole(currentUser?.role) && mentor.department_id !== currentUser.departmentId) {
      throw new AppError('Access Denied: You can only update mentors in your department.', 403);
    }

    const isAdmin = currentUser?.role === ROLES.ADMIN;
    const hasRoleChange =
      isAdmin &&
      (data.deptRole !== undefined || data.isHod !== undefined || data.isCoordinator !== undefined);
    const roleSelection = hasRoleChange ? this.resolveDeptRoleSelection(data) : null;
    const nextRoleId = roleSelection ? await this.resolveRoleIdByName(roleSelection.roleName) : null;
    const nextDeptId = isAdmin && data.departmentId ? parseInt(data.departmentId) : null;

    await pool.query(
      `UPDATE mentors 
       SET first_name = IFNULL(?, first_name),
           last_name = IFNULL(?, last_name),
           designation = IFNULL(?, designation),
           phone = IFNULL(?, phone),
           profile_image_url = IFNULL(?, profile_image_url),
           department_id = IFNULL(?, department_id),
           is_hod = IFNULL(?, is_hod),
           is_coordinator = IFNULL(?, is_coordinator),
           updated_at = NOW()
       WHERE id = ? AND deleted_at IS NULL`,
      [
        data.firstName || null,
        data.lastName || null,
        data.designation || null,
        data.phone || null,
        data.profileImageUrl || null,
        nextDeptId,
        roleSelection ? roleSelection.isHod : null,
        roleSelection ? roleSelection.isCoordinator : null,
        mentorId
      ]
    );

    if ((roleSelection || nextDeptId) && mentor.user_id) {
      await pool.query(
        `UPDATE users
         SET role_id = IFNULL(?, role_id),
             department_id = IFNULL(?, department_id)
         WHERE id = ?`,
        [nextRoleId, nextDeptId || mentor.department_id, mentor.user_id]
      );
    }
    return true;
  }

  async assignDepartmentRole(mentorId, deptRole, currentUser) {
    if (currentUser?.role !== ROLES.ADMIN) {
      throw new AppError('Only System Admin can assign Dept HOD or Dept Coordinator roles.', 403);
    }
    if (![ROLES.MENTOR, ROLES.DEPT_COORDINATOR, ROLES.DEPT_HOD].includes(deptRole)) {
      throw new AppError('Invalid department role. Choose Mentor, Dept Coordinator, or Dept HOD.', 400);
    }
    await this.updateMentor(mentorId, { deptRole }, currentUser);
    return { mentorId: Number(mentorId), deptRole };
  }

  async deleteMentor(mentorId, currentUser) {
    const mentor = await mentorRepository.findById(mentorId);
    if (!mentor) {
      throw new AppError('Mentor record not found.', 404);
    }
    if (isDeptLeadRole(currentUser?.role) && mentor.department_id !== currentUser.departmentId) {
      throw new AppError('Access Denied: You can only delete mentors in your department.', 403);
    }
    return mentorRepository.deleteMentor(mentorId);
  }

  resolveAutoAssignDepartmentId(requestedDeptId, currentUser) {
    if (isDeptLeadRole(currentUser?.role)) {
      return currentUser.departmentId;
    }
    return requestedDeptId ? parseInt(requestedDeptId, 10) : null;
  }

  async getAutoAssignContext({ batchYear, departmentId }, currentUser) {
    const scopedDepartmentId = this.resolveAutoAssignDepartmentId(departmentId, currentUser);
    return mentorRepository.getAutoAssignContext({
      departmentId: scopedDepartmentId,
      batchYear: batchYear || null
    });
  }

  async buildAutoAssignPlan(payload, currentUser) {
    const {
      batchYear,
      departmentId,
      mode = 'random',
      includeAssigned = false,
      allocations = []
    } = payload;

    if (!batchYear) {
      throw new AppError('Batch year is required.', 400);
    }
    if (!['random', 'sequential'].includes(mode)) {
      throw new AppError('Invalid assignment mode. Choose "random" or "sequential".', 400);
    }

    const scopedDepartmentId = this.resolveAutoAssignDepartmentId(departmentId, currentUser);

    // Filter out rows with 0 total requested while preserving exact staff order
    const normalizedAllocations = [];
    const requestedTotalsByCourse = {};
    const seenMentorIds = new Set();

    for (const row of allocations) {
      const mentorId = parseInt(row.mentorId, 10);
      if (!mentorId || seenMentorIds.has(mentorId)) continue;
      seenMentorIds.add(mentorId);

      const cleanCounts = {};
      let rowTotal = 0;
      for (const [courseKey, rawCount] of Object.entries(row.counts || {})) {
        const count = parseInt(rawCount, 10) || 0;
        if (count < 0) {
          throw new AppError('Mentee counts cannot be negative.', 400);
        }
        if (count > 0) {
          cleanCounts[courseKey] = count;
          rowTotal += count;
          requestedTotalsByCourse[courseKey] = (requestedTotalsByCourse[courseKey] || 0) + count;
        }
      }

      if (rowTotal > 0) {
        normalizedAllocations.push({ mentorId, counts: cleanCounts });
      }
    }

    if (normalizedAllocations.length === 0) {
      throw new AppError('Please enter at least 1 mentee count for a mentor.', 400);
    }

    // Validate all requested mentors exist and respect department scope
    const mentorIds = normalizedAllocations.map((a) => a.mentorId);
    const [mentorRows] = await pool.query(
      `SELECT m.id, m.department_id, m.employee_id, m.first_name, m.last_name, m.designation, d.name AS department_name
       FROM mentors m
       JOIN departments d ON m.department_id = d.id
       WHERE m.id IN (?) AND m.deleted_at IS NULL`,
      [mentorIds]
    );
    const mentorMap = new Map(mentorRows.map((m) => [m.id, m]));

    for (const { mentorId } of normalizedAllocations) {
      const mentor = mentorMap.get(mentorId);
      if (!mentor) {
        throw new AppError(`Mentor ID ${mentorId} was not found.`, 404);
      }
      if (scopedDepartmentId && mentor.department_id !== scopedDepartmentId) {
        throw new AppError('Access Denied: Selected mentors must belong to the target department.', 403);
      }
    }

    // Fetch eligible students and bucket by courseKey
    const eligibleStudents = await mentorRepository.findEligibleStudentsForAutoAssign({
      batchYear,
      departmentId: scopedDepartmentId,
      includeAssigned: Boolean(includeAssigned)
    });

    const studentsByCourse = {};
    for (const student of eligibleStudents) {
      if (!studentsByCourse[student.course_key]) {
        studentsByCourse[student.course_key] = [];
      }
      studentsByCourse[student.course_key].push(student);
    }

    // Validate availability per course before assigning
    const courseSummary = [];
    for (const [courseKey, requested] of Object.entries(requestedTotalsByCourse)) {
      const availableList = studentsByCourse[courseKey] || [];
      if (requested > availableList.length) {
        throw new AppError(
          `Requested ${requested} mentees for course "${courseKey}", but only ${availableList.length} eligible students are available in batch ${batchYear}.`,
          400
        );
      }
      courseSummary.push({
        courseKey,
        available: availableList.length,
        requested,
        remaining: availableList.length - requested
      });
    }

    // Order each course pool according to mode
    const orderedPoolByCourse = {};
    const cursors = {};
    for (const courseKey of Object.keys(requestedTotalsByCourse)) {
      const poolList = studentsByCourse[courseKey] || [];
      orderedPoolByCourse[courseKey] =
        mode === 'random'
          ? shuffleArray(poolList)
          : [...poolList].sort(compareStudentsSequentially);
      cursors[courseKey] = 0;
    }

    // Build assignment plan strictly in the given mentor (staff) order
    const plan = [];
    let totalAssigned = 0;

    for (const { mentorId, counts } of normalizedAllocations) {
      const mentor = mentorMap.get(mentorId);
      const assignedStudents = [];

      for (const [courseKey, count] of Object.entries(counts)) {
        const start = cursors[courseKey];
        const slice = orderedPoolByCourse[courseKey].slice(start, start + count);
        cursors[courseKey] = start + count;
        assignedStudents.push(...slice);
      }

      totalAssigned += assignedStudents.length;
      plan.push({
        mentorId,
        mentorName: `${mentor.first_name} ${mentor.last_name || ''}`.trim(),
        employeeId: mentor.employee_id,
        designation: mentor.designation,
        departmentName: mentor.department_name,
        students: assignedStudents,
        studentIds: assignedStudents.map((s) => s.id)
      });
    }

    return {
      batchYear,
      mode,
      includeAssigned: Boolean(includeAssigned),
      totalAssigned,
      courseSummary,
      plan
    };
  }

  async executeAutoAssign(payload, currentUser) {
    const {
      batchYear,
      departmentId,
      academicYear,
      includeAssigned = false,
      previewedPlan = null
    } = payload;

    const systemAcademicYear = await mentorRepository.getSystemAcademicYear();
    const resolvedFallbackAcademicYear =
      String(academicYear || systemAcademicYear || batchYear || '').trim();

    const scopedDepartmentId = this.resolveAutoAssignDepartmentId(departmentId, currentUser);

    let finalPlan;
    let totalAssigned = 0;

    if (Array.isArray(previewedPlan) && previewedPlan.length > 0) {
      // Re-validate the previewed plan before persisting
      const nonEmptyEntries = previewedPlan
        .map((entry) => ({
          mentorId: parseInt(entry.mentorId, 10),
          studentIds: Array.isArray(entry.studentIds)
            ? entry.studentIds.map((id) => parseInt(id, 10)).filter(Boolean)
            : []
        }))
        .filter((entry) => entry.mentorId && entry.studentIds.length > 0);

      if (nonEmptyEntries.length === 0) {
        throw new AppError('No assignments found to save.', 400);
      }

      const allMentorIds = [...new Set(nonEmptyEntries.map((e) => e.mentorId))];
      const allStudentIds = nonEmptyEntries.flatMap((e) => e.studentIds);
      if (new Set(allStudentIds).size !== allStudentIds.length) {
        throw new AppError('Duplicate student assignment detected in plan.', 400);
      }

      const [mentorRows] = await pool.query(
        `SELECT id, department_id FROM mentors WHERE id IN (?) AND deleted_at IS NULL`,
        [allMentorIds]
      );
      if (mentorRows.length !== allMentorIds.length) {
        throw new AppError('One or more selected mentors no longer exist.', 400);
      }
      if (scopedDepartmentId && mentorRows.some((m) => m.department_id !== scopedDepartmentId)) {
        throw new AppError('Access Denied: Selected mentors must belong to your department.', 403);
      }

      const [studentRows] = await pool.query(
        `SELECT s.id, s.department_id, s.batch_year, ma.id AS active_assignment_id
         FROM students s
         LEFT JOIN mentor_assignments ma ON s.id = ma.student_id AND ma.is_active = TRUE
         WHERE s.id IN (?) AND s.deleted_at IS NULL`,
        [allStudentIds]
      );
      if (studentRows.length !== allStudentIds.length) {
        throw new AppError('One or more selected students no longer exist.', 400);
      }
      if (scopedDepartmentId && studentRows.some((s) => s.department_id !== scopedDepartmentId)) {
        throw new AppError('Access Denied: Selected students must belong to your department.', 403);
      }
      if (batchYear && studentRows.some((s) => s.batch_year !== batchYear)) {
        throw new AppError('All assigned students must belong to the selected batch year.', 400);
      }
      if (!includeAssigned && studentRows.some((s) => s.active_assignment_id !== null)) {
        throw new AppError('Some students were already assigned before saving. Please re-generate the preview.', 409);
      }

      finalPlan = nonEmptyEntries;
      totalAssigned = allStudentIds.length;
    } else {
      const built = await this.buildAutoAssignPlan(payload, currentUser);
      finalPlan = built.plan;
      totalAssigned = built.totalAssigned;
    }

    await mentorRepository.bulkAssignMentees(finalPlan, resolvedFallbackAcademicYear);

    return {
      batchYear,
      academicYear: resolvedFallbackAcademicYear,
      assignedCount: totalAssigned,
      mentorCount: finalPlan.length
    };
  }
}

export default new MentorService();
