import React from 'react';
import { Link } from 'react-router-dom';
import { PlusCircle, FileText, UserPlus, Award, Upload } from 'lucide-react';

export const QuickActionsWidget = ({ role }) => {
  const actionsByRole = {
    Admin: [
      { label: 'Add New Student', path: '/students', icon: UserPlus, color: 'text-brand-600 border-brand-200 bg-brand-50/50' },
      { label: 'Add Mentor', path: '/mentors', icon: PlusCircle, color: 'text-emerald-600 border-emerald-200 bg-emerald-50/50' },
      { label: 'Generate Reports', path: '/reports', icon: FileText, color: 'text-purple-600 border-purple-200 bg-purple-50/50' }
    ],
    'Dept HOD': [
      { label: 'Dept Students', path: '/dept/students', icon: UserPlus, color: 'text-brand-600 border-brand-200 bg-brand-50/50' },
      { label: 'Review Approvals', path: '/dept/review-approvals', icon: PlusCircle, color: 'text-emerald-600 border-emerald-200 bg-emerald-50/50' },
      { label: 'Department Reports', path: '/reports', icon: FileText, color: 'text-purple-600 border-purple-200 bg-purple-50/50' }
    ],
    'Dept Coordinator': [
      { label: 'Dept Students', path: '/dept/students', icon: UserPlus, color: 'text-brand-600 border-brand-200 bg-brand-50/50' },
      { label: 'Dept Meetings', path: '/dept/meetings', icon: PlusCircle, color: 'text-emerald-600 border-emerald-200 bg-emerald-50/50' },
      { label: 'Overall Reports', path: '/reports', icon: FileText, color: 'text-purple-600 border-purple-200 bg-purple-50/50' }
    ],
    Mentor: [
      { label: 'Log Counselling Session', path: '/counselling', icon: PlusCircle, color: 'text-brand-600 border-brand-200 bg-brand-50/50' },
      { label: 'Review Achievements', path: '/achievements', icon: Award, color: 'text-amber-600 border-amber-200 bg-amber-50/50' },
      { label: 'Mentee PDF Record', path: '/reports', icon: FileText, color: 'text-emerald-600 border-emerald-200 bg-emerald-50/50' }
    ],
    Student: [
      { label: 'Upload Achievement', path: '/achievements', icon: Upload, color: 'text-indigo-600 border-indigo-200 bg-indigo-50/50' },
      { label: 'View Counselling Remarks', path: '/counselling', icon: FileText, color: 'text-emerald-600 border-emerald-200 bg-emerald-50/50' },
      { label: 'My Mentor Record Book', path: '/reports', icon: FileText, color: 'text-brand-600 border-brand-200 bg-brand-50/50' }
    ]
  };

  const actions = actionsByRole[role] || actionsByRole.Admin;

  return (
    <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-xs mb-6">
      <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700 mb-4">Quick Department Actions</h3>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {actions.map((action, idx) => {
          const Icon = action.icon;
          return (
            <Link
              key={idx}
              to={action.path}
              className={`flex items-center gap-3 p-3.5 rounded-lg border transition-all hover:scale-[1.01] hover:shadow-xs font-medium text-xs ${action.color}`}
            >
              <Icon className="h-5 w-5 shrink-0" />
              <span>{action.label}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
};
