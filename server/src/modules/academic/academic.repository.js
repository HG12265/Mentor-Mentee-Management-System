import pool from '../../config/db.js';

class AcademicRepository {
  async findByStudent(studentId) {
    const [rows] = await pool.query(
      `SELECT * FROM student_academic_marks WHERE student_id = ? ORDER BY semester_no ASC`,
      [studentId]
    );
    return rows;
  }

  async upsert(studentId, semesterNo, data) {
    const { internal_marks, university_marks, total_marks, grade, cgpa, percentage, arrear_count, arrear_subjects } = data;
    await pool.query(
      `INSERT INTO student_academic_marks
         (student_id, semester_no, internal_marks, university_marks, total_marks, grade, cgpa, percentage, arrear_count, arrear_subjects)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         internal_marks   = VALUES(internal_marks),
         university_marks = VALUES(university_marks),
         total_marks      = VALUES(total_marks),
         grade            = VALUES(grade),
         cgpa             = VALUES(cgpa),
         percentage       = VALUES(percentage),
         arrear_count     = VALUES(arrear_count),
         arrear_subjects  = VALUES(arrear_subjects),
         updated_at       = NOW()`,
      [studentId, semesterNo, internal_marks, university_marks, total_marks, grade, cgpa, percentage, arrear_count || 0, arrear_subjects || null]
    );
  }
}

class AttendanceRepository {
  async findByStudent(studentId) {
    const [rows] = await pool.query(
      `SELECT * FROM student_attendance WHERE student_id = ? ORDER BY semester_no ASC`,
      [studentId]
    );
    return rows;
  }

  async upsert(studentId, semesterNo, data) {
    const { attendance_percentage, shortage_days, total_working_days, days_present } = data;
    await pool.query(
      `INSERT INTO student_attendance
         (student_id, semester_no, attendance_percentage, shortage_days, total_working_days, days_present)
       VALUES (?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         attendance_percentage = VALUES(attendance_percentage),
         shortage_days         = VALUES(shortage_days),
         total_working_days    = VALUES(total_working_days),
         days_present          = VALUES(days_present),
         updated_at            = NOW()`,
      [studentId, semesterNo, attendance_percentage, shortage_days || 0, total_working_days || null, days_present || null]
    );
  }
}

class ObservationRepository {
  async findByStudent(studentId) {
    const [rows] = await pool.query(
      `SELECT mo.*, CONCAT(m.first_name, ' ', COALESCE(m.last_name,'')) AS mentor_name
       FROM mentor_observations mo
       LEFT JOIN mentors m ON mo.mentor_id = m.id
       WHERE mo.student_id = ?
       ORDER BY mo.semester_no ASC`,
      [studentId]
    );
    return rows;
  }

  async upsert(studentId, semesterNo, data) {
    const {
      mentor_id, academic_year, communication_skills, behaviour, discipline,
      leadership, programming_skills, attendance_rating, participation,
      overall_improvement, mentor_remarks
    } = data;

    await pool.query(
      `INSERT INTO mentor_observations
         (student_id, semester_no, mentor_id, academic_year, communication_skills, behaviour,
          discipline, leadership, programming_skills, attendance_rating, participation,
          overall_improvement, mentor_remarks)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         communication_skills = VALUES(communication_skills),
         behaviour            = VALUES(behaviour),
         discipline           = VALUES(discipline),
         leadership           = VALUES(leadership),
         programming_skills   = VALUES(programming_skills),
         attendance_rating    = VALUES(attendance_rating),
         participation        = VALUES(participation),
         overall_improvement  = VALUES(overall_improvement),
         mentor_remarks       = VALUES(mentor_remarks),
         updated_at           = NOW()`,
      [studentId, semesterNo, mentor_id || null, academic_year || '2025-2026',
       communication_skills, behaviour, discipline, leadership,
       programming_skills, attendance_rating, participation, overall_improvement, mentor_remarks || null]
    );
  }

  async delete(id) {
    await pool.query(`DELETE FROM mentor_observations WHERE id = ?`, [id]);
  }
}

export const academicRepository   = new AcademicRepository();
export const attendanceRepository  = new AttendanceRepository();
export const observationRepository = new ObservationRepository();
