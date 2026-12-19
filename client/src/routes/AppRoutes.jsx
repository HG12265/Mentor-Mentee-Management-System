import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { HomePage } from '../modules/home/pages/HomePage';
import { LoginPage } from '../modules/auth/pages/LoginPage';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { DashboardPage } from '../modules/dashboard/DashboardPage';
import { StudentListPage } from '../modules/students/pages/StudentListPage';
import { StudentDetailPage } from '../modules/students/pages/StudentDetailPage';
import { CreateStudentPage } from '../modules/students/pages/CreateStudentPage';
import { MentorListPage } from '../modules/mentors/pages/MentorListPage';
import { AllocateMenteesPage } from '../modules/mentors/pages/AllocateMenteesPage';
import { AutoAssignMenteesPage } from '../modules/mentors/pages/AutoAssignMenteesPage';
import { CounsellingListPage } from '../modules/counselling/pages/CounsellingListPage';
import { AchievementListPage } from '../modules/achievements/pages/AchievementListPage';
import { CertificatesPage } from '../modules/certificates/pages/CertificatesPage';
import { PlacementListPage } from '../modules/placements/pages/PlacementListPage';
import { ReportsPage } from '../modules/reports/pages/ReportsPage';
import { MeetingsPage } from '../modules/meetings/pages/MeetingsPage';
import { SettingsPage } from '../modules/settings/pages/SettingsPage';
import { DepartmentManagementPage } from '../modules/department/pages/DepartmentManagementPage';
import { DeptStudentsPage } from '../modules/department/pages/DeptStudentsPage';
import { DeptMeetingsPage } from '../modules/department/pages/DeptMeetingsPage';
import { DepartmentCatalogPage } from '../modules/departments/pages/DepartmentCatalogPage';
import { PsychologyStaffPage } from '../modules/psychology/pages/PsychologyStaffPage';
import { PsychologyDashboardPage } from '../modules/psychology/pages/PsychologyDashboardPage';
import { ReviewsPage } from '../modules/reviews/pages/ReviewsPage';
import { ProjectsPage } from '../modules/projects/pages/ProjectsPage';
import { DeveloperPage } from '../modules/developer/pages/DeveloperPage';
import { ProtectedRoute } from './ProtectedRoute';

// Simple placeholder page for feature modules to be added
const ModulePlaceholder = ({ title }) => (
  <div className="bg-white rounded-xl p-8 border border-slate-200 shadow-xs text-center">
    <h2 className="text-xl font-bold text-slate-800 mb-2">{title} Module</h2>
    <p className="text-sm text-slate-500 max-w-md mx-auto">
      This feature module is ready in the architecture. Core authentication and foundation are fully implemented.
    </p>
  </div>
);

const UnauthorizedPage = () => (
  <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
    <div className="bg-white rounded-2xl p-8 max-w-md w-full border border-slate-200 shadow-xl text-center">
      <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4 font-bold text-lg">
        403
      </div>
      <h2 className="text-xl font-bold text-slate-900">Access Denied</h2>
      <p className="text-sm text-slate-500 mt-2 mb-6">
        You do not have permission to view this resource. Contact your department administrator.
      </p>
      <a
        href="/dashboard"
        className="inline-flex items-center justify-center px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-lg text-sm font-semibold transition-colors"
      >
        Return to Dashboard
      </a>
    </div>
  </div>
);

export const AppRoutes = () => {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<HomePage />} />
      <Route path="/dev" element={<DeveloperPage />} />
      <Route path="/developer" element={<DeveloperPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/unauthorized" element={<UnauthorizedPage />} />

      {/* Protected Routes inside Dashboard Layout */}
      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/students" element={<StudentListPage />} />
          <Route path="/students/new" element={<CreateStudentPage />} />
          <Route path="/students/:id" element={<StudentDetailPage />} />
          <Route path="/mentors" element={<MentorListPage />} />
          <Route element={<ProtectedRoute requiredPermission="MENTOR_ASSIGN" />}>
            <Route path="/mentors/auto-assign" element={<AutoAssignMenteesPage />} />
          </Route>
          <Route path="/mentors/:id/assign" element={<AllocateMenteesPage />} />
          <Route path="/counselling" element={<CounsellingListPage />} />
          <Route path="/meetings" element={<MeetingsPage />} />
          <Route path="/achievements" element={<AchievementListPage />} />
          <Route path="/certificates" element={<CertificatesPage />} />
          <Route path="/placements" element={<PlacementListPage />} />
          <Route path="/reports" element={<ReportsPage />} />
          <Route path="/department" element={<DepartmentManagementPage />} />
          <Route element={<ProtectedRoute allowedRoles={['Dept HOD', 'Dept Coordinator']} />}>
            <Route path="/dept/students" element={<DeptStudentsPage />} />
            <Route path="/dept/mentors" element={<DepartmentManagementPage defaultTab="mentors" />} />
            <Route path="/dept/counselling" element={<DepartmentManagementPage defaultTab="counselling" />} />
            <Route path="/dept/meetings" element={<DeptMeetingsPage />} />
            <Route path="/dept/projects" element={<ProjectsPage mode="department" />} />
          </Route>
          <Route element={<ProtectedRoute allowedRoles={['Dept HOD']} />}>
            <Route path="/dept/review-approvals" element={<ReviewsPage mode="approvals" />} />
          </Route>
          <Route path="/departments" element={<DepartmentCatalogPage />} />
          <Route path="/psychology-staff" element={<PsychologyStaffPage />} />
          <Route path="/psychology-dashboard" element={<PsychologyDashboardPage />} />
          <Route path="/reviews" element={<ReviewsPage mode="mentoring" />} />
          <Route path="/projects" element={<ProjectsPage mode="mentoring" />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Route>
      </Route>

      {/* Fallback Redirect */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};
