import pool from '../config/db.js';

/**
 * Records a structured audit entry whenever student data is created, updated, or deleted.
 * Captures who changed it (user id, email, role), what changed (old -> new), and when (created_at).
 */
export const logStudentChange = async ({
  studentId,
  currentUser,
  changeType,
  oldData = {},
  newData = {},
  fieldMap = null,
  summary = null
}) => {
  try {
    const changedFields = {};

    if (fieldMap) {
      for (const [label, keys] of Object.entries(fieldMap)) {
        const oldKey = typeof keys === 'string' ? keys : keys.oldKey;
        const newKey = typeof keys === 'string' ? keys : keys.newKey;
        const incoming = newData[newKey];
        if (incoming === undefined) continue;

        const oldVal = oldData[oldKey] ?? null;
        const newVal = incoming === '' ? null : incoming;

        if (String(oldVal ?? '') !== String(newVal ?? '')) {
          changedFields[label] = { old: oldVal, new: newVal };
        }
      }
    } else if (changeType === 'CREATE' || changeType === 'DELETE') {
      Object.assign(changedFields, newData);
    }

    const changedKeys = Object.keys(changedFields);
    if (changedKeys.length === 0 && changeType !== 'CREATE' && changeType !== 'DELETE') {
      return;
    }

    const computedSummary =
      summary ||
      (changeType === 'CREATE'
        ? 'Created student record'
        : changeType === 'DELETE'
          ? 'Deleted student record'
          : `Updated ${changedKeys.join(', ')}`);

    await pool.query(
      `INSERT INTO student_change_logs
       (student_id, changed_by_user_id, changed_by_email, changed_by_role, change_type, changed_fields, summary)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        studentId,
        currentUser?.id || null,
        currentUser?.email || 'System',
        currentUser?.role || 'System',
        changeType,
        JSON.stringify(changedFields),
        computedSummary.slice(0, 255)
      ]
    );
  } catch (error) {
    console.error('Failed to log student change:', error.message);
  }
};

export const getStudentChangeLogs = async ({ studentId = null, departmentId = null, page = 1, limit = 20 }) => {
  const offset = (parseInt(page) - 1) * parseInt(limit);
  let query = `
    SELECT scl.*,
           s.register_number,
           CONCAT(s.first_name, ' ', IFNULL(s.last_name, '')) AS student_name,
           s.department_id
    FROM student_change_logs scl
    JOIN students s ON scl.student_id = s.id
    WHERE 1=1
  `;
  const params = [];

  if (studentId) {
    query += ` AND scl.student_id = ?`;
    params.push(studentId);
  }

  if (departmentId) {
    query += ` AND s.department_id = ?`;
    params.push(departmentId);
  }

  const countQuery = `SELECT COUNT(*) AS total FROM (${query}) AS count_table`;
  const [countRows] = await pool.query(countQuery, params);
  const total = countRows[0] ? countRows[0].total : 0;

  query += ` ORDER BY scl.id DESC LIMIT ? OFFSET ?`;
  params.push(parseInt(limit), offset);

  const [rows] = await pool.query(query, params);
  return { logs: rows, total, page: parseInt(page), limit: parseInt(limit) };
};
