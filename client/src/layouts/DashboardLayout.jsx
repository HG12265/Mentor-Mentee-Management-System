import React, { useState } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import api from '../services/api.service';
import { API_ROUTES } from '../constants';
import { Avatar } from '../components/common/Avatar';
import { StatusBadge } from '../components/common/StatusBadge';
import { Modal } from '../components/common/Modal';
import { Input } from '../components/common/Input';
import { Button } from '../components/common/Button';
import { getMeetings, markMeetingRead } from '../modules/dashboard/services/meeting.service';
import {
  GraduationCap,
  LayoutDashboard,
  Users,
  UserCheck,
  MessageSquare,
  Award,
  Briefcase,
  FileSpreadsheet,
  Settings,
  LogOut,
  Menu,
  X,
  Building2,
  KeyRound,
  Lock,
  HeartHandshake,
  FileBadge,
  Bell,
  Calendar,
  Clock,
  ClipboardCheck,
  FolderGit2
} from 'lucide-react';

export const DashboardLayout = () => {
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Change Password modal state
  const [isPwdModalOpen, setIsPwdModalOpen] = useState(false);
  const [pwdForm, setPwdForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [isChangingPwd, setIsChangingPwd] = useState(false);

  // Meeting Notifications Bell state
  const [meetingNotifications, setMeetingNotifications] = useState([]);
  const [isNotifModalOpen, setIsNotifModalOpen] = useState(false);
  const [selectedNotif, setSelectedNotif] = useState(null);

  React.useEffect(() => {
    if (!user) return;
    getMeetings()
      .then((res) => setMeetingNotifications(res.data || []))
      .catch(() => {});
  }, [user, location.pathname]);

  const unreadNotifCount = user?.role === 'Student'
    ? meetingNotifications.filter((m) => !m.is_read).length
    : meetingNotifications.length;

  const handleOpenNotification = async (meeting) => {
    setSelectedNotif(meeting);
    if (user?.role === 'Student' && !meeting.is_read) {
      try {
        await markMeetingRead(meeting.id);
        setMeetingNotifications((prev) =>
          prev.map((m) => (m.id === meeting.id ? { ...m, is_read: 1 } : m))
        );
      } catch {
        // ignore
      }
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (!pwdForm.currentPassword || !pwdForm.newPassword) {
      showToast('Please fill in all password fields.', 'error');
      return;
    }
    if (pwdForm.newPassword.length < 6) {
      showToast('New password must be at least 6 characters long.', 'error');
      return;
    }
    if (pwdForm.newPassword !== pwdForm.confirmPassword) {
      showToast('New password and confirm password do not match.', 'error');
      return;
    }

    setIsChangingPwd(true);
    try {
      await api.put(API_ROUTES.AUTH.CHANGE_PASSWORD, {
        currentPassword: pwdForm.currentPassword,
        newPassword: pwdForm.newPassword
      });
      showToast('Password updated successfully!', 'success');
      setPwdForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setIsPwdModalOpen(false);
    } catch (error) {
      showToast(error.message || 'Failed to change password.', 'error');
    } finally {
      setIsChangingPwd(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navSections =
    user?.role === 'Dept HOD' || user?.role === 'Dept Coordinator'
      ? [
          {
            heading: 'My Mentoring',
            items: [
              { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
              { label: 'My Mentees', path: '/students', icon: Users },
              { label: 'Counselling', path: '/counselling', icon: MessageSquare },
              { label: 'My Reviews', path: '/reviews', icon: ClipboardCheck },
              { label: 'My Projects', path: '/projects', icon: FolderGit2 },
              { label: 'My Meetings', path: '/meetings', icon: Calendar },
              { label: 'Achievements', path: '/achievements', icon: Award },
              { label: 'Certificates', path: '/certificates', icon: FileBadge },
              { label: 'Placements', path: '/placements', icon: Briefcase },
              { label: 'Reports', path: '/reports', icon: FileSpreadsheet }
            ]
          },
          {
            heading: 'Department Management',
            items: [
              { label: 'Dept Students', path: '/dept/students', icon: Users },
              { label: 'Dept Mentors', path: '/dept/mentors', icon: UserCheck },
              { label: 'Dept Counselling', path: '/dept/counselling', icon: MessageSquare },
              { label: 'Dept Meetings', path: '/dept/meetings', icon: Calendar },
              { label: 'Dept Projects', path: '/dept/projects', icon: FolderGit2 },
              ...(user?.role === 'Dept HOD'
                ? [{ label: 'Review Approvals', path: '/dept/review-approvals', icon: ClipboardCheck }]
                : []),
              { label: 'Settings & Audit', path: '/settings', icon: Settings }
            ]
          }
        ]
      : [
          {
            heading: null,
            items: [
              { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard, roles: ['Admin', 'Psychology Staff', 'Mentor', 'Student'] },
              { label: 'Counselling Requests', path: '/psychology-dashboard', icon: HeartHandshake, roles: ['Psychology Staff'] },
              { label: 'Departments & Courses', path: '/departments', icon: Building2, roles: ['Admin'] },
              { label: 'Psychology Staff', path: '/psychology-staff', icon: HeartHandshake, roles: ['Admin'] },
              { label: 'My Record Profile', path: '/students/me', icon: Users, roles: ['Student'] },
              { label: user?.role === 'Mentor' ? 'My Mentees' : 'Students', path: '/students', icon: Users, roles: ['Admin', 'Mentor'] },
              { label: 'Mentors', path: '/mentors', icon: UserCheck, roles: ['Admin'] },
              { label: 'Counselling', path: '/counselling', icon: MessageSquare, roles: ['Admin', 'Mentor', 'Student'] },
              { label: 'Reviews', path: '/reviews', icon: ClipboardCheck, roles: ['Admin', 'Mentor'] },
              { label: 'Projects', path: '/projects', icon: FolderGit2, roles: ['Admin', 'Mentor', 'Student'] },
              { label: 'Meetings', path: '/meetings', icon: Calendar, roles: ['Admin', 'Mentor', 'Student'] },
              { label: 'Achievements', path: '/achievements', icon: Award, roles: ['Admin', 'Mentor', 'Student'] },
              { label: 'Certificates', path: '/certificates', icon: FileBadge, roles: ['Admin', 'Mentor', 'Student'] },
              { label: 'Placements', path: '/placements', icon: Briefcase, roles: ['Admin', 'Mentor', 'Student'] },
              { label: 'Reports', path: '/reports', icon: FileSpreadsheet, roles: ['Admin', 'Mentor', 'Student'] },
              { label: 'Settings & Audit', path: '/settings', icon: Settings, roles: ['Admin'] }
            ].filter((item) => user && item.roles.includes(user.role))
          }
        ];

  const roleVariant = {
    Admin: 'danger',
    'Dept HOD': 'warning',
    'Dept Coordinator': 'info',
    'Psychology Staff': 'purple',
    Mentor: 'success',
    Student: 'info'
  };

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-slate-900/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 w-64 bg-slate-900 text-white flex flex-col transition-transform duration-300 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Brand Logo */}
        <div className="h-16 flex items-center justify-between px-6 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-brand-600 text-white">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold tracking-tight text-white leading-tight">MentorSystem</h2>
              <p className="text-[10px] text-slate-400 font-medium">Computer Science Dept</p>
            </div>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-slate-400 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 px-4 py-5 space-y-5 overflow-y-auto">
          {navSections.map((section, sIdx) => (
            <div key={sIdx} className="space-y-1.5">
              {section.heading && (
                <div className="px-3 pb-1 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                  {section.heading}
                </div>
              )}
              {section.items.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setSidebarOpen(false)}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-brand-600 text-white shadow-sm'
                        : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                    }`}
                  >
                    <Icon className={`h-4 w-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>

        {/* Sidebar Footer User Info */}
        <div className="p-4 border-t border-slate-800">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3 truncate">
              <Avatar name={user?.email || 'User'} size="sm" />
              <div className="truncate">
                <p className="text-xs font-semibold text-white truncate">{user?.email}</p>
                <StatusBadge status={user?.role || 'Guest'} variant={roleVariant[user?.role] || 'default'} size="sm" />
              </div>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <button
                onClick={() => setIsPwdModalOpen(true)}
                title="Change Password"
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white transition-colors cursor-pointer"
              >
                <KeyRound className="h-4 w-4" />
              </button>
              <button
                onClick={handleLogout}
                title="Sign Out"
                className="p-1.5 rounded-lg text-slate-400 hover:bg-rose-500/20 hover:text-rose-400 transition-colors cursor-pointer"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Topbar Header */}
        <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30 shadow-2xs">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 text-slate-600 hover:bg-slate-100 rounded-lg"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h1 className="text-base font-semibold text-slate-800">
              Department Mentor-Mentee Portal
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setSelectedNotif(null);
                setIsNotifModalOpen(true);
              }}
              title="Meeting Notifications"
              className="relative inline-flex items-center justify-center p-2 rounded-lg text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-200 transition-colors cursor-pointer"
            >
              <Bell className="w-4 h-4 text-[#000064]" />
              {unreadNotifCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-600 text-white text-[10px] font-bold flex items-center justify-center shadow-xs">
                  {unreadNotifCount}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => setIsPwdModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-200 transition-colors cursor-pointer"
            >
              <KeyRound className="w-3.5 h-3.5 text-[#000064]" />
              <span className="hidden sm:inline">Change Password</span>
            </button>
            <div className="text-right hidden sm:block">
              <span className="text-xs text-slate-500 font-medium block">Academic Session</span>
              <span className="text-xs font-semibold text-brand-700 bg-brand-50 px-2 py-0.5 rounded-full border border-brand-100">
                2025-2026
              </span>
            </div>
          </div>
        </header>

        {/* Dynamic Route View */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>

      {/* Meeting Notifications Modal (Bell Icon) */}
      <Modal
        isOpen={isNotifModalOpen}
        onClose={() => { setIsNotifModalOpen(false); setSelectedNotif(null); }}
        title="Meeting Notifications"
        size="md"
      >
        {selectedNotif ? (
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-indigo-50 border border-indigo-200 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <StatusBadge status={selectedNotif.meeting_type || 'Online'} variant="info" size="sm" />
                <span className="text-xs font-mono text-slate-600">{selectedNotif.meeting_date}</span>
              </div>
              <h3 className="text-base font-bold text-slate-900">{selectedNotif.title}</h3>
              <div className="flex flex-wrap items-center gap-3 text-xs text-slate-700 font-semibold">
                <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5 text-indigo-600" /> {selectedNotif.meeting_time}</span>
                {selectedNotif.duration && (
                  <span className="px-2 py-0.5 rounded bg-white border border-indigo-200 text-indigo-700">
                    Duration: {selectedNotif.duration}
                  </span>
                )}
              </div>
              {selectedNotif.mentor_name && (
                <p className="text-xs text-slate-700"><strong>Mentor:</strong> {selectedNotif.mentor_name}</p>
              )}
              {selectedNotif.agenda && (
                <p className="text-xs text-slate-700 bg-white p-2.5 rounded-lg border border-indigo-100">
                  <strong>Purpose:</strong> {selectedNotif.agenda}
                </p>
              )}
              <p className="text-xs text-slate-700 break-all">
                <strong>{selectedNotif.meeting_type === 'Online' ? 'Online Meeting Link:' : 'Venue:'}</strong> {selectedNotif.venue_or_link}
              </p>
            </div>
            <div className="flex justify-between pt-2">
              <Button variant="outline" size="sm" onClick={() => setSelectedNotif(null)}>
                Back to All Notifications
              </Button>
              <Button size="sm" onClick={() => { setIsNotifModalOpen(false); navigate('/meetings'); }}>
                Open Meetings Page
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {meetingNotifications.length === 0 ? (
              <p className="text-xs text-slate-500 text-center py-6">No meeting notifications available.</p>
            ) : (
              <div className="max-h-72 overflow-y-auto space-y-2">
                {meetingNotifications.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => handleOpenNotification(m)}
                    className={`w-full text-left p-3 rounded-xl border transition-all cursor-pointer ${
                      user?.role === 'Student' && !m.is_read
                        ? 'bg-indigo-50/70 border-indigo-300 hover:bg-indigo-100/70'
                        : 'bg-white border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-slate-900 truncate">{m.title}</span>
                      {user?.role === 'Student' && !m.is_read && (
                        <span className="px-1.5 py-0.5 rounded bg-rose-600 text-white text-[10px] font-bold shrink-0">NEW</span>
                      )}
                    </div>
                    <div className="flex items-center gap-3 text-[11px] text-slate-500 mt-1 font-mono">
                      <span>{m.meeting_date}</span>
                      <span>{m.meeting_time}</span>
                      {m.duration && <span>({m.duration})</span>}
                    </div>
                  </button>
                ))}
              </div>
            )}
            <div className="flex justify-end pt-2 border-t border-slate-100">
              <Button size="sm" variant="outline" onClick={() => { setIsNotifModalOpen(false); navigate('/meetings'); }}>
                View All Meetings
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Change Password Modal (Available for All Roles) */}
      <Modal
        isOpen={isPwdModalOpen}
        onClose={() => setIsPwdModalOpen(false)}
        title="Change Account Password"
        size="sm"
      >
        <form onSubmit={handleChangePassword} className="space-y-4">
          <Input
            label="Current Password *"
            type="password"
            placeholder="Enter current password"
            icon={Lock}
            value={pwdForm.currentPassword}
            onChange={(e) => setPwdForm({ ...pwdForm, currentPassword: e.target.value })}
            required
          />
          <Input
            label="New Password *"
            type="password"
            placeholder="Minimum 6 characters"
            icon={KeyRound}
            value={pwdForm.newPassword}
            onChange={(e) => setPwdForm({ ...pwdForm, newPassword: e.target.value })}
            required
          />
          <Input
            label="Confirm New Password *"
            type="password"
            placeholder="Re-enter new password"
            icon={KeyRound}
            value={pwdForm.confirmPassword}
            onChange={(e) => setPwdForm({ ...pwdForm, confirmPassword: e.target.value })}
            required
          />
          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
            <Button variant="outline" onClick={() => setIsPwdModalOpen(false)} disabled={isChangingPwd}>
              Cancel
            </Button>
            <Button type="submit" isLoading={isChangingPwd}>
              Update Password
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
