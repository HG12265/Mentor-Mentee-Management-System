import React, { useEffect, useState } from 'react';
import { Users, UserCheck, MessageSquare, Award, Briefcase, TrendingUp } from 'lucide-react';
import api from '../../../services/api.service';

export const StatisticsWidget = ({ role }) => {
  const [stats, setStats] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    const fetchLiveStats = async () => {
      setIsLoading(true);
      try {
        let liveData = null;
        try {
          const res = await api.get('/api/v1/reports/dashboard-stats');
          // Handle response object structure cleanly
          liveData = res?.data ? res.data : res;
        } catch (err) {
          console.warn('Primary stats endpoint fallback to public-stats:', err);
          const fallback = await api.get('/api/v1/reports/public-stats');
          const fb = fallback?.data ? fallback.data : fallback;
          liveData = {
            role: 'Admin',
            totalStudents: fb?.students || 0,
            totalMentors: fb?.mentors || 0,
            totalSessions: 0,
            totalPlacements: fb?.placements || 0,
            assignedMentees: fb?.students || 0,
            mySessions: 0,
            slowLearnerMentees: 0,
            pendingAchievements: fb?.achievements || 0
          };
        }

        if (isMounted && liveData) {
          setStats(liveData);
        }
      } catch (err) {
        console.warn('Failed to fetch real-time dashboard stats:', err);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    fetchLiveStats();
    return () => { isMounted = false; };
  }, [role]);

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {[1, 2, 3, 4].map((n) => (
          <div key={n} className="bg-white rounded-xl p-5 border border-slate-200 shadow-xs flex items-center justify-between animate-pulse">
            <div className="space-y-2">
              <div className="h-3 w-24 bg-slate-200 rounded"></div>
              <div className="h-7 w-16 bg-slate-300 rounded"></div>
              <div className="h-2.5 w-20 bg-slate-150 rounded"></div>
            </div>
            <div className="w-12 h-12 rounded-xl bg-slate-200"></div>
          </div>
        ))}
      </div>
    );
  }

  // Calculate cards based on real-time DB stats response
  let cards = [];
  const roleUpper = (role || stats?.role || '').toUpperCase();

  if (roleUpper === 'ADMIN' || roleUpper === 'DEPT HOD' || roleUpper === 'DEPT COORDINATOR' || roleUpper.includes('ADMIN') || roleUpper.includes('HOD') || roleUpper.includes('COORDINATOR')) {
    cards = [
      {
        label: 'Total Enrolled Students',
        value: stats?.totalStudents ?? 0,
        change: 'Real-time Student Count',
        icon: Users,
        color: 'bg-[#000064]'
      },
      {
        label: 'Assigned Faculty Mentors',
        value: stats?.totalMentors ?? 0,
        change: 'Department Faculty Roster',
        icon: UserCheck,
        color: 'bg-emerald-600'
      },
      {
        label: 'Counselling Sessions',
        value: stats?.totalSessions ?? 0,
        change: 'Log Sessions Recorded',
        icon: MessageSquare,
        color: 'bg-purple-600'
      },
      {
        label: 'Placements & Job Offers',
        value: stats?.totalPlacements ?? 0,
        change: 'Student Placements Active',
        icon: Briefcase,
        color: 'bg-amber-600'
      }
    ];
  } else if (roleUpper === 'MENTOR' || roleUpper.includes('MENTOR')) {
    cards = [
      {
        label: 'My Allocated Mentees',
        value: stats?.assignedMentees ?? 0,
        change: 'Active Mentees Assigned',
        icon: Users,
        color: 'bg-[#000064]'
      },
      {
        label: 'Sessions Conducted',
        value: stats?.mySessions ?? 0,
        change: 'Recorded Counselling Logs',
        icon: MessageSquare,
        color: 'bg-emerald-600'
      },
      {
        label: 'Slow Learner Mentees',
        value: stats?.slowLearnerMentees ?? 0,
        change: 'Academic Focus Required',
        icon: TrendingUp,
        color: 'bg-rose-600'
      },
      {
        label: 'Pending Achievements',
        value: stats?.pendingAchievements ?? 0,
        change: 'Awaiting Faculty Verification',
        icon: Award,
        color: 'bg-amber-600'
      }
    ];
  } else {
    // Student Role
    cards = [
      {
        label: 'Current Enrolled Semester',
        value: stats?.currentSemester || 'Semester 1',
        change: `Batch Year: ${stats?.batchYear || 'N/A'}`,
        icon: Users,
        color: 'bg-[#000064]'
      },
      {
        label: 'Counselling Sessions',
        value: `${stats?.counsellingCount ?? 0} Sessions`,
        change: 'Recorded Mentorship Logs',
        icon: MessageSquare,
        color: 'bg-emerald-600'
      },
      {
        label: 'Achievements Uploaded',
        value: `${stats?.achievementsCount ?? 0} Records`,
        change: 'Certificates & Extra-Curricular',
        icon: Award,
        color: 'bg-purple-600'
      },
      {
        label: 'Placements & Offers',
        value: `${stats?.placementsCount ?? 0} Offers`,
        change: 'Department Placement Records',
        icon: Briefcase,
        color: 'bg-amber-600'
      }
    ];
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {cards.map((card, idx) => {
        const Icon = card.icon;
        return (
          <div key={idx} className="bg-white rounded-xl p-5 border border-slate-200 shadow-xs flex items-center justify-between">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">{card.label}</p>
              <h3 className="text-2xl font-black text-slate-900 font-serif">{card.value}</h3>
              <p className="text-xs text-slate-500 mt-1 font-medium">{card.change}</p>
            </div>
            <div className={`p-3 rounded-xl text-white shadow-md shrink-0 ${card.color}`}>
              <Icon className="h-6 w-6" />
            </div>
          </div>
        );
      })}
    </div>
  );
};
