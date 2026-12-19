import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { createStudent } from '../services/student.service';
import { getDepartments } from '../../departments/services/department.service';
import { useAuth } from '../../../contexts/AuthContext';
import { useToast } from '../../../contexts/ToastContext';
import { Button } from '../../../components/common/Button';
import { Input } from '../../../components/common/Input';
import { Select } from '../../../components/common/Select';
import { Textarea } from '../../../components/common/Textarea';
import { SEMESTERS, COURSES, isDeptLeadRole } from '../../../constants';
import { BulkExcelUploadModal } from '../components/BulkExcelUploadModal';
import {
  ArrowLeft,
  UserPlus,
  User,
  BookOpen,
  Calendar,
  ShieldCheck,
  Save,
  CheckCircle,
  FileSpreadsheet
} from 'lucide-react';

export const CreateStudentPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showToast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isBulkUploadOpen, setIsBulkUploadOpen] = useState(false);
  const [departments, setDepartments] = useState([]);

  // Form State
  const [formData, setFormData] = useState({
    // Basic Credentials & Course
    registerNumber: '',
    email: '',
    password: 'student123',
    firstName: '',
    lastName: '',
    batchYear: '2024-2026',
    currentSemester: 1,
    departmentId: user?.profile?.department_id || 1,
    courseId: '',
    course: 'MCA',

    // Personal & Contact Info
    fatherName: '',
    motherName: '',
    phone: '',
    parentPhone: '',
    bloodGroup: 'O+',
    address: '',

    // Academic Marks (Semester-wise)
    academicMarks: {
      semesterNo: 1,
      internalMarks: '',
      universityMarks: '',
      totalMarks: '',
      grade: 'A',
      cgpa: '',
      percentage: '',
      arrearCount: 0,
      arrearSubjects: ''
    },

    // Attendance
    attendance: {
      semesterNo: 1,
      totalWorkingDays: 120,
      daysPresent: '',
      attendancePercentage: '',
      shortageDays: 0
    }
  });

  useEffect(() => {
    getDepartments()
      .then((res) => {
        const list = res.data || [];
        setDepartments(list);
        const defaultDeptId = isDeptLeadRole(user?.role) && user?.profile?.department_id
          ? user.profile.department_id
          : (list[0]?.id || 1);
        const deptObj = list.find((d) => d.id === defaultDeptId) || list[0];
        const firstCourse = deptObj?.courses?.[0];
        setFormData((prev) => ({
          ...prev,
          departmentId: defaultDeptId,
          courseId: firstCourse ? firstCourse.id : '',
          course: firstCourse ? firstCourse.code : prev.course
        }));
      })
      .catch(() => {});
  }, [user]);

  const selectedDept = departments.find((d) => String(d.id) === String(formData.departmentId));
  const availableCourses = selectedDept?.courses || [];

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleDepartmentChange = (newDeptId) => {
    const deptObj = departments.find((d) => String(d.id) === String(newDeptId));
    const firstCourse = deptObj?.courses?.[0];
    setFormData((prev) => ({
      ...prev,
      departmentId: parseInt(newDeptId),
      courseId: firstCourse ? firstCourse.id : '',
      course: firstCourse ? firstCourse.code : ''
    }));
  };

  const handleCourseChange = (newCourseId) => {
    const courseObj = availableCourses.find((c) => String(c.id) === String(newCourseId));
    setFormData((prev) => ({
      ...prev,
      courseId: newCourseId ? parseInt(newCourseId) : '',
      course: courseObj ? courseObj.code : prev.course
    }));
  };

  const handleAcademicChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      academicMarks: { ...prev.academicMarks, [field]: value }
    }));
  };

  const handleAttendanceChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      attendance: { ...prev.attendance, [field]: value }
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.registerNumber || !formData.firstName || !formData.email || !formData.batchYear) {
      showToast('Please fill all mandatory fields (Register No, Name, Email, Batch)', 'error');
      return;
    }

    setIsSubmitting(true);
    try {
      await createStudent({
        ...formData,
        currentSemester: parseInt(formData.currentSemester),
        academicMarks: {
          ...formData.academicMarks,
          semesterNo: parseInt(formData.academicMarks.semesterNo),
          arrearCount: parseInt(formData.academicMarks.arrearCount || 0)
        },
        attendance: {
          ...formData.attendance,
          semesterNo: parseInt(formData.attendance.semesterNo),
          totalWorkingDays: parseInt(formData.attendance.totalWorkingDays || 120),
          shortageDays: parseInt(formData.attendance.shortageDays || 0)
        }
      });

      showToast('Student Mentee registered successfully with complete profile!', 'success');
      navigate('/students');
    } catch (error) {
      showToast(error.message || 'Failed to register student', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      {/* Header */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate('/students')}
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 hover:text-brand-600 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Student Directory</span>
        </button>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            icon={FileSpreadsheet}
            onClick={() => setIsBulkUploadOpen(true)}
            className="bg-white text-purple-700 border-purple-200 hover:bg-purple-50"
          >
            Bulk Excel Upload
          </Button>
          <Button variant="outline" size="sm" onClick={() => navigate('/students')} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button icon={Save} size="sm" onClick={handleSubmit} isLoading={isSubmitting}>
            Save & Register Student
          </Button>
        </div>
      </div>

      {/* Page Title Card */}
      <div className="bg-gradient-to-r from-slate-900 via-dept-primary to-slate-900 text-white rounded-2xl p-6 sm:p-8 shadow-xl">
        <div className="flex items-center gap-4">
          <div className="p-3.5 rounded-2xl bg-white/10 border border-white/20 text-white shrink-0">
            <UserPlus className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-white">Student Registration & Record Intake</h1>
            <p className="text-slate-300 text-xs mt-1">
              Add student credentials, demographic contact details, initial academic performance, and attendance records.
            </p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* SECTION 1: Academic Identity & Login Credentials */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-3">
            <ShieldCheck className="w-4 h-4 text-brand-600" />
            1. Identity & Account Credentials
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Register Number *"
              placeholder="e.g. 710022104001"
              value={formData.registerNumber}
              onChange={(e) => handleChange('registerNumber', e.target.value)}
              required
            />
            <Input
              label="Email Address *"
              type="email"
              placeholder="e.g. student@department.edu"
              value={formData.email}
              onChange={(e) => handleChange('email', e.target.value)}
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Input
              label="First Name *"
              placeholder="e.g. Anand"
              value={formData.firstName}
              onChange={(e) => handleChange('firstName', e.target.value)}
              required
            />
            <Input
              label="Last Name"
              placeholder="e.g. Sharma"
              value={formData.lastName}
              onChange={(e) => handleChange('lastName', e.target.value)}
            />
            <Input
              label="Default Password"
              type="password"
              placeholder="student123"
              value={formData.password}
              onChange={(e) => handleChange('password', e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <Input
              label="Batch Year *"
              placeholder="e.g. 2024-2026"
              value={formData.batchYear}
              onChange={(e) => handleChange('batchYear', e.target.value)}
              required
            />
            <Select
              label="Current Semester *"
              value={formData.currentSemester}
              onChange={(e) => handleChange('currentSemester', e.target.value)}
              options={SEMESTERS}
            />
            <Select
              label="Department *"
              value={formData.departmentId}
              disabled={isDeptLeadRole(user?.role)}
              onChange={(e) => handleDepartmentChange(e.target.value)}
              options={
                departments.length > 0
                  ? departments.map((d) => ({ value: d.id, label: `${d.code} — ${d.name}` }))
                  : [{ value: 1, label: 'CS — Department of Computer Science' }]
              }
            />
            <Select
              label="Course *"
              value={formData.courseId}
              onChange={(e) => handleCourseChange(e.target.value)}
              options={
                availableCourses.length > 0
                  ? availableCourses.map((c) => ({ value: c.id, label: `${c.code} — ${c.name}` }))
                  : COURSES.map((c) => ({ value: '', label: c.label }))
              }
            />
          </div>
        </div>

        {/* SECTION 2: Personal & Contact Info */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-3">
            <User className="w-4 h-4 text-purple-600" />
            2. Personal, Family & Contact Information
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select
              label="Blood Group"
              value={formData.bloodGroup}
              onChange={(e) => handleChange('bloodGroup', e.target.value)}
              options={[
                { value: 'O+', label: 'O+' },
                { value: 'O-', label: 'O-' },
                { value: 'A+', label: 'A+' },
                { value: 'A-', label: 'A-' },
                { value: 'B+', label: 'B+' },
                { value: 'B-', label: 'B-' },
                { value: 'AB+', label: 'AB+' },
                { value: 'AB-', label: 'AB-' }
              ]}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Father's Name"
              placeholder="Father's full name"
              value={formData.fatherName}
              onChange={(e) => handleChange('fatherName', e.target.value)}
            />
            <Input
              label="Mother's Name"
              placeholder="Mother's full name"
              value={formData.motherName}
              onChange={(e) => handleChange('motherName', e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Student Phone Number"
              placeholder="e.g. 9123456780"
              value={formData.phone}
              onChange={(e) => handleChange('phone', e.target.value)}
            />
            <Input
              label="Parent / Guardian Contact Number"
              placeholder="e.g. 9876501234"
              value={formData.parentPhone}
              onChange={(e) => handleChange('parentPhone', e.target.value)}
            />
          </div>

          <Textarea
            label="Residential Address"
            placeholder="Full permanent residential address..."
            value={formData.address}
            onChange={(e) => handleChange('address', e.target.value)}
          />
        </div>

        {/* SECTION 3: Initial Academic Marks (Optional) */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-800 flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-emerald-600" />
              3. Initial Academic Marks (Optional)
            </h2>
            <span className="text-[11px] font-semibold text-slate-400">Can be updated anytime later</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-5 gap-4">
            <Select
              label="Semester"
              value={formData.academicMarks.semesterNo}
              onChange={(e) => handleAcademicChange('semesterNo', e.target.value)}
              options={[1, 2, 3, 4].map(s => ({ value: s, label: `Semester ${s}` }))}
            />
            <Input
              label="Grade"
              placeholder="e.g. A"
              value={formData.academicMarks.grade}
              onChange={(e) => handleAcademicChange('grade', e.target.value)}
            />
            <Input
              label="CGPA"
              type="number"
              step="0.01"
              placeholder="e.g. 8.2"
              value={formData.academicMarks.cgpa}
              onChange={(e) => handleAcademicChange('cgpa', e.target.value)}
            />
            <Input
              label="Percentage (%)"
              type="number"
              step="0.1"
              placeholder="e.g. 82.0"
              value={formData.academicMarks.percentage}
              onChange={(e) => handleAcademicChange('percentage', e.target.value)}
            />
            <Input
              label="Arrear Count"
              type="number"
              value={formData.academicMarks.arrearCount}
              onChange={(e) => handleAcademicChange('arrearCount', e.target.value)}
            />
          </div>
        </div>

        {/* SECTION 4: Initial Attendance Record (Optional) */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-800 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-sky-600" />
              4. Initial Attendance Record (Optional)
            </h2>
            <span className="text-[11px] font-semibold text-slate-400">Can be updated anytime later</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <Select
              label="Semester"
              value={formData.attendance.semesterNo}
              onChange={(e) => handleAttendanceChange('semesterNo', e.target.value)}
              options={[1, 2, 3, 4].map(s => ({ value: s, label: `Semester ${s}` }))}
            />
            <Input
              label="Total Working Days"
              type="number"
              value={formData.attendance.totalWorkingDays}
              onChange={(e) => handleAttendanceChange('totalWorkingDays', e.target.value)}
            />
            <Input
              label="Days Present"
              type="number"
              placeholder="e.g. 104"
              value={formData.attendance.daysPresent}
              onChange={(e) => handleAttendanceChange('daysPresent', e.target.value)}
            />
            <Input
              label="Attendance % *"
              type="number"
              step="0.1"
              placeholder="e.g. 88.0"
              value={formData.attendance.attendancePercentage}
              onChange={(e) => handleAttendanceChange('attendancePercentage', e.target.value)}
            />
          </div>
        </div>

        {/* Submit Actions */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
          <Button variant="outline" onClick={() => navigate('/students')} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" icon={Save} isLoading={isSubmitting} size="lg" className="shadow-md">
            Save & Register Student Mentee
          </Button>
        </div>
      </form>
      {/* Bulk Excel Upload Modal */}
      <BulkExcelUploadModal
        isOpen={isBulkUploadOpen}
        onClose={() => setIsBulkUploadOpen(false)}
        onSuccess={() => navigate('/students')}
      />
    </div>
  );
};
