import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getStudentById, updatePersonalDetails, uploadAvatar, getStudentChangeLogs } from '../services/student.service';
import {
  getAcademicMarks,
  getSubjectMarks,
  saveAcademicMarks,
  getAttendance,
  saveAttendance,
  getObservations,
  saveObservation,
  deleteObservation,
  downloadMenteePdf
} from '../../reports/services/report.service';
import { useToast } from '../../../contexts/ToastContext';
import { useAuth } from '../../../contexts/AuthContext';
import { usePermission } from '../../../hooks/usePermission';
import { StatusBadge } from '../../../components/common/StatusBadge';
import { Button } from '../../../components/common/Button';
import { Modal } from '../../../components/common/Modal';
import { Input } from '../../../components/common/Input';
import { Select } from '../../../components/common/Select';
import { Textarea } from '../../../components/common/Textarea';
import { Table } from '../../../components/common/Table';
import { Avatar } from '../../../components/common/Avatar';
import { ConfirmDialog } from '../../../components/common/ConfirmDialog';
import { COURSES } from '../../../constants';
import {
  ArrowLeft,
  GraduationCap,
  User,
  Phone,
  Mail,
  UserCheck,
  Award,
  Briefcase,
  Download,
  Calendar,
  BookOpen,
  CheckCircle,
  Eye,
  PlusCircle,
  Edit,
  Edit3,
  Trash2,
  Shield,
  Camera,
  History
} from 'lucide-react';

export const StudentDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { can } = usePermission();

  const { user } = useAuth();
  const ownStudentId = user?.student_id || user?.profile?.student_id;
  const targetStudentId = (id === 'me' || !id) ? (ownStudentId || 1) : id;

  useEffect(() => {
    if (user?.role === 'Student' && id && id !== 'me' && ownStudentId && String(id) !== String(ownStudentId)) {
      navigate('/students/me', { replace: true });
    }
  }, [user, id, ownStudentId, navigate]);

  const [student, setStudent] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isDownloading, setIsDownloading] = useState(false);

  // Tab State
  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'academic' | 'attendance' | 'observation' | 'history'

  // Data states
  const [academicMarks, setAcademicMarks] = useState([]);
  const [subjectMarks, setSubjectMarks] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [observations, setObservations] = useState([]);
  const [changeLogs, setChangeLogs] = useState([]);

  // Modal states
  const [showAcademicModal, setShowAcademicModal] = useState(false);
  const [showAttendanceModal, setShowAttendanceModal] = useState(false);
  const [showObservationModal, setShowObservationModal] = useState(false);
  const [showEditPersonalModal, setShowEditPersonalModal] = useState(false);
  const [deleteObservationTarget, setDeleteObservationTarget] = useState(null);

  // Edit Personal Details Form State
  const [personalForm, setPersonalForm] = useState({
    course: 'MCA',
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    parentPhone: '',
    fatherName: '',
    motherName: '',
    bloodGroup: 'O+',
    address: ''
  });

  // Form states
  const [academicForm, setAcademicForm] = useState({
    semesterNo: 1,
    grade: 'A',
    cgpa: '',
    percentage: '',
    arrear_count: 0,
    arrear_subjects: ''
  });

  const [attendanceForm, setAttendanceForm] = useState({
    semesterNo: 1,
    total_working_days: 120,
    days_present: '',
    attendance_percentage: ''
  });

  const [observationForm, setObservationForm] = useState({
    semesterNo: 1,
    communication_skills: 'Good',
    behaviour: 'Good',
    discipline: 'Good',
    leadership: 'Good',
    programming_skills: 'Good',
    attendance_rating: 'Good',
    participation: 'Good',
    overall_improvement: 'Good',
    mentor_remarks: ''
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);
  const photoInputRef = React.useRef(null);

  const handlePhotoChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploadingPhoto(true);
    try {
      await uploadAvatar(file, targetStudentId);
      showToast('Student profile photo updated successfully!', 'success');
      fetchAllData();
    } catch (error) {
      showToast(error.message || 'Failed to upload photo', 'error');
    } finally {
      setIsUploadingPhoto(false);
    }
  };

  const fetchAllData = useCallback(async () => {
    setIsLoading(true);
    try {
      const studentRes = await getStudentById(targetStudentId);
      setStudent(studentRes.data);

      const [marksRes, subjRes, attRes, obsRes, logsRes] = await Promise.all([
        getAcademicMarks(targetStudentId),
        getSubjectMarks(targetStudentId).catch(() => ({ data: [] })),
        getAttendance(targetStudentId),
        getObservations(targetStudentId),
        can('AUDIT_VIEW')
          ? getStudentChangeLogs(targetStudentId, { limit: 50 }).catch(() => ({ data: [] }))
          : Promise.resolve({ data: [] })
      ]);

      setAcademicMarks(marksRes.data || []);
      setSubjectMarks(subjRes.data || []);
      setAttendance(attRes.data || []);
      setObservations(obsRes.data || []);
      setChangeLogs(logsRes.data || []);
    } catch (error) {
      showToast(error.message || 'Failed to fetch student profile', 'error');
    } finally {
      setIsLoading(false);
    }
  }, [targetStudentId]);

  useEffect(() => {
    fetchAllData();
  }, [fetchAllData]);

  const handleDownloadPdf = async () => {
    setIsDownloading(true);
    try {
      const label = student ? `${student.register_number}_${student.first_name}` : targetStudentId;
      await downloadMenteePdf(targetStudentId, label);
      showToast('Student Record PDF downloaded successfully!', 'success');
    } catch (error) {
      showToast(error.message || 'Failed to download PDF', 'error');
    } finally {
      setIsDownloading(false);
    }
  };

  const handleSaveAcademic = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await saveAcademicMarks(targetStudentId, academicForm);
      showToast('Academic marks saved successfully!', 'success');
      setShowAcademicModal(false);
      fetchAllData();
    } catch (error) {
      showToast(error.message || 'Failed to save academic marks', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSaveAttendance = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await saveAttendance(targetStudentId, attendanceForm);
      showToast('Attendance record saved successfully!', 'success');
      setShowAttendanceModal(false);
      fetchAllData();
    } catch (error) {
      showToast(error.message || 'Failed to save attendance', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSaveObservation = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await saveObservation(targetStudentId, observationForm);
      showToast('Mentor observation saved successfully!', 'success');
      setShowObservationModal(false);
      fetchAllData();
    } catch (error) {
      showToast(error.message || 'Failed to save observation', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSavePersonalDetails = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await updatePersonalDetails(targetStudentId, personalForm);
      showToast('Personal & contact details updated successfully!', 'success');
      setShowEditPersonalModal(false);
      fetchAllData();
    } catch (error) {
      showToast(error.message || 'Failed to update personal details', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="p-8 text-center text-slate-500">
        <div className="w-6 h-6 border-2 border-brand-600 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
        <p className="text-xs font-semibold uppercase tracking-wider">Loading Student Mentee Profile...</p>
      </div>
    );
  }

  if (!student) {
    return (
      <div className="p-8 text-center text-slate-500 bg-white rounded-xl border border-slate-200">
        <p>Student record not found.</p>
        <Button variant="outline" className="mt-4" onClick={() => navigate('/students')}>
          Back to Directory
        </Button>
      </div>
    );
  }

  const categoryBadgeVariant = {
    'Normal': 'default',
    'Slow Learner': 'danger',
    'Advanced Learner': 'success'
  };

  const ratingOptions = [
    { value: 'Excellent', label: 'Excellent ⭐⭐⭐⭐' },
    { value: 'Good', label: 'Good ⭐⭐⭐' },
    { value: 'Average', label: 'Average ⭐⭐' },
    { value: 'Poor', label: 'Needs Improvement ⚠️' }
  ];

  const ratingBadge = (val) => {
    const map = {
      Excellent: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      Good: 'bg-sky-50 text-sky-700 border-sky-200',
      Average: 'bg-amber-50 text-amber-700 border-amber-200',
      Poor: 'bg-rose-50 text-rose-700 border-rose-200'
    };
    return (
      <span className={`px-2 py-0.5 rounded text-[11px] font-bold border ${map[val] || 'bg-slate-100 text-slate-600'}`}>
        {val || '-'}
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* Back & Export Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <button
          onClick={() => navigate('/students')}
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 hover:text-brand-600 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Student Directory</span>
        </button>

        <div className="flex items-center gap-3">
          <Button
            icon={Edit3}
            variant="outline"
            size="sm"
            onClick={() => {
              setPersonalForm({
                course: student.course || 'MCA',
                firstName: student.first_name || '',
                lastName: student.last_name || '',
                email: student.email || '',
                phone: student.phone || '',
                parentPhone: student.parent_phone || '',
                fatherName: student.father_name || '',
                motherName: student.mother_name || '',
                bloodGroup: student.blood_group || 'O+',
                address: student.address || ''
              });
              setShowEditPersonalModal(true);
            }}
          >
            Edit Personal Details
          </Button>

          <Button
            icon={Download}
            variant="primary"
            size="sm"
            isLoading={isDownloading}
            onClick={handleDownloadPdf}
            className="shadow-sm"
          >
            {isDownloading ? 'Generating PDF...' : 'Export Complete PDF Record'}
          </Button>
        </div>
      </div>

      {/* Main Student Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-dept-primary to-slate-900 text-white rounded-2xl p-6 sm:p-8 shadow-xl">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
          <div className="relative group shrink-0">
            <Avatar
              name={`${student.first_name} ${student.last_name}`}
              src={student.profile_image_url ? (student.profile_image_url.startsWith('http') ? student.profile_image_url : (window.location.pathname.startsWith('/mentor') && !student.profile_image_url.startsWith('/mentor') ? `/mentor${student.profile_image_url}` : student.profile_image_url)) : null}
              size="lg"
              className="w-20 h-20 text-2xl shrink-0 ring-4 ring-white/10"
            />
            <input
              type="file"
              ref={photoInputRef}
              className="hidden"
              accept="image/*"
              onChange={handlePhotoChange}
            />
            <button
              type="button"
              onClick={() => photoInputRef.current?.click()}
              disabled={isUploadingPhoto}
              title="Update Profile Photo"
              className="absolute inset-0 bg-black/60 text-white rounded-full opacity-0 group-hover:opacity-100 transition-all flex flex-col items-center justify-center gap-0.5 cursor-pointer text-[10px] font-bold"
            >
              <Camera className="w-5 h-5" />
              <span>{isUploadingPhoto ? '...' : 'Change'}</span>
            </button>
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl sm:text-3xl font-bold text-white">{student.first_name} {student.last_name}</h1>
              <StatusBadge
                status={student.learner_category || 'Normal'}
                variant={categoryBadgeVariant[student.learner_category] || 'default'}
              />
            </div>
            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-300 mt-2 font-medium">
              <span className="font-mono bg-white/10 border border-white/10 px-2.5 py-1 rounded text-white font-bold">Reg: {student.register_number}</span>
              <span>{student.department_name || 'Department of Computer Science'}</span>
              <span>&bull; {student.course_name ? `${student.course_code} (${student.course_name})` : (student.course || 'MCA')}</span>
              <span>&bull; Year {Math.ceil((student.current_semester || 1) / 2)} (Sem {student.current_semester})</span>
              <span>&bull; Batch {student.batch_year}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Tabs Navigation */}
      <div className="bg-white p-2 rounded-xl border border-slate-200 shadow-xs flex items-center gap-2 overflow-x-auto text-xs font-bold">
        <button
          onClick={() => setActiveTab('overview')}
          className={`px-4 py-2 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer ${
            activeTab === 'overview' ? 'bg-brand-600 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <User className="w-4 h-4" />
          <span>Personal & Contact Info</span>
        </button>

        <button
          onClick={() => setActiveTab('academic')}
          className={`px-4 py-2 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer ${
            activeTab === 'academic' ? 'bg-brand-600 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>Academic Marks ({academicMarks.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('attendance')}
          className={`px-4 py-2 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer ${
            activeTab === 'attendance' ? 'bg-brand-600 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Calendar className="w-4 h-4" />
          <span>Attendance ({attendance.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('observation')}
          className={`px-4 py-2 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer ${
            activeTab === 'observation' ? 'bg-brand-600 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Eye className="w-4 h-4" />
          <span>Mentor Observations ({observations.length})</span>
        </button>

        {can('AUDIT_VIEW') && (
          <button
            onClick={() => setActiveTab('history')}
            className={`px-4 py-2 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer ${
              activeTab === 'history' ? 'bg-brand-600 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <History className="w-4 h-4" />
            <span>Change History ({changeLogs.length})</span>
          </button>
        )}
      </div>

      {/* TAB 1: Personal & Contact Profile */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in">
          <div className="space-y-6 lg:col-span-2">
            {/* Personal & Parent Information */}
            <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-xs">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
                <h2 className="text-sm font-bold uppercase tracking-wider text-slate-800 flex items-center gap-2">
                  <User className="w-4 h-4 text-brand-600" />
                  Detailed Demographic & Family Record
                </h2>

                {can('STUDENT_UPDATE') && (
                  <Button
                    size="sm"
                    variant="outline"
                    icon={Edit3}
                    onClick={() => {
                      setPersonalForm({
                        course: student.course || 'MCA',
                        firstName: student.first_name || '',
                        lastName: student.last_name || '',
                        email: student.email || '',
                        phone: student.phone || '',
                        parentPhone: student.parent_phone || '',
                        fatherName: student.father_name || '',
                        motherName: student.mother_name || '',
                        bloodGroup: student.blood_group || 'O+',
                        address: student.address || '',
                        profileImageUrl: student.profile_image_url || ''
                      });
                      setShowEditPersonalModal(true);
                    }}
                  >
                    Edit Personal Info
                  </Button>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
                  <span className="text-slate-400 font-medium block text-[11px] uppercase">Course Title</span>
                  <span className="font-bold text-slate-900 text-sm mt-0.5 block">{student.course || 'MCA'}</span>
                </div>
                <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
                  <span className="text-slate-400 font-medium block text-[11px] uppercase">Department</span>
                  <span className="font-bold text-slate-900 text-sm mt-0.5 block">{student.department_name}</span>
                </div>
                <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
                  <span className="text-slate-400 font-medium block text-[11px] uppercase">Father's Name</span>
                  <span className="font-bold text-slate-900 text-sm mt-0.5 block">{student.father_name || 'Not recorded'}</span>
                </div>
                <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
                  <span className="text-slate-400 font-medium block text-[11px] uppercase">Mother's Name</span>
                  <span className="font-bold text-slate-900 text-sm mt-0.5 block">{student.mother_name || 'Not recorded'}</span>
                </div>
                <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
                  <span className="text-slate-400 font-medium block text-[11px] uppercase">Student Email</span>
                  <span className="font-bold text-slate-900 text-sm mt-0.5 block">{student.email || 'Not provided'}</span>
                </div>
                <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
                  <span className="text-slate-400 font-medium block text-[11px] uppercase">Blood Group</span>
                  <span className="font-bold text-slate-900 text-sm mt-0.5 block">{student.blood_group || 'O+'}</span>
                </div>
                <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
                  <span className="text-slate-400 font-medium block text-[11px] uppercase">Student Contact</span>
                  <span className="font-bold text-slate-900 text-sm mt-0.5 block">{student.phone || 'Not provided'}</span>
                </div>
                <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
                  <span className="text-slate-400 font-medium block text-[11px] uppercase">Parent / Guardian Contact</span>
                  <span className="font-bold text-slate-900 text-sm mt-0.5 block">{student.parent_phone || 'Not provided'}</span>
                </div>
                <div className="sm:col-span-2 p-3 bg-slate-50 rounded-lg border border-slate-100">
                  <span className="text-slate-400 font-medium block text-[11px] uppercase">Residential Address</span>
                  <span className="font-bold text-slate-900 text-sm mt-0.5 block">{student.address || 'Department Residential Address Record'}</span>
                </div>
              </div>
            </div>

            {/* Learner Remarks */}
            <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-xs">
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-800 mb-3 flex items-center gap-2">
                <GraduationCap className="w-4 h-4 text-purple-600" />
                Learner Categorization & Remarks
              </h2>
              <div className="p-4 rounded-lg bg-slate-50 border border-slate-100">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-slate-700">Classification Status:</span>
                  <StatusBadge
                    status={student.learner_category || 'Normal'}
                    variant={categoryBadgeVariant[student.learner_category] || 'default'}
                  />
                </div>
                <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                  {student.learner_notes || 'No faculty mentoring notes recorded for this student mentee.'}
                </p>
              </div>
            </div>
          </div>

          {/* Right Column: Mentor Info */}
          <div className="space-y-6">
            <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-xs">
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-800 mb-4 flex items-center gap-2">
                <UserCheck className="w-4 h-4 text-emerald-600" />
                Assigned Faculty Mentor
              </h2>
              {student.mentor_name ? (
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <Avatar name={student.mentor_name} size="md" />
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">{student.mentor_name}</h3>
                      <p className="text-xs text-slate-500 font-mono">Emp ID: {student.mentor_emp_id}</p>
                    </div>
                  </div>
                  {student.mentor_phone && (
                    <div className="flex items-center gap-2 text-xs text-slate-600 pt-2 border-t border-slate-100">
                      <Phone className="w-3.5 h-3.5 text-slate-400" />
                      <span>{student.mentor_phone}</span>
                    </div>
                  )}
                </div>
              ) : (
                <div className="p-4 rounded-lg bg-amber-50 border border-amber-100 text-center">
                  <p className="text-xs font-semibold text-amber-800">No mentor assigned yet.</p>
                  <p className="text-[11px] text-amber-600 mt-1">Assign via Admin Mentor Assignment Module.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Academic Marks */}
      {activeTab === 'academic' && (
        <div className="space-y-4 animate-fade-in">
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-800 flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-brand-600" />
                Semester-wise Academic Performance
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">Internal, University marks, CGPA, Grade & Arrear records.</p>
            </div>
            {can('ACADEMIC_MARKS_EDIT') && (
              <Button icon={PlusCircle} size="sm" onClick={() => setShowAcademicModal(true)}>
                Add Semester Marks
              </Button>
            )}
          </div>

          <Table
            headers={['Semester', 'Grade', 'CGPA', 'Percentage', 'Arrears', 'Arrear Subjects']}
            data={academicMarks}
            emptyMessage="No academic marks recorded for this student yet."
            renderRow={(item) => (
              <tr key={item.id} className="hover:bg-slate-50 transition-colors text-xs">
                <td className="px-4 py-3 font-bold text-slate-900">Semester {item.semester_no}</td>
                <td className="px-4 py-3 font-bold text-brand-600">{item.grade ?? '-'}</td>
                <td className="px-4 py-3 font-bold font-mono">{item.cgpa ?? '-'}</td>
                <td className="px-4 py-3 font-semibold text-emerald-600">{item.percentage ? `${item.percentage}%` : '-'}</td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-0.5 rounded text-[11px] font-bold ${item.arrear_count > 0 ? 'bg-rose-100 text-rose-700' : 'bg-slate-100 text-slate-600'}`}>
                    {item.arrear_count || 0}
                  </span>
                </td>
                <td className="px-4 py-3 text-slate-500 font-mono">{item.arrear_subjects || '-'}</td>
              </tr>
            )}
          />

          {subjectMarks.length > 0 && (
            <div className="space-y-3 pt-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                Paper-wise Subject Marks (From Result Galley)
              </h3>
              <Table
                headers={['Sem', 'Paper Code', 'Internal', 'External', 'Total', 'Result', 'Exam Year']}
                data={subjectMarks}
                emptyMessage="No paper-wise marks recorded."
                renderRow={(sub) => (
                  <tr key={sub.id} className="hover:bg-slate-50 text-xs">
                    <td className="px-4 py-2.5 font-bold text-slate-800">Sem {sub.semester_no}</td>
                    <td className="px-4 py-2.5 font-mono font-bold text-[#000064]">{sub.paper_code}</td>
                    <td className="px-4 py-2.5 font-mono">{sub.internal_marks ?? '-'} / {sub.internal_max ?? '-'}</td>
                    <td className="px-4 py-2.5 font-mono">{sub.external_marks ?? '-'} / {sub.external_max ?? '-'}</td>
                    <td className="px-4 py-2.5 font-mono font-bold">{sub.total_marks ?? '-'} / {sub.total_max ?? '-'}</td>
                    <td className="px-4 py-2.5">
                      <StatusBadge status={sub.result || 'PASS'} variant={sub.result === 'PASS' ? 'success' : 'danger'} size="sm" />
                    </td>
                    <td className="px-4 py-2.5 font-mono text-slate-500">{sub.exam_year || '-'}</td>
                  </tr>
                )}
              />
            </div>
          )}
        </div>
      )}

      {/* TAB 3: Attendance */}
      {activeTab === 'attendance' && (
        <div className="space-y-4 animate-fade-in">
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-800 flex items-center gap-2">
                <Calendar className="w-4 h-4 text-emerald-600" />
                Semester Attendance Tracker
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">Track attendance percentages and shortage thresholds.</p>
            </div>
            {can('ATTENDANCE_EDIT') && (
              <Button icon={PlusCircle} size="sm" onClick={() => setShowAttendanceModal(true)}>
                Record Attendance
              </Button>
            )}
          </div>

          <Table
            headers={['Semester', 'Total Working Days', 'Days Present', 'Attendance %', 'Status']}
            data={attendance}
            emptyMessage="No attendance records logged for this student yet."
            renderRow={(item) => {
              const pct = parseFloat(item.attendance_percentage || 0);
              const isShortage = pct < 75;
              return (
                <tr key={item.id} className="hover:bg-slate-50 transition-colors text-xs">
                  <td className="px-4 py-3 font-bold text-slate-900">Semester {item.semester_no}</td>
                  <td className="px-4 py-3 font-mono">{item.total_working_days ?? '-'}</td>
                  <td className="px-4 py-3 font-mono">{item.days_present ?? '-'}</td>
                  <td className="px-4 py-3 font-bold font-mono text-sm">
                    <span className={isShortage ? 'text-rose-600' : 'text-emerald-600'}>{pct}%</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded text-[11px] font-bold ${isShortage ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-700'}`}>
                      {isShortage ? 'SHORTAGE' : 'Regular'}
                    </span>
                  </td>
                </tr>
              );
            }}
          />
        </div>
      )}

      {/* TAB 4: Mentor Observations */}
      {activeTab === 'observation' && (
        <div className="space-y-4 animate-fade-in">
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-800 flex items-center gap-2">
                <Eye className="w-4 h-4 text-purple-600" />
                Mentor Qualitative Observation Ratings
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">8-parameter qualitative observations recorded by mentor.</p>
            </div>
            {can('COUNSELLING_CREATE') && (
              <Button icon={PlusCircle} size="sm" onClick={() => setShowObservationModal(true)}>
                Add Mentor Observation
              </Button>
            )}
          </div>

          {observations.length === 0 ? (
            <div className="bg-white p-8 rounded-xl border border-slate-200 text-center text-xs text-slate-500 font-medium">
              No mentor observations recorded yet.
            </div>
          ) : (
            observations.map((obs) => (
              <div key={obs.id} className="bg-white rounded-xl p-6 border border-slate-200 shadow-xs space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-900">
                      Semester {obs.semester_no} ({obs.academic_year || '2025-2026'})
                    </span>
                    <span className="text-[11px] text-slate-400 font-medium">· Evaluated by: <strong className="text-slate-700">{obs.mentor_name || 'Faculty Mentor'}</strong></span>
                  </div>

                  {can('COUNSELLING_CREATE') && (
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => {
                          setObservationForm({
                            semesterNo: obs.semester_no,
                            communication_skills: obs.communication_skills || 'Good',
                            behaviour: obs.behaviour || 'Good',
                            discipline: obs.discipline || 'Good',
                            leadership: obs.leadership || 'Good',
                            programming_skills: obs.programming_skills || 'Good',
                            attendance_rating: obs.attendance_rating || 'Good',
                            participation: obs.participation || 'Good',
                            overall_improvement: obs.overall_improvement || 'Good',
                            mentor_remarks: obs.mentor_remarks || ''
                          });
                          setShowObservationModal(true);
                        }}
                        title="Edit / Update Observation"
                        className="p-1.5 text-slate-500 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition-colors cursor-pointer"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setDeleteObservationTarget(obs)}
                        title="Delete Observation"
                        className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div className="p-3 bg-slate-50 rounded-lg">
                    <span className="text-slate-400 block text-[11px] font-semibold mb-1 uppercase">Communication</span>
                    {ratingBadge(obs.communication_skills)}
                  </div>
                  <div className="p-3 bg-slate-50 rounded-lg">
                    <span className="text-slate-400 block text-[11px] font-semibold mb-1 uppercase">Behaviour</span>
                    {ratingBadge(obs.behaviour)}
                  </div>
                  <div className="p-3 bg-slate-50 rounded-lg">
                    <span className="text-slate-400 block text-[11px] font-semibold mb-1 uppercase">Discipline</span>
                    {ratingBadge(obs.discipline)}
                  </div>
                  <div className="p-3 bg-slate-50 rounded-lg">
                    <span className="text-slate-400 block text-[11px] font-semibold mb-1 uppercase">Leadership</span>
                    {ratingBadge(obs.leadership)}
                  </div>
                  <div className="p-3 bg-slate-50 rounded-lg">
                    <span className="text-slate-400 block text-[11px] font-semibold mb-1 uppercase">Programming Skills</span>
                    {ratingBadge(obs.programming_skills)}
                  </div>
                  <div className="p-3 bg-slate-50 rounded-lg">
                    <span className="text-slate-400 block text-[11px] font-semibold mb-1 uppercase">Attendance</span>
                    {ratingBadge(obs.attendance_rating)}
                  </div>
                  <div className="p-3 bg-slate-50 rounded-lg">
                    <span className="text-slate-400 block text-[11px] font-semibold mb-1 uppercase">Participation</span>
                    {ratingBadge(obs.participation)}
                  </div>
                  <div className="p-3 bg-slate-50 rounded-lg">
                    <span className="text-slate-400 block text-[11px] font-semibold mb-1 uppercase">Overall Improvement</span>
                    {ratingBadge(obs.overall_improvement)}
                  </div>
                </div>

                {obs.mentor_remarks && (
                  <div className="p-3 bg-purple-50/50 rounded-lg border border-purple-100 text-xs">
                    <span className="font-bold text-purple-900 block mb-1">Mentor Remarks:</span>
                    <p className="text-slate-700">{obs.mentor_remarks}</p>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB 5: Student Data Change History */}
      {can('AUDIT_VIEW') && activeTab === 'history' && (
        <div className="space-y-4 animate-fade-in">
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-800 flex items-center gap-2">
                <History className="w-4 h-4 text-brand-600" />
                Student Data Change History
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">Tracks who modified this student&apos;s data, what changed, and when.</p>
            </div>
            <span className="text-xs font-mono text-slate-500">{changeLogs.length} record(s)</span>
          </div>

          {changeLogs.length === 0 ? (
            <div className="bg-white p-8 rounded-xl border border-slate-200 text-center text-xs text-slate-500 font-medium">
              No changes recorded for this student yet.
            </div>
          ) : (
            <div className="space-y-3">
              {changeLogs.map((log) => {
                let parsed = {};
                try {
                  parsed = typeof log.changed_fields === 'string' ? JSON.parse(log.changed_fields) : (log.changed_fields || {});
                } catch {
                  parsed = {};
                }
                return (
                  <div key={log.id} className="bg-white rounded-xl p-4 border border-slate-200 shadow-xs space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2">
                      <div className="flex items-center gap-2">
                        <StatusBadge status={log.change_type} variant="info" size="sm" />
                        <span className="text-xs font-bold text-slate-800">{log.summary}</span>
                      </div>
                      <span className="text-[11px] font-mono text-slate-500">{log.created_at}</span>
                    </div>
                    <div className="text-xs text-slate-600 flex flex-wrap items-center gap-3">
                      <span><strong>Changed By:</strong> {log.changed_by_email || 'System'}</span>
                      <StatusBadge status={log.changed_by_role || 'System'} variant="default" size="sm" />
                    </div>
                    {Object.keys(parsed).length > 0 && (
                      <div className="mt-2 bg-slate-50 rounded-lg p-3 border border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                        {Object.entries(parsed).map(([field, val]) => (
                          <div key={field} className="flex flex-col">
                            <span className="font-semibold text-slate-700">{field}</span>
                            {val && typeof val === 'object' && ('old' in val || 'new' in val) ? (
                              <span className="text-slate-500">
                                <span className="line-through text-rose-600">{String(val.old ?? '—')}</span>
                                {' → '}
                                <span className="font-semibold text-emerald-700">{String(val.new ?? '—')}</span>
                              </span>
                            ) : (
                              <span className="text-slate-600">{String(val ?? '—')}</span>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* MODAL 1: Add Academic Marks */}
      <Modal isOpen={showAcademicModal} onClose={() => setShowAcademicModal(false)} title="Record Semester Academic Marks">
        <form onSubmit={handleSaveAcademic} className="space-y-4">
          <Select
            label="Semester *"
            value={academicForm.semesterNo}
            onChange={(e) => setAcademicForm({ ...academicForm, semesterNo: parseInt(e.target.value) })}
            options={[1, 2, 3, 4].map(s => ({ value: s, label: `Semester ${s}` }))}
          />
          <div className="grid grid-cols-2 gap-3">
            <Input label="Grade" value={academicForm.grade} onChange={(e) => setAcademicForm({ ...academicForm, grade: e.target.value })} placeholder="e.g. A+" />
            <Input label="CGPA" type="number" step="0.01" value={academicForm.cgpa} onChange={(e) => setAcademicForm({ ...academicForm, cgpa: e.target.value })} placeholder="e.g. 8.5" />
            <Input label="Percentage (%)" type="number" step="0.1" value={academicForm.percentage} onChange={(e) => setAcademicForm({ ...academicForm, percentage: e.target.value })} placeholder="e.g. 85.0" />
            <Input label="Arrear Count" type="number" value={academicForm.arrear_count} onChange={(e) => setAcademicForm({ ...academicForm, arrear_count: parseInt(e.target.value || '0') })} />
            <div className="col-span-2">
              <Input label="Arrear Subjects (if any)" value={academicForm.arrear_subjects} onChange={(e) => setAcademicForm({ ...academicForm, arrear_subjects: e.target.value })} placeholder="e.g. CS8491" />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
            <Button type="button" variant="outline" onClick={() => setShowAcademicModal(false)}>Cancel</Button>
            <Button type="submit" isLoading={isSubmitting}>Save Academic Marks</Button>
          </div>
        </form>
      </Modal>

      {/* MODAL 2: Record Attendance */}
      <Modal isOpen={showAttendanceModal} onClose={() => setShowAttendanceModal(false)} title="Record Semester Attendance">
        <form onSubmit={handleSaveAttendance} className="space-y-4">
          <Select
            label="Semester *"
            value={attendanceForm.semesterNo}
            onChange={(e) => setAttendanceForm({ ...attendanceForm, semesterNo: parseInt(e.target.value) })}
            options={[1, 2, 3, 4].map(s => ({ value: s, label: `Semester ${s}` }))}
          />
          <div className="grid grid-cols-2 gap-3">
            <Input label="Total Working Days" type="number" value={attendanceForm.total_working_days} onChange={(e) => setAttendanceForm({ ...attendanceForm, total_working_days: parseInt(e.target.value) })} />
            <Input label="Days Present" type="number" value={attendanceForm.days_present} onChange={(e) => setAttendanceForm({ ...attendanceForm, days_present: parseInt(e.target.value) })} />
            <div className="col-span-2">
              <Input label="Attendance Percentage (%) *" type="number" step="0.1" value={attendanceForm.attendance_percentage} onChange={(e) => setAttendanceForm({ ...attendanceForm, attendance_percentage: e.target.value })} required />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
            <Button type="button" variant="outline" onClick={() => setShowAttendanceModal(false)}>Cancel</Button>
            <Button type="submit" isLoading={isSubmitting}>Save Attendance Record</Button>
          </div>
        </form>
      </Modal>

      {/* MODAL 3: Add Mentor Observation */}
      <Modal isOpen={showObservationModal} onClose={() => setShowObservationModal(false)} title="Record Mentor Observation Ratings">
        <form onSubmit={handleSaveObservation} className="space-y-4">
          <Select
            label="Semester *"
            value={observationForm.semesterNo}
            onChange={(e) => setObservationForm({ ...observationForm, semesterNo: parseInt(e.target.value) })}
            options={[1, 2, 3, 4].map(s => ({ value: s, label: `Semester ${s}` }))}
          />
          <div className="grid grid-cols-2 gap-3">
            <Select label="Communication Skills" value={observationForm.communication_skills} onChange={(e) => setObservationForm({ ...observationForm, communication_skills: e.target.value })} options={ratingOptions} />
            <Select label="Behaviour" value={observationForm.behaviour} onChange={(e) => setObservationForm({ ...observationForm, behaviour: e.target.value })} options={ratingOptions} />
            <Select label="Discipline" value={observationForm.discipline} onChange={(e) => setObservationForm({ ...observationForm, discipline: e.target.value })} options={ratingOptions} />
            <Select label="Leadership" value={observationForm.leadership} onChange={(e) => setObservationForm({ ...observationForm, leadership: e.target.value })} options={ratingOptions} />
            <Select label="Programming Skills" value={observationForm.programming_skills} onChange={(e) => setObservationForm({ ...observationForm, programming_skills: e.target.value })} options={ratingOptions} />
            <Select label="Attendance Rating" value={observationForm.attendance_rating} onChange={(e) => setObservationForm({ ...observationForm, attendance_rating: e.target.value })} options={ratingOptions} />
            <Select label="Participation" value={observationForm.participation} onChange={(e) => setObservationForm({ ...observationForm, participation: e.target.value })} options={ratingOptions} />
            <Select label="Overall Improvement" value={observationForm.overall_improvement} onChange={(e) => setObservationForm({ ...observationForm, overall_improvement: e.target.value })} options={ratingOptions} />
          </div>
          <Input label="Mentor Remarks / Observations" value={observationForm.mentor_remarks} onChange={(e) => setObservationForm({ ...observationForm, mentor_remarks: e.target.value })} placeholder="Detailed mentor feedback..." />
          <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
            <Button type="button" variant="outline" onClick={() => setShowObservationModal(false)}>Cancel</Button>
            <Button type="submit" isLoading={isSubmitting}>Save Observation Ratings</Button>
          </div>
        </form>
      </Modal>

      {/* MODAL 4: Edit Personal & Contact Info */}
      <Modal isOpen={showEditPersonalModal} onClose={() => setShowEditPersonalModal(false)} title="Edit Personal & Contact Information" size="lg">
        <form onSubmit={handleSavePersonalDetails} className="space-y-4">
          {/* Student Profile Photo Upload */}
          <div className="flex items-center gap-4 bg-purple-50/50 p-4 rounded-xl border border-purple-200">
            <Avatar name={`${personalForm.firstName} ${personalForm.lastName}`} src={personalForm.profileImageUrl} size="lg" className="w-16 h-16 shrink-0" />
            <div className="flex-1 min-w-0">
              <label className="text-xs font-bold text-purple-900 uppercase tracking-wider block mb-1">
                Update Student Profile Photo
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={async (e) => {
                  const file = e.target.files[0];
                  if (!file) return;
                  try {
                    const res = await uploadAvatar(file);
                    if (res.data?.url) {
                      setPersonalForm((prev) => ({ ...prev, profileImageUrl: res.data.url }));
                      showToast('Photo uploaded! Click Save to apply.', 'success');
                    }
                  } catch (err) {
                    showToast(err.message || 'Failed to upload photo', 'error');
                  }
                }}
                className="block w-full text-xs text-slate-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-purple-100 file:text-purple-700 hover:file:bg-purple-200 cursor-pointer"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select
              label="Course Title"
              value={personalForm.course}
              onChange={(e) => setPersonalForm({ ...personalForm, course: e.target.value })}
              options={COURSES}
            />
            <Select
              label="Blood Group"
              value={personalForm.bloodGroup}
              onChange={(e) => setPersonalForm({ ...personalForm, bloodGroup: e.target.value })}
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
              label="First Name *"
              value={personalForm.firstName}
              onChange={(e) => setPersonalForm({ ...personalForm, firstName: e.target.value })}
              required
            />
            <Input
              label="Last Name"
              value={personalForm.lastName}
              onChange={(e) => setPersonalForm({ ...personalForm, lastName: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Father's Name"
              value={personalForm.fatherName}
              onChange={(e) => setPersonalForm({ ...personalForm, fatherName: e.target.value })}
              placeholder="Father's full name"
            />
            <Input
              label="Mother's Name"
              value={personalForm.motherName}
              onChange={(e) => setPersonalForm({ ...personalForm, motherName: e.target.value })}
              placeholder="Mother's full name"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Input
              label="Student Email *"
              type="email"
              value={personalForm.email}
              onChange={(e) => setPersonalForm({ ...personalForm, email: e.target.value })}
              required
            />
            <Input
              label="Student Phone"
              value={personalForm.phone}
              onChange={(e) => setPersonalForm({ ...personalForm, phone: e.target.value })}
              placeholder="9123456780"
            />
            <Input
              label="Parent / Guardian Phone"
              value={personalForm.parentPhone}
              onChange={(e) => setPersonalForm({ ...personalForm, parentPhone: e.target.value })}
              placeholder="9876501234"
            />
          </div>

          <Textarea
            label="Residential Address"
            value={personalForm.address}
            onChange={(e) => setPersonalForm({ ...personalForm, address: e.target.value })}
            placeholder="Full permanent home address..."
          />

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
            <Button type="button" variant="outline" onClick={() => setShowEditPersonalModal(false)}>Cancel</Button>
            <Button type="submit" isLoading={isSubmitting}>Save Personal Details</Button>
          </div>
        </form>
      </Modal>

      {/* Delete Observation Confirmation */}
      <ConfirmDialog
        isOpen={!!deleteObservationTarget}
        onClose={() => setDeleteObservationTarget(null)}
        onConfirm={async () => {
          if (!deleteObservationTarget) return;
          try {
            await deleteObservation(deleteObservationTarget.id);
            showToast('Mentor observation deleted successfully!', 'success');
            setDeleteObservationTarget(null);
            fetchAllData();
          } catch (error) {
            showToast(error.message || 'Failed to delete observation', 'error');
          }
        }}
        title="Delete Mentor Observation"
        message="Are you sure you want to delete this semester mentor observation record? This action cannot be undone."
        confirmText="Delete Record"
      />
    </div>
  );
};
