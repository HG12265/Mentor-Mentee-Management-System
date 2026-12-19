import pool from '../../config/db.js';
import { sendResponse } from '../../utils/apiResponse.js';

class SettingController {
  async getSettings(req, res, next) {
    try {
      const [rows] = await pool.query(`SELECT * FROM system_settings`);
      const settingsMap = {};
      rows.forEach(r => { settingsMap[r.setting_key] = r.setting_value; });
      return sendResponse(res, 200, 'System settings fetched', settingsMap);
    } catch (error) {
      next(error);
    }
  }

  async updateSettings(req, res, next) {
    try {
      const { settings } = req.body;
      if (settings && typeof settings === 'object') {
        for (const [key, value] of Object.entries(settings)) {
          await pool.query(
            `INSERT INTO system_settings (setting_key, setting_value) VALUES (?, ?)
             ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value), updated_at = NOW()`,
            [key, value]
          );
        }
      }
      return sendResponse(res, 200, 'System settings updated successfully');
    } catch (error) {
      next(error);
    }
  }

  async getAuditLogs(req, res, next) {
    try {
      const page = parseInt(req.query.page || '1');
      const limit = parseInt(req.query.limit || '15');
      const offset = (page - 1) * limit;

      const [logs] = await pool.query(
        `SELECT al.*, u.email as user_email 
         FROM audit_logs al 
         LEFT JOIN users u ON al.user_id = u.id 
         ORDER BY al.id DESC 
         LIMIT ? OFFSET ?`,
        [limit, offset]
      );

      const [countRows] = await pool.query(`SELECT COUNT(*) as total FROM audit_logs`);
      const total = countRows[0] ? countRows[0].total : 0;

      return sendResponse(res, 200, 'Audit logs retrieved', logs, { total, page, limit });
    } catch (error) {
      next(error);
    }
  }
}

export default new SettingController();
