import React, { useState, useEffect, useCallback, useMemo } from 'react';
import * as XLSX from 'xlsx';
import {
  getDepartmentSummary,
  downloadMenteePdf,
  getCumulativeReport,
  downloadCumulativePdf
} from '../services/report.service';
import { getStudents } from '../../students/services/student.service';
import { usePermission } from '../../../hooks/usePermission';
import { useAuth } from '../../../contexts/AuthContext';
import { useToast } from '../../../contexts/ToastContext';
import { Button } from '../../../components/common/Button';
import { Select } from '../../../components/common/Select';
import { Input } from '../../../components/common/Input';
import { StatusBadge } from '../../../components/common/StatusBadge';
import {
  FileText,
  Download,
  FileSpreadsheet,
  BarChart2,
  Users,
  UserCheck,
  GraduationCap,
  Layers,
  Search
} from 'lucide-react';

export const ReportsPage = () => {
  const { can, role } = usePermission();
  const { user } = useAuth();
  const { showToast } = useToast();
  const canViewCumulative = can('REPORTS_GENERATE_DEPT');
  const isAdmin = role === 'Admin';

  const [summary, setSummary] = useState(null);
  const [students, setStudents] = useState([]);
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [selectedStudentLabel, setSelectedStudentLabel] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isDownloading, setIsDownloading] = useState(false);

  // Cumulative Overall Report State (Admin, Dept HOD, Dept Coordinator)
  const [cumFilters, setCumFilters] = useState({ departmentId: '', batchYear: '', course: '' });
  const [cumulativeData, setCumulativeData] = useState(null);
  const [isCumLoading, setIsCumLoading] = useState(false);
  const [isDownloadingCumPdf, setIsDownloadingCumPdf] = useState(false);
  const [cumTab, setCumTab] = useState('breakdown'); // 'breakdown' | 'mentors' | 'students'
  const [studentSearch, setStudentSearch] = useState('');

  useEffect(() => {
    let isMounted = true;
    const loadData = async () => {
      setIsLoading(true);
      try {
        if (can('STUDENT_VIEW_ALL')) {
          const studentRes = await getStudents({ limit: 500 });
          if (isMounted) setStudents(studentRes.data || []);
        } else if (user?.role === 'Student' && user?.profile?.student_id) {
          if (isMounted) {
            setSelectedStudentId(String(user.profile.student_id));
            setSelectedStudentLabel(`${user.profile.register_number}_${user.profile.first_name}`);
          }
        }

        if (can('REPORTS_GENERATE')) {
          const sumRes = await getDepartmentSummary();
          if (isMounted) setSummary(sumRes.data);
        }
      } catch (error) {
        if (isMounted) showToast(error.message || 'Failed to load report data', 'error');
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };
    loadData();
    return () => { isMounted = false; };
  }, [user]);

  const fetchCumulative = useCallback(async () => {
    if (!canViewCumulative) return;
    setIsCumLoading(true);
    try {
      const params = {};
      if (cumFilters.departmentId) params.departmentId = cumFilters.departmentId;
      if (cumFilters.batchYear) params.batchYear = cumFilters.batchYear;
      if (cumFilters.course) params.course = cumFilters.course;
      const res = await getCumulativeReport(params);
      setCumulativeData(res.data || null);
    } catch (error) {
      showToast(error.message || 'Failed to load cumulative report', 'error');
    } finally {
      setIsCumLoading(false);
    }
  }, [canViewCumulative, cumFilters, showToast]);

  useEffect(() => {
    fetchCumulative();
  }, [fetchCumulative]);

  const handleDownloadPdf = async () => {
    if (!selectedStudentId) {
      showToast('Please select a student mentee to export PDF', 'error');
      return;
    }
    setIsDownloading(true);
    try {
      await downloadMenteePdf(selectedStudentId, selectedStudentLabel);
      showToast('PDF downloaded successfully!', 'success');
    } catch (error) {
      showToast(error.message || 'Failed to generate PDF. Please try again.', 'error');
    } finally {
      setIsDownloading(false);
    }
  };

  const handleDownloadCumulativePdf = async () => {
    setIsDownloadingCumPdf(true);
    try {
      const params = {};
      if (cumFilters.departmentId) params.departmentId = cumFilters.departmentId;
      if (cumFilters.batchYear) params.batchYear = cumFilters.batchYear;
      if (cumFilters.course) params.course = cumFilters.course;
      await downloadCumulativePdf(params);
      showToast('Overall Cumulative PDF downloaded successfully!', 'success');
    } catch (error) {
      showToast(error.message || 'Failed to generate cumulative PDF.', 'error');
    } finally {
      setIsDownloadingCumPdf(false);
    }
  };

  const handleExportCumulativeExcel = () => {
    if (!cumulativeData) return;
    const { meta, summary: cumSum, courseBatchBreakdown, mentorSummary, students: cumStudents } = cumulativeData;

    const summarySheetRows = [
      { Metric: 'Department Scope', Value: meta.departmentName },
      { Metric: 'Batch Filter', Value: meta.batchYear || 'All Batches' },
      { Metric: 'Course Filter', Value: meta.course || 'All Courses' },
      { Metric: 'Academic Year', Value: meta.academicYear },
      { Metric: 'Total Students', Value: cumSum.totalStudents },
      { Metric: 'Assigned Students', Value: cumSum.assignedStudents },
      { Metric: 'Unassigned Students', Value: cumSum.unassignedStudents },
      { Metric: 'Total Faculty Mentors', Value: cumSum.totalMentors },
      { Metric: 'Normal Learners', Value: cumSum.normalLearners },
      { Metric: 'Slow Learners', Value: cumSum.slowLearners },
      { Metric: 'Advanced Learners', Value: cumSum.advancedLearners },
      { Metric: 'Total Counselling Sessions', Value: cumSum.totalCounsellingSessions },
      { Metric: 'Total Achievements', Value: cumSum.totalAchievements },
      { Metric: 'Approved Achievements', Value: cumSum.approvedAchievements },
      { Metric: 'Certificates (SWAYAM / Certification)', Value: cumSum.totalCertificates },
      { Metric: 'Placements Recorded', Value: cumSum.totalPlacements },
      { Metric: 'Selected Placements', Value: cumSum.selectedPlacements },
      { Metric: 'Average Attendance (%)', Value: cumSum.avgAttendance ?? 'N/A' },
      { Metric: 'Average CGPA', Value: cumSum.avgCgpa ?? 'N/A' },
      { Metric: 'Total Arrears', Value: cumSum.totalArrears }
    ];

    const breakdownRows = (courseBatchBreakdown || []).map((r) => ({
      'Batch Year': r.batchYear,
      Course: r.courseKey,
      'Course Name': r.courseName,
      'Total Students': r.totalStudents,
      'Assigned Students': r.assignedStudents,
      'Slow Learners': r.slowLearners,
      'Advanced Learners': r.advancedLearners,
      'Counselling Sessions': r.counsellingSessions,
      'Approved Achievements': r.approvedAchievements,
      Placements: r.placements,
      'Avg Attendance (%)': r.avgAttendance ?? '',
      'Avg CGPA': r.avgCgpa ?? ''
    }));

    const mentorRows = (mentorSummary || []).map((m) => ({
      'Employee ID': m.employeeId,
      'Faculty Mentor': m.mentorName,
      Role: m.deptRole,
      Designation: m.designation || '',
      Department: m.departmentName,
      'Assigned Mentees': m.filteredMentees,
      'Slow Learner Mentees': m.slowLearnerMentees,
      'Counselling Sessions': m.counsellingSessions,
      'Approved Achievements': m.approvedAchievements,
      Placements: m.placements
    }));

    const studentRows = (cumStudents || []).map((s) => ({
      'Register Number': s.register_number,
      'Student Name': `${s.first_name} ${s.last_name || ''}`.trim(),
      Department: s.department_name,
      Course: s.course_key,
      'Batch Year': s.batch_year,
      Semester: s.current_semester,
      'Learner Category': s.learner_category || 'Normal',
      'Assigned Mentor': s.mentor_name || 'Unassigned',
      'Counselling Sessions': s.counselling_count,
      'Avg Attendance (%)': s.avg_attendance ?? '',
      'Avg CGPA': s.avg_cgpa ?? '',
      'Total Arrears': s.total_arrears,
      'Approved Achievements': s.approved_achievements,
      Certificates: s.certificate_count,
      Placements: s.placement_count
    }));

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(summarySheetRows), 'Executive_Summary');
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(breakdownRows), 'Course_Batch_Breakdown');
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(mentorRows), 'Mentor_Summary');
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(studentRows), 'Student_Cumulative_Data');

    const scopeSlug = (meta.departmentName || 'Overall').replace(/[^a-zA-Z0-9]+/g, '_');
    const batchSlug = meta.batchYear ? `_${meta.batchYear}` : '';
    XLSX.writeFile(wb, `Cumulative_Report_${scopeSlug}${batchSlug}.xlsx`);
    showToast('Cumulative Excel report exported!', 'success');
  };

  const filteredCumStudents = useMemo(() => {
    const list = cumulativeData?.students || [];
    const term = studentSearch.trim().toLowerCase();
    if (!term) return list;
    return list.filter(
      (s) =>
        String(s.register_number || '').toLowerCase().includes(term) ||
        `${s.first_name} ${s.last_name || ''}`.toLowerCase().includes(term) ||
        String(s.mentor_name || '').toLowerCase().includes(term)
    );
  }, [cumulativeData, studentSearch]);

  const cumSum = cumulativeData?.summary;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs">
        <h1 className="text-xl font-bold text-slate-900">Department Reports &amp; PDF Engine</h1>
        <p className="text-xs text-slate-500 mt-1 font-medium">
          Generate official student mentor record books, counselling summaries, and overall cumulative department analytics.
        </p>
      </div>

      {/* Student Record Book PDF Export Generator Card */}
      <div className="bg-gradient-to-r from-slate-900 via-dept-primary to-slate-900 text-white rounded-2xl p-6 sm:p-8 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-brand-300 text-xs font-semibold mb-3 border border-white/10">
              <FileText className="w-3.5 h-3.5" />
              Official Mentorship Document
            </span>
            <h2 className="text-xl sm:text-2xl font-bold text-white">Generate Student Mentee Record Book</h2>
            <p className="text-slate-300 text-xs mt-1.5 max-w-lg">
              Compiles student academic profile, semester counselling history, and verified achievements into a clean PDF document.
            </p>
          </div>

          <div className="bg-white/10 backdrop-blur-md p-4 rounded-xl border border-white/20 flex flex-col sm:flex-row items-center gap-3 shrink-0">
            <Select
              placeholder="Select Student Mentee"
              value={selectedStudentId}
              onChange={(e) => {
                const opt = students.find((s) => String(s.id) === e.target.value);
                setSelectedStudentId(e.target.value);
                setSelectedStudentLabel(opt ? `${opt.register_number}_${opt.first_name}` : '');
              }}
              options={students.map((st) => ({
                value: st.id,
                label: `${st.register_number} - ${st.first_name} ${st.last_name || ''}`
              }))}
              className="bg-white text-slate-900 min-w-[220px]"
            />
            <Button
              icon={Download}
              onClick={handleDownloadPdf}
              isLoading={isDownloading}
              className="w-full sm:w-auto shrink-0 shadow-lg"
            >
              {isDownloading ? 'Generating PDF...' : 'Download PDF'}
            </Button>
          </div>
        </div>
      </div>

      {/* Overall Cumulative Report Section (Admin, Dept HOD, Dept Coordinator) */}
      {canViewCumulative && (
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Layers className="w-5 h-5 text-brand-600" />
                <span>Overall Cumulative Report</span>
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Consolidated cumulative data across courses, batches, faculty mentors, attendance, CGPA, counselling, achievements, and placements.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <Button
                variant="outline"
                size="sm"
                icon={FileSpreadsheet}
                onClick={handleExportCumulativeExcel}
                disabled={isCumLoading || !cumulativeData}
              >
                Export Cumulative Excel
              </Button>
              <Button
                size="sm"
                icon={Download}
                onClick={handleDownloadCumulativePdf}
                isLoading={isDownloadingCumPdf}
                disabled={isCumLoading || !cumulativeData}
              >
                Download Cumulative PDF
              </Button>
            </div>
          </div>

          {/* Cumulative Filters */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
            {isAdmin && (
              <Select
                label="Department"
                placeholder="All Departments"
                value={cumFilters.departmentId}
                onChange={(e) =>
                  setCumFilters({ departmentId: e.target.value, batchYear: '', course: '' })
                }
                options={(cumulativeData?.filterOptions?.departments || []).map((d) => ({
                  value: String(d.id),
                  label: `${d.code} — ${d.name}`
                }))}
              />
            )}

            <Select
              label="Batch Year"
              placeholder="All Batches"
              value={cumFilters.batchYear}
              onChange={(e) => setCumFilters((prev) => ({ ...prev, batchYear: e.target.value }))}
              options={(cumulativeData?.filterOptions?.batches || []).map((b) => ({
                value: b,
                label: b
              }))}
            />

            <Select
              label="Course / Class"
              placeholder="All Courses"
              value={cumFilters.course}
              onChange={(e) => setCumFilters((prev) => ({ ...prev, course: e.target.value }))}
              options={(cumulativeData?.filterOptions?.courses || []).map((c) => ({
                value: c,
                label: c
              }))}
            />
          </div>

          {/* Cumulative Executive KPI Strip */}
          {isCumLoading ? (
            <div className="p-8 text-center text-xs text-slate-500">Compiling cumulative analytics...</div>
          ) : cumSum ? (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
                <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                  <span className="text-[10px] font-bold uppercase text-slate-500 block">Students</span>
                  <span className="text-lg font-bold text-slate-900">{cumSum.totalStudents}</span>
                  <span className="text-[10px] text-slate-500 block">{cumSum.assignedStudents} assigned</span>
                </div>
                <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                  <span className="text-[10px] font-bold uppercase text-slate-500 block">Mentors</span>
                  <span className="text-lg font-bold text-slate-900">{cumSum.totalMentors}</span>
                  <span className="text-[10px] text-slate-500 block">{cumSum.unassignedStudents} unassigned</span>
                </div>
                <div className="p-3 rounded-lg bg-purple-50/70 border border-purple-200">
                  <span className="text-[10px] font-bold uppercase text-purple-700 block">Sessions</span>
                  <span className="text-lg font-bold text-purple-900">{cumSum.totalCounsellingSessions}</span>
                  <span className="text-[10px] text-purple-600 block">Counselling</span>
                </div>
                <div className="p-3 rounded-lg bg-indigo-50/70 border border-indigo-200">
                  <span className="text-[10px] font-bold uppercase text-indigo-700 block">Achievements</span>
                  <span className="text-lg font-bold text-indigo-900">{cumSum.approvedAchievements}</span>
                  <span className="text-[10px] text-indigo-600 block">{cumSum.totalCertificates} certs</span>
                </div>
                <div className="p-3 rounded-lg bg-emerald-50/70 border border-emerald-200">
                  <span className="text-[10px] font-bold uppercase text-emerald-700 block">Placements</span>
                  <span className="text-lg font-bold text-emerald-900">{cumSum.totalPlacements}</span>
                  <span className="text-[10px] text-emerald-600 block">{cumSum.selectedPlacements} selected</span>
                </div>
                <div className="p-3 rounded-lg bg-rose-50/70 border border-rose-200">
                  <span className="text-[10px] font-bold uppercase text-rose-700 block">Slow / Adv.</span>
                  <span className="text-lg font-bold text-rose-900">
                    {cumSum.slowLearners} <span className="text-xs font-normal text-slate-500">/ {cumSum.advancedLearners}</span>
                  </span>
                  <span className="text-[10px] text-rose-600 block">{cumSum.normalLearners} normal</span>
                </div>
                <div className="p-3 rounded-lg bg-sky-50/70 border border-sky-200">
                  <span className="text-[10px] font-bold uppercase text-sky-700 block">Avg Attendance</span>
                  <span className="text-lg font-bold text-sky-900">
                    {cumSum.avgAttendance !== null ? `${cumSum.avgAttendance}%` : '—'}
                  </span>
                  <span className="text-[10px] text-sky-600 block">Cumulative</span>
                </div>
                <div className="p-3 rounded-lg bg-amber-50/70 border border-amber-200">
                  <span className="text-[10px] font-bold uppercase text-amber-700 block">Avg CGPA</span>
                  <span className="text-lg font-bold text-amber-900">
                    {cumSum.avgCgpa !== null ? cumSum.avgCgpa : '—'}
                  </span>
                  <span className="text-[10px] text-amber-700 block">{cumSum.totalArrears} arrears</span>
                </div>
              </div>

              {/* Tabs */}
              <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pt-2 pb-2">
                <button
                  type="button"
                  onClick={() => setCumTab('breakdown')}
                  className={`px-3.5 py-2 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
                    cumTab === 'breakdown' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  <BarChart2 className="w-3.5 h-3.5" />
                  Course &amp; Batch Breakdown ({cumulativeData.courseBatchBreakdown?.length || 0})
                </button>
                <button
                  type="button"
                  onClick={() => setCumTab('mentors')}
                  className={`px-3.5 py-2 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
                    cumTab === 'mentors' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  <UserCheck className="w-3.5 h-3.5" />
                  Mentor Workload Summary ({cumulativeData.mentorSummary?.length || 0})
                </button>
                <button
                  type="button"
                  onClick={() => setCumTab('students')}
                  className={`px-3.5 py-2 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
                    cumTab === 'students' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  <GraduationCap className="w-3.5 h-3.5" />
                  Student Cumulative Register ({cumulativeData.students?.length || 0})
                </button>
              </div>

              {/* TAB 1: Course & Batch Breakdown */}
              {cumTab === 'breakdown' && (
                <div className="overflow-x-auto border border-slate-200 rounded-xl">
                  <table className="min-w-full divide-y divide-slate-200 text-xs">
                    <thead className="bg-slate-50">
                      <tr>
                        <th className="px-4 py-2.5 text-left font-bold text-slate-600 uppercase">Batch</th>
                        <th className="px-4 py-2.5 text-left font-bold text-slate-600 uppercase">Course</th>
                        <th className="px-3 py-2.5 text-center font-bold text-slate-600 uppercase">Students</th>
                        <th className="px-3 py-2.5 text-center font-bold text-slate-600 uppercase">Assigned</th>
                        <th className="px-3 py-2.5 text-center font-bold text-slate-600 uppercase">Slow</th>
                        <th className="px-3 py-2.5 text-center font-bold text-slate-600 uppercase">Adv.</th>
                        <th className="px-3 py-2.5 text-center font-bold text-slate-600 uppercase">Sessions</th>
                        <th className="px-3 py-2.5 text-center font-bold text-slate-600 uppercase">Approved Achv.</th>
                        <th className="px-3 py-2.5 text-center font-bold text-slate-600 uppercase">Placements</th>
                        <th className="px-3 py-2.5 text-center font-bold text-slate-600 uppercase">Avg Att %</th>
                        <th className="px-3 py-2.5 text-center font-bold text-slate-600 uppercase">Avg CGPA</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 bg-white">
                      {(cumulativeData.courseBatchBreakdown || []).length === 0 ? (
                        <tr>
                          <td colSpan={11} className="px-4 py-6 text-center text-slate-400">
                            No cumulative records match the selected filters.
                          </td>
                        </tr>
                      ) : (
                        cumulativeData.courseBatchBreakdown.map((row) => (
                          <tr key={`${row.batchYear}-${row.courseKey}`} className="hover:bg-slate-50">
                            <td className="px-4 py-2.5 font-mono text-slate-700">{row.batchYear}</td>
                            <td className="px-4 py-2.5 font-bold text-slate-900">{row.courseKey}</td>
                            <td className="px-3 py-2.5 text-center font-bold">{row.totalStudents}</td>
                            <td className="px-3 py-2.5 text-center">{row.assignedStudents}</td>
                            <td className="px-3 py-2.5 text-center text-rose-700 font-semibold">{row.slowLearners}</td>
                            <td className="px-3 py-2.5 text-center text-emerald-700 font-semibold">{row.advancedLearners}</td>
                            <td className="px-3 py-2.5 text-center">{row.counsellingSessions}</td>
                            <td className="px-3 py-2.5 text-center">{row.approvedAchievements}</td>
                            <td className="px-3 py-2.5 text-center">{row.placements}</td>
                            <td className="px-3 py-2.5 text-center">{row.avgAttendance !== null ? `${row.avgAttendance}%` : '—'}</td>
                            <td className="px-3 py-2.5 text-center font-semibold">{row.avgCgpa ?? '—'}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              )}

              {/* TAB 2: Mentor Workload Summary */}
              {cumTab === 'mentors' && (
                <div className="overflow-x-auto border border-slate-200 rounded-xl">
                  <table className="min-w-full divide-y divide-slate-200 text-xs">
                    <thead className="bg-slate-50">
                      <tr>
                        <th className="px-4 py-2.5 text-left font-bold text-slate-600 uppercase">Faculty Mentor</th>
                        <th className="px-3 py-2.5 text-left font-bold text-slate-600 uppercase">Role</th>
                        <th className="px-3 py-2.5 text-left font-bold text-slate-600 uppercase">Department</th>
                        <th className="px-3 py-2.5 text-center font-bold text-slate-600 uppercase">Mentees</th>
                        <th className="px-3 py-2.5 text-center font-bold text-slate-600 uppercase">Slow Learners</th>
                        <th className="px-3 py-2.5 text-center font-bold text-slate-600 uppercase">Sessions</th>
                        <th className="px-3 py-2.5 text-center font-bold text-slate-600 uppercase">Approved Achv.</th>
                        <th className="px-3 py-2.5 text-center font-bold text-slate-600 uppercase">Placements</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 bg-white">
                      {(cumulativeData.mentorSummary || []).length === 0 ? (
                        <tr>
                          <td colSpan={8} className="px-4 py-6 text-center text-slate-400">
                            No faculty mentors found.
                          </td>
                        </tr>
                      ) : (
                        cumulativeData.mentorSummary.map((m) => (
                          <tr key={m.mentorId} className="hover:bg-slate-50">
                            <td className="px-4 py-2.5">
                              <div className="font-bold text-slate-900">{m.mentorName}</div>
                              <div className="text-[11px] text-slate-500">{m.designation || 'Faculty'}</div>
                            </td>
                            <td className="px-3 py-2.5">
                              <StatusBadge
                                status={m.deptRole}
                                variant={m.deptRole === 'Dept HOD' ? 'warning' : m.deptRole === 'Dept Coordinator' ? 'info' : 'success'}
                                size="sm"
                              />
                            </td>
                            <td className="px-3 py-2.5 text-slate-600">{m.departmentCode} — {m.departmentName}</td>
                            <td className="px-3 py-2.5 text-center font-bold text-slate-900">{m.filteredMentees}</td>
                            <td className="px-3 py-2.5 text-center text-rose-700 font-semibold">{m.slowLearnerMentees}</td>
                            <td className="px-3 py-2.5 text-center">{m.counsellingSessions}</td>
                            <td className="px-3 py-2.5 text-center">{m.approvedAchievements}</td>
                            <td className="px-3 py-2.5 text-center">{m.placements}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              )}

              {/* TAB 3: Student Cumulative Register */}
              {cumTab === 'students' && (
                <div className="space-y-3">
                  <div className="max-w-sm">
                    <Input
                      icon={Search}
                      placeholder="Filter by register no, student, or mentor..."
                      value={studentSearch}
                      onChange={(e) => setStudentSearch(e.target.value)}
                    />
                  </div>
                  <div className="overflow-x-auto border border-slate-200 rounded-xl max-h-[440px]">
                    <table className="min-w-full divide-y divide-slate-200 text-xs">
                      <thead className="bg-slate-50 sticky top-0">
                        <tr>
                          <th className="px-3 py-2.5 text-left font-bold text-slate-600 uppercase">Reg No</th>
                          <th className="px-3 py-2.5 text-left font-bold text-slate-600 uppercase">Student</th>
                          <th className="px-3 py-2.5 text-left font-bold text-slate-600 uppercase">Course / Batch</th>
                          <th className="px-3 py-2.5 text-left font-bold text-slate-600 uppercase">Mentor</th>
                          <th className="px-3 py-2.5 text-center font-bold text-slate-600 uppercase">Category</th>
                          <th className="px-2 py-2.5 text-center font-bold text-slate-600 uppercase">Sess.</th>
                          <th className="px-2 py-2.5 text-center font-bold text-slate-600 uppercase">Att %</th>
                          <th className="px-2 py-2.5 text-center font-bold text-slate-600 uppercase">CGPA</th>
                          <th className="px-2 py-2.5 text-center font-bold text-slate-600 uppercase">Arrears</th>
                          <th className="px-2 py-2.5 text-center font-bold text-slate-600 uppercase">Achv.</th>
                          <th className="px-2 py-2.5 text-center font-bold text-slate-600 uppercase">Plac.</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 bg-white">
                        {filteredCumStudents.length === 0 ? (
                          <tr>
                            <td colSpan={11} className="px-4 py-6 text-center text-slate-400">
                              No students match the current filters.
                            </td>
                          </tr>
                        ) : (
                          filteredCumStudents.map((st) => (
                            <tr key={st.id} className="hover:bg-slate-50">
                              <td className="px-3 py-2 font-mono font-semibold text-slate-800">{st.register_number}</td>
                              <td className="px-3 py-2 font-semibold text-slate-900">
                                {st.first_name} {st.last_name || ''}
                              </td>
                              <td className="px-3 py-2 text-slate-600">
                                {st.course_key} ({st.batch_year})
                              </td>
                              <td className="px-3 py-2 text-slate-700">
                                {st.mentor_name || <span className="text-rose-600 italic">Unassigned</span>}
                              </td>
                              <td className="px-3 py-2 text-center">
                                <StatusBadge
                                  status={st.learner_category || 'Normal'}
                                  variant={st.learner_category === 'Slow Learner' ? 'danger' : st.learner_category === 'Advanced Learner' ? 'success' : 'default'}
                                  size="sm"
                                />
                              </td>
                              <td className="px-2 py-2 text-center">{st.counselling_count}</td>
                              <td className="px-2 py-2 text-center">{st.avg_attendance !== null ? `${st.avg_attendance}%` : '—'}</td>
                              <td className="px-2 py-2 text-center font-semibold">{st.avg_cgpa ?? '—'}</td>
                              <td className="px-2 py-2 text-center">{st.total_arrears}</td>
                              <td className="px-2 py-2 text-center">{st.approved_achievements}</td>
                              <td className="px-2 py-2 text-center">{st.placement_count}</td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </>
          ) : null}
        </div>
      )}

      {/* Department Summary Analytics Cards */}
      {summary && (
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-4">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-800 flex items-center gap-2">
            <BarChart2 className="w-4 h-4 text-brand-600" />
            Department Academic Session Analytics ({summary.academicYear})
          </h2>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 pt-2">
            <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-100">
              <span className="text-[11px] font-semibold text-slate-500 uppercase block">Total Mentees</span>
              <span className="text-xl font-bold text-slate-900 mt-1 block">{summary.totalStudents}</span>
            </div>
            <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-100">
              <span className="text-[11px] font-semibold text-slate-500 uppercase block">Faculty Mentors</span>
              <span className="text-xl font-bold text-slate-900 mt-1 block">{summary.totalMentors}</span>
            </div>
            <div className="p-3.5 rounded-lg bg-purple-50/50 border border-purple-100">
              <span className="text-[11px] font-semibold text-purple-700 uppercase block">Counselling Sessions</span>
              <span className="text-xl font-bold text-purple-900 mt-1 block">{summary.activeCounsellingSessions}</span>
            </div>
            <div className="p-3.5 rounded-lg bg-emerald-50/50 border border-emerald-100">
              <span className="text-[11px] font-semibold text-emerald-700 uppercase block">Placements Recorded</span>
              <span className="text-xl font-bold text-emerald-900 mt-1 block">{summary.placementsRecorded}</span>
            </div>
            <div className="p-3.5 rounded-lg bg-rose-50/50 border border-rose-100">
              <span className="text-[11px] font-semibold text-rose-700 uppercase block">Slow Learners</span>
              <span className="text-xl font-bold text-rose-900 mt-1 block">{summary.slowLearnersIdentified}</span>
            </div>
            <div className="p-3.5 rounded-lg bg-sky-50/50 border border-sky-100">
              <span className="text-[11px] font-semibold text-sky-700 uppercase block">Advanced Learners</span>
              <span className="text-xl font-bold text-sky-900 mt-1 block">{summary.advancedLearnersIdentified}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
