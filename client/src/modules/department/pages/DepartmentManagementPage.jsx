import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../../services/api.service';
import { useAuth } from '../../../contexts/AuthContext';
import { useToast } from '../../../contexts/ToastContext';
import { getStudents, deleteStudent, getAllStudentChangeLogs } from '../../students/services/student.service';
import { getMentors } from '../../mentors/services/mentor.service';
import { getCounsellingSessions } from '../../counselling/services/counselling.service';
import { getAchievements, verifyAchievement } from '../../achievements/services/achievement.service';
import { getPlacements } from '../../placements/services/placement.service';
import { Table } from '../../../components/common/Table';
import { Button } from '../../../components/common/Button';
import { SearchBox } from '../../../components/common/SearchBox';
import { StatusBadge } from '../../../components/common/StatusBadge';
import { Avatar } from '../../../components/common/Avatar';
import { Pagination } from '../../../components/common/Pagination';
import { ConfirmDialog } from '../../../components/common/ConfirmDialog';
import {
  Building2,
  Users,
  UserCheck,
  MessageSquare,
  Award,
  Briefcase,
  History,
  Eye,
  Trash2,
  Link as LinkIcon,
  UserPlus,
  CheckCircle,
  XCircle,
  Wand2
} from 'lucide-react';

export const DepartmentManagementPage = ({ defaultTab = 'mentors' }) => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState(defaultTab);
  const [stats, setStats] = useState(null);

  useEffect(() => {
    setActiveTab(defaultTab);
  }, [defaultTab]);

  // Students state
  const [students, setStudents] = useState([]);
  const [studentTotal, setStudentTotal] = useState(0);
  const [studentPage, setStudentPage] = useState(1);
  const [studentSearch, setStudentSearch] = useState('');
  const [deleteTargetId, setDeleteTargetId] = useState(null);

  // Mentors state
  const [mentors, setMentors] = useState([]);
  const [mentorTotal, setMentorTotal] = useState(0);
  const [mentorPage, setMentorPage] = useState(1);

  // Counselling state
  const [sessions, setSessions] = useState([]);
  const [sessionTotal, setSessionTotal] = useState(0);
  const [sessionPage, setSessionPage] = useState(1);

  // Achievements state
  const [achievements, setAchievements] = useState([]);
  const [achTotal, setAchTotal] = useState(0);
  const [achPage, setAchPage] = useState(1);

  // Placements state
  const [placements, setPlacements] = useState([]);
  const [placeTotal, setPlaceTotal] = useState(0);
  const [placePage, setPlacePage] = useState(1);

  // Change History state
  const [changeLogs, setChangeLogs] = useState([]);
  const [logTotal, setLogTotal] = useState(0);
  const [logPage, setLogPage] = useState(1);

  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    api.get('/api/v1/reports/dashboard-stats')
      .then((res) => setStats(res.data || res))
      .catch(() => {});
  }, []);

  const loadTabData = useCallback(async () => {
    setIsLoading(true);
    try {
      if (activeTab === 'students') {
        const res = await getStudents({ search: studentSearch, page: studentPage, limit: 10, scope: 'department' });
        setStudents(res.data || []);
        setStudentTotal(res.meta?.total || 0);
      } else if (activeTab === 'mentors') {
        const res = await getMentors({ page: mentorPage, limit: 10 });
        setMentors(res.data || []);
        setMentorTotal(res.meta?.total || 0);
      } else if (activeTab === 'counselling') {
        const res = await getCounsellingSessions({ page: sessionPage, limit: 10, scope: 'department' });
        setSessions(res.data || []);
        setSessionTotal(res.meta?.total || 0);
      } else if (activeTab === 'achievements') {
        const res = await getAchievements({ page: achPage, limit: 10, scope: 'department' });
        setAchievements(res.data || []);
        setAchTotal(res.meta?.total || 0);
      } else if (activeTab === 'placements') {
        const res = await getPlacements({ page: placePage, limit: 10, scope: 'department' });
        setPlacements(res.data || []);
        setPlaceTotal(res.meta?.total || 0);
      } else if (activeTab === 'history') {
        const res = await getAllStudentChangeLogs({ page: logPage, limit: 15 });
        setChangeLogs(res.data || []);
        setLogTotal(res.meta?.total || 0);
      }
    } catch (error) {
      showToast(error.message || 'Failed to load department records', 'error');
    } finally {
      setIsLoading(false);
    }
  }, [activeTab, studentSearch, studentPage, mentorPage, sessionPage, achPage, placePage, logPage, showToast]);

  useEffect(() => {
    loadTabData();
  }, [loadTabData]);

  const handleDeleteStudent = async () => {
    if (!deleteTargetId) return;
    try {
      await deleteStudent(deleteTargetId);
      showToast('Student deleted successfully', 'success');
      setDeleteTargetId(null);
      loadTabData();
    } catch (error) {
      showToast(error.message || 'Failed to delete student', 'error');
    }
  };

  const handleVerifyAchievement = async (id, status) => {
    try {
      await verifyAchievement(id, status);
      showToast(`Achievement ${status.toLowerCase()}`, 'success');
      loadTabData();
    } catch (error) {
      showToast(error.message || 'Failed to update achievement status', 'error');
    }
  };

  const tabs = [
    { id: 'students', label: 'All Dept Students', icon: Users },
    { id: 'mentors', label: 'Dept Mentors & Allocation', icon: UserCheck },
    { id: 'counselling', label: 'Dept Counselling', icon: MessageSquare },
    { id: 'achievements', label: 'Dept Achievements', icon: Award },
    { id: 'placements', label: 'Dept Placements', icon: Briefcase },
    { id: 'history', label: 'Student Change History', icon: History }
  ];

  const deptName = user?.profile?.department_name || 'Your Department';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-slate-900 via-[#000064] to-slate-900 text-white rounded-2xl p-6 shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 text-amber-200 text-xs font-bold mb-2 border border-amber-400/30">
            <Building2 className="w-3.5 h-3.5" />
            <span>{user?.role === 'Dept Coordinator' ? 'Department Coordinator Control Center' : 'Department HOD Control Center'}</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight">{deptName} — Full Management</h1>
          <p className="text-xs text-slate-300 mt-1">
            Monitor and manage all students, faculty mentors, allocations, counselling, achievements, placements, and audit history in your department.
          </p>
        </div>
        <div className="flex flex-wrap gap-2 shrink-0">
          <Button size="sm" variant="outline" className="bg-white/10 text-white border-white/20 hover:bg-white/20" onClick={() => navigate('/mentors')}>
            Manage Mentors
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-xs text-slate-500 font-semibold">Dept Students</span>
          <p className="text-2xl font-bold text-slate-900 mt-1">{stats?.totalStudents ?? 0}</p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-xs text-slate-500 font-semibold">Dept Mentors</span>
          <p className="text-2xl font-bold text-emerald-700 mt-1">{stats?.totalMentors ?? 0}</p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-xs text-slate-500 font-semibold">Counselling Sessions</span>
          <p className="text-2xl font-bold text-purple-700 mt-1">{stats?.totalSessions ?? 0}</p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-xs text-slate-500 font-semibold">Placements / Slow Learners</span>
          <p className="text-2xl font-bold text-amber-700 mt-1">
            {stats?.totalPlacements ?? 0} <span className="text-xs font-normal text-slate-500">/ {stats?.slowLearnersCount ?? 0} slow</span>
          </p>
        </div>
      </div>

      {/* Active section content is selected directly from the sidebar */}

      {/* TAB: All Dept Students */}
      {activeTab === 'students' && (
        <div className="space-y-4">
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
            <SearchBox
              value={studentSearch}
              onChange={(val) => { setStudentSearch(val); setStudentPage(1); }}
              placeholder="Search department students by name, register no, or email..."
            />
          </div>
          <Table
            headers={['Student', 'Batch / Sem', 'Assigned Mentor', 'Category', 'Actions']}
            data={students}
            isLoading={isLoading}
            emptyMessage="No students found in this department."
            renderRow={(s) => (
              <tr key={s.id} className="hover:bg-slate-50 text-xs">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2.5">
                    <Avatar name={`${s.first_name} ${s.last_name || ''}`} src={s.profile_image_url} size="sm" />
                    <div>
                      <span className="font-bold text-slate-900 block">{s.first_name} {s.last_name}</span>
                      <span className="font-mono text-[11px] text-slate-500">{s.register_number}</span>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 text-slate-600">{s.batch_year} · Sem {s.current_semester}</td>
                <td className="px-4 py-3 text-slate-700 font-medium">{s.mentor_name || <span className="text-slate-400 italic">Unassigned</span>}</td>
                <td className="px-4 py-3"><StatusBadge status={s.learner_category || 'Normal'} variant="info" size="sm" /></td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <Button size="sm" variant="outline" icon={Eye} onClick={() => navigate(`/students/${s.id}`)}>View</Button>
                    <Button size="sm" variant="danger" icon={Trash2} onClick={() => setDeleteTargetId(s.id)}>Delete</Button>
                  </div>
                </td>
              </tr>
            )}
          />
          <Pagination currentPage={studentPage} totalPages={Math.ceil(studentTotal / 10) || 1} totalItems={studentTotal} onPageChange={setStudentPage} />
        </div>
      )}

      {/* TAB: Dept Mentors */}
      {activeTab === 'mentors' && (
        <div className="space-y-4">
          <Table
            headers={['Faculty Mentor', 'Designation', 'Mentees Allocated']}
            data={mentors}
            isLoading={isLoading}
            emptyMessage="No faculty mentors found in this department."
            renderRow={(m) => (
              <tr key={m.id} className="hover:bg-slate-50 text-xs">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2.5">
                    <Avatar name={`${m.first_name} ${m.last_name || ''}`} src={m.profile_image_url} size="sm" />
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-slate-900">{m.first_name} {m.last_name}</span>
                        {Boolean(m.is_hod) && <StatusBadge status="Dept HOD" variant="warning" size="sm" />}
                        {Boolean(m.is_coordinator) && !Boolean(m.is_hod) && (
                          <StatusBadge status="Dept Coordinator" variant="info" size="sm" />
                        )}
                      </div>
                      <span className="font-mono text-[11px] text-slate-500">{m.email}</span>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 text-slate-600">{m.designation || 'Assistant Professor'}</td>
                <td className="px-4 py-3 font-semibold text-purple-700">{m.assigned_mentee_count || 0} Mentees</td>
              </tr>
            )}
          />
          <Pagination currentPage={mentorPage} totalPages={Math.ceil(mentorTotal / 10) || 1} totalItems={mentorTotal} onPageChange={setMentorPage} />
        </div>
      )}

      {/* TAB: Dept Counselling */}
      {activeTab === 'counselling' && (
        <div className="space-y-4">
          <Table
            headers={['Date', 'Student', 'Mentor', 'Category', 'Discussion Summary']}
            data={sessions}
            isLoading={isLoading}
            emptyMessage="No counselling sessions recorded in this department."
            renderRow={(cs) => (
              <tr key={cs.id} className="hover:bg-slate-50 text-xs">
                <td className="px-4 py-3 font-mono text-slate-500">{cs.session_date}</td>
                <td className="px-4 py-3 font-semibold text-slate-900">{cs.student_first_name} {cs.student_last_name} ({cs.register_number})</td>
                <td className="px-4 py-3 text-slate-700">{cs.mentor_name}</td>
                <td className="px-4 py-3"><StatusBadge status={cs.category} variant="info" size="sm" /></td>
                <td className="px-4 py-3 text-slate-600 max-w-md truncate">{cs.discussion_summary}</td>
              </tr>
            )}
          />
          <Pagination currentPage={sessionPage} totalPages={Math.ceil(sessionTotal / 10) || 1} totalItems={sessionTotal} onPageChange={setSessionPage} />
        </div>
      )}

      {/* TAB: Dept Achievements */}
      {activeTab === 'achievements' && (
        <div className="space-y-4">
          <Table
            headers={['Student', 'Title', 'Category / Level', 'Status', 'Actions']}
            data={achievements}
            isLoading={isLoading}
            emptyMessage="No student achievements in this department."
            renderRow={(a) => (
              <tr key={a.id} className="hover:bg-slate-50 text-xs">
                <td className="px-4 py-3 font-semibold text-slate-900">{a.student_first_name} {a.student_last_name} ({a.register_number})</td>
                <td className="px-4 py-3 text-slate-800 font-medium">{a.title}</td>
                <td className="px-4 py-3 text-slate-600">{a.category} · {a.achievement_level}</td>
                <td className="px-4 py-3"><StatusBadge status={a.verification_status} variant={a.verification_status === 'Approved' ? 'success' : a.verification_status === 'Rejected' ? 'danger' : 'warning'} size="sm" /></td>
                <td className="px-4 py-3">
                  {a.verification_status === 'Pending' && (
                    <div className="flex items-center gap-1.5">
                      <Button size="sm" variant="outline" icon={CheckCircle} onClick={() => handleVerifyAchievement(a.id, 'Approved')}>Approve</Button>
                      <Button size="sm" variant="danger" icon={XCircle} onClick={() => handleVerifyAchievement(a.id, 'Rejected')}>Reject</Button>
                    </div>
                  )}
                </td>
              </tr>
            )}
          />
          <Pagination currentPage={achPage} totalPages={Math.ceil(achTotal / 10) || 1} totalItems={achTotal} onPageChange={setAchPage} />
        </div>
      )}

      {/* TAB: Dept Placements */}
      {activeTab === 'placements' && (
        <div className="space-y-4">
          <Table
            headers={['Student', 'Type', 'Company / Institution', 'Designation', 'Package (LPA)', 'Status']}
            data={placements}
            isLoading={isLoading}
            emptyMessage="No placement records in this department."
            renderRow={(p) => (
              <tr key={p.id} className="hover:bg-slate-50 text-xs">
                <td className="px-4 py-3 font-semibold text-slate-900">{p.student_first_name} {p.student_last_name} ({p.register_number})</td>
                <td className="px-4 py-3">{p.placement_type}</td>
                <td className="px-4 py-3 font-medium text-slate-800">{p.company_or_institution}</td>
                <td className="px-4 py-3 text-slate-600">{p.designation || '—'}</td>
                <td className="px-4 py-3 font-mono">{p.package_lpa ? `${p.package_lpa} LPA` : '—'}</td>
                <td className="px-4 py-3"><StatusBadge status={p.status} variant="success" size="sm" /></td>
              </tr>
            )}
          />
          <Pagination currentPage={placePage} totalPages={Math.ceil(placeTotal / 10) || 1} totalItems={placeTotal} onPageChange={setPlacePage} />
        </div>
      )}

      {/* TAB: Dept Change History */}
      {activeTab === 'history' && (
        <div className="space-y-4">
          <Table
            headers={['When', 'Student', 'Changed By', 'Action', 'What Changed']}
            data={changeLogs}
            isLoading={isLoading}
            emptyMessage="No student data changes recorded in this department yet."
            renderRow={(log) => (
              <tr key={log.id} className="hover:bg-slate-50 text-xs">
                <td className="px-4 py-3 font-mono text-slate-500 whitespace-nowrap">{log.created_at}</td>
                <td className="px-4 py-3">
                  <div className="font-semibold text-slate-900">{log.student_name}</div>
                  <div className="text-[11px] font-mono text-slate-500">{log.register_number}</div>
                </td>
                <td className="px-4 py-3">
                  <div className="font-semibold text-slate-800">{log.changed_by_email || 'System'}</div>
                  <StatusBadge status={log.changed_by_role || 'System'} variant="default" size="sm" />
                </td>
                <td className="px-4 py-3"><StatusBadge status={log.change_type} variant="info" size="sm" /></td>
                <td className="px-4 py-3 text-slate-700 max-w-md">
                  <div className="font-medium">{log.summary}</div>
                  <div className="text-[11px] font-mono text-slate-500 truncate" title={log.changed_fields}>{log.changed_fields}</div>
                </td>
              </tr>
            )}
          />
          <Pagination currentPage={logPage} totalPages={Math.ceil(logTotal / 15) || 1} totalItems={logTotal} onPageChange={setLogPage} />
        </div>
      )}

      <ConfirmDialog
        isOpen={!!deleteTargetId}
        title="Delete Student"
        message="Are you sure you want to delete this student record? This action cannot be undone."
        confirmLabel="Delete Student"
        variant="danger"
        onConfirm={handleDeleteStudent}
        onCancel={() => setDeleteTargetId(null)}
      />
    </div>
  );
};
