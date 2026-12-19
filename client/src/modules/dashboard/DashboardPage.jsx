import React from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { StatisticsWidget } from './widgets/StatisticsWidget';
import { QuickActionsWidget } from './widgets/QuickActionsWidget';
import { MeetingWidget } from './widgets/MeetingWidget';
import { StatusBadge } from '../../components/common/StatusBadge';
import { PsychologyDashboardPage } from '../psychology/pages/PsychologyDashboardPage';
import { UserCheck, ShieldCheck, GraduationCap } from 'lucide-react';

export const DashboardPage = () => {
  const { user } = useAuth();
  const role = user?.role || 'Admin';

  if (role === 'Psychology Staff') {
    return <PsychologyDashboardPage />;
  }

  const roleBanners = {
    Admin: {
      title: 'System Administrator Dashboard',
      subtitle: 'Overview of mentor allocations, student performance, and institution-wide reports.',
      icon: ShieldCheck,
      badge: 'System Admin'
    },
    'Dept HOD': {
      title: 'Department HOD Dashboard',
      subtitle: `Manage all students, faculty mentors, counselling logs, and reports for ${user?.profile?.department_name || 'your department'}.`,
      icon: ShieldCheck,
      badge: 'Head of Department'
    },
    'Dept Coordinator': {
      title: 'Department Coordinator Dashboard',
      subtitle: `Manage all students, faculty mentors, counselling logs, and reports for ${user?.profile?.department_name || 'your department'}.`,
      icon: ShieldCheck,
      badge: 'Department Coordinator'
    },
    Mentor: {
      title: 'Faculty Mentor Dashboard',
      subtitle: 'Manage your assigned mentee records, semester counselling, and achievements.',
      icon: UserCheck,
      badge: 'Faculty Mentor'
    },
    Student: {
      title: 'Student Mentee Dashboard',
      subtitle: 'Track your semester counselling logs, submit achievements, and view placement offers.',
      icon: GraduationCap,
      badge: 'Student Mentee'
    }
  };

  const currentBanner = roleBanners[role] || roleBanners.Admin;
  const BannerIcon = currentBanner.icon;

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-dept-primary to-slate-900 text-white rounded-2xl p-6 sm:p-8 shadow-xl relative overflow-hidden">
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-white text-xs font-semibold mb-3 border border-white/10 backdrop-blur-md">
              <BannerIcon className="w-3.5 h-3.5" />
              <span>{currentBanner.badge}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">{currentBanner.title}</h2>
            <p className="text-slate-300 text-sm mt-1 max-w-xl">{currentBanner.subtitle}</p>
          </div>
          <div className="shrink-0">
            <span className="text-xs text-slate-400 font-mono block">Log Context: {user?.email}</span>
          </div>
        </div>
      </div>

      {/* Statistics Cards */}
      <StatisticsWidget role={role} />

      {/* Meeting Notifications & Scheduler Widget */}
      <MeetingWidget />

      {/* Quick Action Shortcuts */}
      <QuickActionsWidget role={role} />
    </div>
  );
};
