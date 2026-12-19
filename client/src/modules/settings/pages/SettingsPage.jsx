import React, { useState, useEffect, useCallback } from 'react';
import { getSettings, updateSettings, getAuditLogs } from '../services/setting.service';
import { getAllStudentChangeLogs } from '../../students/services/student.service';
import { usePermission } from '../../../hooks/usePermission';
import { useToast } from '../../../contexts/ToastContext';
import { Button } from '../../../components/common/Button';
import { Input } from '../../../components/common/Input';
import { Table } from '../../../components/common/Table';
import { StatusBadge } from '../../../components/common/StatusBadge';
import { Pagination } from '../../../components/common/Pagination';
import { Settings, Shield, Save, History, Clock } from 'lucide-react';

export const SettingsPage = () => {
  const { showToast } = useToast();
  const { can } = usePermission();
  const canManageSettings = can('SETTINGS_MANAGE');
  const [activeTab, setActiveTab] = useState(canManageSettings ? 'settings' : 'student-changes'); // 'settings' | 'student-changes' | 'audit'

  // Settings State
  const [settings, setSettings] = useState({
    current_academic_year: '2025-2026',
    department_name: 'Department of Computer Science',
    university_name: 'Periyar University'
  });
  const [isSaving, setIsSaving] = useState(false);

  // Audit Logs State
  const [logs, setLogs] = useState([]);
  const [totalLogs, setTotalLogs] = useState(0);
  const [logPage, setLogPage] = useState(1);
  const [isLogsLoading, setIsLogsLoading] = useState(false);

  // Student Change History State
  const [studentLogs, setStudentLogs] = useState([]);
  const [totalStudentLogs, setTotalStudentLogs] = useState(0);
  const [studentLogPage, setStudentLogPage] = useState(1);
  const [isStudentLogsLoading, setIsStudentLogsLoading] = useState(false);

  useEffect(() => {
    if (!canManageSettings) return;
    const fetchSettingsData = async () => {
      try {
        const res = await getSettings();
        if (res.data) {
          setSettings((prev) => ({ ...prev, ...res.data }));
        }
      } catch (error) {
        showToast('Failed to load system settings', 'error');
      }
    };
    fetchSettingsData();
  }, [canManageSettings]);

  const fetchAuditLogsData = useCallback(async () => {
    setIsLogsLoading(true);
    try {
      const res = await getAuditLogs({ page: logPage, limit: 15 });
      setLogs(res.data || []);
      setTotalLogs(res.meta?.total || 0);
    } catch (error) {
      showToast('Failed to load audit logs', 'error');
    } finally {
      setIsLogsLoading(false);
    }
  }, [logPage]);

  const fetchStudentChangeLogsData = useCallback(async () => {
    setIsStudentLogsLoading(true);
    try {
      const res = await getAllStudentChangeLogs({ page: studentLogPage, limit: 15 });
      setStudentLogs(res.data || []);
      setTotalStudentLogs(res.meta?.total || 0);
    } catch (error) {
      showToast('Failed to load student change history', 'error');
    } finally {
      setIsStudentLogsLoading(false);
    }
  }, [studentLogPage]);

  useEffect(() => {
    if (activeTab === 'audit') {
      fetchAuditLogsData();
    } else if (activeTab === 'student-changes') {
      fetchStudentChangeLogsData();
    }
  }, [activeTab, fetchAuditLogsData, fetchStudentChangeLogsData]);

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await updateSettings(settings);
      showToast('System configuration parameters saved successfully!', 'success');
    } catch (error) {
      showToast(error.message || 'Failed to save settings', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const actionBadgeVariant = {
    USER_LOGIN: 'info',
    STUDENT_CREATE: 'success',
    STUDENT_DELETE: 'danger',
    CREATE_COUNSELLING_SESSION: 'purple',
    SUBMIT_ACHIEVEMENT: 'warning',
    VERIFY_ACHIEVEMENT: 'success',
    RECORD_PLACEMENT: 'success',
    UPDATE_SETTINGS: 'danger'
  };

  const auditHeaders = ['Timestamp', 'User Account', 'Module & Action', 'IP Address', 'Details'];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">System Administration & Audit Trail</h1>
          <p className="text-xs text-slate-500 mt-1 font-medium">
            Configure academic session defaults and monitor department audit logs.
          </p>
        </div>

        <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-lg shrink-0">
          {canManageSettings && (
            <button
              onClick={() => setActiveTab('settings')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                activeTab === 'settings' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              System Parameters
            </button>
          )}
          <button
            onClick={() => setActiveTab('student-changes')}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
              activeTab === 'student-changes' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Student Change History
          </button>
          <button
            onClick={() => setActiveTab('audit')}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
              activeTab === 'audit' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Audit Logs History
          </button>
        </div>
      </div>

      {activeTab === 'settings' && canManageSettings ? (
        /* Settings Form */
        <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-xs max-w-2xl">
          <form onSubmit={handleSaveSettings} className="space-y-4">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-3">
              <Settings className="w-4 h-4 text-brand-600" />
              Academic Department Configuration
            </h2>

            <Input
              label="Active Academic Session Year *"
              placeholder="e.g. 2025-2026"
              value={settings.current_academic_year || ''}
              onChange={(e) => setSettings({ ...settings, current_academic_year: e.target.value })}
              helperText="Determines active mentorship assignments for the current academic session."
              required
            />

            <Input
              label="Affiliated University Name *"
              placeholder="e.g. Periyar University"
              value={settings.university_name || ''}
              onChange={(e) => setSettings({ ...settings, university_name: e.target.value })}
              helperText="Printed on official Student Record Books and reports."
              required
            />

            <Input
              label="Official Department Title *"
              placeholder="e.g. Department of Computer Science"
              value={settings.department_name || ''}
              onChange={(e) => setSettings({ ...settings, department_name: e.target.value })}
              helperText="Printed on generated PDF Student Record Books and department reports."
              required
            />

            <div className="pt-4 border-t border-slate-100 flex justify-end">
              <Button type="submit" icon={Save} isLoading={isSaving}>
                Save Settings
              </Button>
            </div>
          </form>
        </div>
      ) : activeTab === 'student-changes' ? (
        /* Student Change History Table */
        <div className="space-y-4">
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex items-center justify-between">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-800 flex items-center gap-2">
              <History className="w-4 h-4 text-brand-600" />
              Student Data Change History (Who, What &amp; When)
            </h2>
            <span className="text-xs text-slate-500 font-mono">Total Changes: {totalStudentLogs}</span>
          </div>

          <Table
            headers={['When', 'Student', 'Changed By', 'Action', 'What Changed']}
            data={studentLogs}
            isLoading={isStudentLogsLoading}
            emptyMessage="No student data changes recorded yet."
            renderRow={(log) => (
              <tr key={log.id} className="hover:bg-slate-50 transition-colors">
                <td className="px-4 py-3 text-xs font-mono text-slate-500 whitespace-nowrap">
                  {log.created_at}
                </td>
                <td className="px-4 py-3 text-xs">
                  <div className="font-semibold text-slate-900">{log.student_name}</div>
                  <div className="text-[11px] font-mono text-slate-500">{log.register_number}</div>
                </td>
                <td className="px-4 py-3 text-xs">
                  <div className="font-semibold text-slate-800">{log.changed_by_email || 'System'}</div>
                  <StatusBadge status={log.changed_by_role || 'System'} variant="default" size="sm" />
                </td>
                <td className="px-4 py-3 text-xs">
                  <StatusBadge status={log.change_type} variant="info" size="sm" />
                </td>
                <td className="px-4 py-3 text-xs text-slate-700 max-w-md">
                  <div className="font-medium">{log.summary}</div>
                  <div className="text-[11px] font-mono text-slate-500 truncate" title={log.changed_fields}>
                    {log.changed_fields}
                  </div>
                </td>
              </tr>
            )}
          />

          <Pagination
            currentPage={studentLogPage}
            totalPages={Math.ceil(totalStudentLogs / 15) || 1}
            totalItems={totalStudentLogs}
            onPageChange={(p) => setStudentLogPage(p)}
          />
        </div>
      ) : (
        /* Audit Logs Table */
        <div className="space-y-4">
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex items-center justify-between">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-800 flex items-center gap-2">
              <Shield className="w-4 h-4 text-emerald-600" />
              Department Activity Audit Trail
            </h2>
            <span className="text-xs text-slate-500 font-mono">Total Logs: {totalLogs}</span>
          </div>

          <Table
            headers={auditHeaders}
            data={logs}
            isLoading={isLogsLoading}
            emptyMessage="No audit logs recorded yet."
            renderRow={(log) => (
              <tr key={log.id} className="hover:bg-slate-50 transition-colors">
                <td className="px-4 py-3 text-xs font-mono text-slate-500 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  {log.created_at}
                </td>
                <td className="px-4 py-3 text-xs font-semibold text-slate-800">
                  {log.user_email || 'System / Anonymous'}
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider bg-slate-100 px-2 py-0.5 rounded">
                      {log.module}
                    </span>
                    <StatusBadge
                      status={log.action}
                      variant={actionBadgeVariant[log.action] || 'default'}
                    />
                  </div>
                </td>
                <td className="px-4 py-3 text-xs font-mono text-slate-500">
                  {log.ip_address}
                </td>
                <td className="px-4 py-3 text-xs text-slate-600 font-mono truncate max-w-xs" title={log.details}>
                  {log.details || '-'}
                </td>
              </tr>
            )}
          />

          <Pagination
            currentPage={logPage}
            totalPages={Math.ceil(totalLogs / 15) || 1}
            totalItems={totalLogs}
            onPageChange={(p) => setLogPage(p)}
          />
        </div>
      )}
    </div>
  );
};
