export const ROLES = {
  ADMIN: 'Admin',
  DEPT_HOD: 'Dept HOD',
  DEPT_COORDINATOR: 'Dept Coordinator',
  PSYCHOLOGY_STAFF: 'Psychology Staff',
  MENTOR: 'Mentor',
  STUDENT: 'Student'
};

export const isDeptLeadRole = (role) =>
  role === ROLES.DEPT_HOD || role === ROLES.DEPT_COORDINATOR;

export const SEMESTERS = [
  { value: 1, label: 'Semester 1' },
  { value: 2, label: 'Semester 2' },
  { value: 3, label: 'Semester 3' },
  { value: 4, label: 'Semester 4' }
];

export const COURSES = [
  { value: 'MCA', label: 'MCA - Master of Computer Applications' },
  { value: 'M.Sc CS', label: 'M.Sc Computer Science' },
  { value: 'M.Sc DC', label: 'M.Sc Digital Communications' }
];

export const INSTITUTION = {
  UNIVERSITY: 'Periyar University',
  DEPARTMENT: 'Department of Computer Science'
};

export const LEARNER_CATEGORIES = {
  NORMAL: 'Normal',
  SLOW: 'Slow Learner',
  ADVANCED: 'Advanced Learner'
};

export const COUNSELLING_CATEGORIES = [
  'Academic',
  'Attendance',
  'Career',
  'Personal',
  'Disciplinary'
];

export const ACHIEVEMENT_CATEGORIES = [
  'Technical',
  'Sports',
  'Cultural',
  'Academic',
  'Certification',
  'Hackathon',
  'SWAYAM'
];

export const ACHIEVEMENT_LEVELS = [
  'Department',
  'College',
  'State',
  'National',
  'International'
];

export const PLACEMENT_TYPES = [
  'On-Campus',
  'Off-Campus',
  'Internship',
  'Higher Studies'
];

export const PLACEMENT_STATUSES = [
  'Selected',
  'In-Process',
  'Appeared'
];

export const STORAGE_KEYS = {
  AUTH_TOKEN: 'mentor_mentee_token',
  USER_INFO: 'mentor_mentee_user'
};

export const API_ROUTES = {
  AUTH: {
    LOGIN: '/api/v1/auth/login',
    ME: '/api/v1/auth/me',
    CHANGE_PASSWORD: '/api/v1/auth/change-password'
  },
  STUDENTS: '/api/v1/students',
  MENTORS: '/api/v1/mentors',
  COUNSELLING: '/api/v1/counselling',
  ACHIEVEMENTS: '/api/v1/achievements',
  PLACEMENTS: '/api/v1/placements',
  REPORTS: '/api/v1/reports',
  SETTINGS: '/api/v1/settings'
};
