import React, { useState, useEffect, useCallback } from 'react';
import { getAchievements, submitAchievement, verifyAchievement, bulkDownloadCertificates } from '../services/achievement.service';
import { getDepartments } from '../../departments/services/department.service';
import { getMentors } from '../../mentors/services/mentor.service';
import { usePermission } from '../../../hooks/usePermission';
import { useToast } from '../../../contexts/ToastContext';
import { Button } from '../../../components/common/Button';
import { Input } from '../../../components/common/Input';
import { Select } from '../../../components/common/Select';
import { Modal } from '../../../components/common/Modal';
import { StatusBadge } from '../../../components/common/StatusBadge';
import { FileUploader } from '../../../components/common/FileUploader';
import { DatePicker } from '../../../components/common/DatePicker';
import { Pagination } from '../../../components/common/Pagination';
import { ACHIEVEMENT_CATEGORIES, ACHIEVEMENT_LEVELS, SEMESTERS, COURSES, isDeptLeadRole } from '../../../constants';
import { Award, PlusCircle, CheckCircle, XCircle, FileText, Calendar, ExternalLink, Download, BookOpen, Archive } from 'lucide-react';

const ACHIEVEMENT_ONLY_CATEGORIES = ['Technical', 'Sports', 'Cultural', 'Academic', 'Hackathon'];

export const AchievementListPage = () => {
  const { can, role } = usePermission();
  const { showToast } = useToast();

  const [achievements, setAchievements] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [categoryFilter, setCategoryFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [courseFilter, setCourseFilter] = useState('');
  const [batchFilter, setBatchFilter] = useState('');
  const [semesterFilter, setSemesterFilter] = useState('');
  const [mentorFilter, setMentorFilter] = useState('');
  const [mentorOptions, setMentorOptions] = useState([]);
  const [courseOptions, setCourseOptions] = useState([]);
  const [isBulkDownloading, setIsBulkDownloading] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Modal state
  const [isSubmitOpen, setIsSubmitOpen] = useState(false);
  const [certificateFile, setCertificateFile] = useState(null);
  const [newAchievement, setNewAchievement] = useState({
    title: '',
    category: 'Technical',
    eventDate: new Date().toISOString().split('T')[0],
    achievementLevel: 'College'
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchAchievements = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await getAchievements({
        category: categoryFilter || undefined,
        categories: categoryFilter ? undefined : ACHIEVEMENT_ONLY_CATEGORIES.join(','),
        status: statusFilter,
        course: courseFilter,
        batchYear: batchFilter,
        semester: semesterFilter,
        mentorId: mentorFilter || undefined,
        ...(isDeptLeadRole(role) && !mentorFilter ? { scope: 'mentor' } : {}),
        page,
        limit: 10
      });
      setAchievements(res.data || []);
      setTotal(res.meta?.total || 0);
    } catch (error) {
      showToast(error.message || 'Failed to load achievements', 'error');
    } finally {
      setIsLoading(false);
    }
  }, [categoryFilter, statusFilter, courseFilter, batchFilter, semesterFilter, mentorFilter, page, role]);

  useEffect(() => {
    fetchAchievements();
  }, [fetchAchievements]);

  useEffect(() => {
    if (role !== 'Admin' && !isDeptLeadRole(role)) return;
    getDepartments()
      .then((res) => {
        const allCourses = (res.data || []).flatMap((d) => d.courses || []);
        const unique = [];
        const seen = new Set();
        for (const c of allCourses) {
          if (!seen.has(c.code)) {
            seen.add(c.code);
            unique.push({ value: c.code, label: `${c.code} — ${c.name}` });
          }
        }
        setCourseOptions(unique);
      })
      .catch(() => {});

    getMentors({ limit: 500 })
      .then((res) => {
        const list = (res.data || []).map((m) => ({
          value: String(m.id),
          label: `${m.first_name} ${m.last_name || ''}`.trim()
        }));
        setMentorOptions(list);
      })
      .catch(() => {});
  }, [role]);

  const handleBulkDownload = async (forcedCategory = null) => {
    setIsBulkDownloading(true);
    try {
      await bulkDownloadCertificates({
        category: forcedCategory || categoryFilter || undefined,
        status: statusFilter || undefined,
        course: courseFilter || undefined,
        batchYear: batchFilter || undefined,
        semester: semesterFilter || undefined,
        mentorId: mentorFilter || undefined
      });
      showToast('Certificates ZIP downloaded successfully!', 'success');
    } catch (error) {
      showToast(error.message || 'No certificates found for selected class/filters', 'error');
    } finally {
      setIsBulkDownloading(false);
    }
  };

  const handleSubmitAchievement = async (e) => {
    e.preventDefault();
    if (!newAchievement.title) {
      showToast('Please enter achievement title', 'error');
      return;
    }
    setIsSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('title', newAchievement.title);
      formData.append('category', newAchievement.category);
      formData.append('eventDate', newAchievement.eventDate);
      formData.append('achievementLevel', newAchievement.achievementLevel);
      if (certificateFile) {
        formData.append('certificate', certificateFile);
      }

      await submitAchievement(formData);
      showToast('Achievement submitted successfully for verification!', 'success');
      setIsSubmitOpen(false);
      setCertificateFile(null);
      setNewAchievement({
        title: '',
        category: 'Technical',
        eventDate: new Date().toISOString().split('T')[0],
        achievementLevel: 'College'
      });
      fetchAchievements();
    } catch (error) {
      showToast(error.message || 'Failed to submit achievement', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVerify = async (id, status) => {
    try {
      await verifyAchievement(id, status);
      showToast(`Achievement ${status.toLowerCase()}!`, 'success');
      fetchAchievements();
    } catch (error) {
      showToast(error.message || 'Failed to update verification status', 'error');
    }
  };

  const verificationBadge = {
    Pending: 'warning',
    Approved: 'success',
    Rejected: 'danger'
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-xl border border-slate-200 shadow-xs">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Student Achievements</h1>
          <p className="text-xs text-slate-500 mt-1 font-medium">
            Track student certifications, hackathons, sports, and technical awards with mentor verification.
          </p>
        </div>
        {(role === 'Admin' || isDeptLeadRole(role)) && (
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              icon={Archive}
              isLoading={isBulkDownloading}
              onClick={() => handleBulkDownload('SWAYAM')}
              className="border-indigo-300 text-indigo-700 hover:bg-indigo-50"
            >
              Bulk Download SWAYAM ZIP
            </Button>
            <Button
              icon={Download}
              isLoading={isBulkDownloading}
              onClick={() => handleBulkDownload(null)}
            >
              Bulk Download Filtered ZIP
            </Button>
          </div>
        )}
        {can('ACHIEVEMENT_SUBMIT') && (
          <Button
            icon={PlusCircle}
            onClick={() => {
              setNewAchievement({
                title: '',
                category: 'Technical',
                eventDate: new Date().toISOString().split('T')[0],
                achievementLevel: 'College'
              });
              setIsSubmitOpen(true);
            }}
          >
            Submit New Achievement
          </Button>
        )}
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Select
            placeholder="All Achievement Categories"
            value={categoryFilter}
            onChange={(e) => { setCategoryFilter(e.target.value); setPage(1); }}
            options={ACHIEVEMENT_ONLY_CATEGORIES.map((c) => ({ value: c, label: c }))}
          />
          <Select
            placeholder="All Verification Statuses"
            value={statusFilter}
            onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
            options={[
              { value: 'Pending', label: 'Pending Verification' },
              { value: 'Approved', label: 'Approved' },
              { value: 'Rejected', label: 'Rejected' }
            ]}
          />
        </div>

        {(role === 'Admin' || isDeptLeadRole(role)) && (
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 pt-3 border-t border-slate-100">
            <Select
              placeholder="All Mentors"
              value={mentorFilter}
              onChange={(e) => { setMentorFilter(e.target.value); setPage(1); }}
              options={mentorOptions}
            />
            <Select
              placeholder="All Classes / Courses"
              value={courseFilter}
              onChange={(e) => { setCourseFilter(e.target.value); setPage(1); }}
              options={courseOptions.length > 0 ? courseOptions : COURSES.map((c) => ({ value: c.value, label: c.label }))}
            />
            <Input
              placeholder="Filter Batch (e.g. 2024-2026)"
              value={batchFilter}
              onChange={(e) => { setBatchFilter(e.target.value); setPage(1); }}
            />
            <Select
              placeholder="All Semesters"
              value={semesterFilter}
              onChange={(e) => { setSemesterFilter(e.target.value); setPage(1); }}
              options={SEMESTERS}
            />
          </div>
        )}
      </div>

      {/* Achievements Grid */}
      {isLoading ? (
        <div className="p-8 text-center text-slate-500 bg-white rounded-xl border border-slate-200">
          <div className="w-6 h-6 border-2 border-brand-600 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
          <p className="text-xs font-semibold uppercase tracking-wider">Loading Achievements...</p>
        </div>
      ) : achievements.length === 0 ? (
        <div className="p-8 text-center text-slate-400 bg-white rounded-xl border border-slate-200 text-sm">
          No achievement records match your filters.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {achievements.map((ach) => (
            <div key={ach.id} className="bg-white rounded-xl p-5 border border-slate-200 shadow-xs flex flex-col justify-between hover:border-slate-300 transition-all">
              <div>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-brand-700 bg-brand-50 px-2.5 py-0.5 rounded-md border border-brand-100">
                    {ach.category}
                  </span>
                  <StatusBadge
                    status={ach.verification_status}
                    variant={verificationBadge[ach.verification_status] || 'default'}
                  />
                </div>

                <h3 className="text-base font-bold text-slate-900 mt-1">{ach.title}</h3>
                <p className="text-xs text-slate-500 mt-1 font-medium">
                  Student: <span className="text-slate-800 font-semibold">{ach.student_first_name} {ach.student_last_name} ({ach.register_number})</span>
                  {ach.course && <span className="ml-2 text-slate-400">&bull; {ach.course} {ach.batch_year ? `(${ach.batch_year})` : ''} {ach.current_semester ? `Sem ${ach.current_semester}` : ''}</span>}
                </p>

                <div className="flex items-center gap-4 text-xs text-slate-500 mt-3 pt-3 border-t border-slate-100">
                  <span className="flex items-center gap-1 font-medium">
                    <Award className="w-3.5 h-3.5 text-amber-500" />
                    {ach.achievement_level} Level
                  </span>
                  {ach.event_date && (
                    <span className="flex items-center gap-1 font-mono">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      {ach.event_date}
                    </span>
                  )}
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                {ach.certificate_url ? (() => {
                  const certHref = ach.certificate_url.startsWith('http')
                    ? ach.certificate_url
                    : (window.location.pathname.startsWith('/mentor') && !ach.certificate_url.startsWith('/mentor')
                      ? `/mentor${ach.certificate_url}`
                      : ach.certificate_url);
                  const downloadName = `${ach.register_number || 'student'}_${ach.category || 'certificate'}_${ach.title || 'doc'}`.replace(/[^a-zA-Z0-9_\-.]/g, '_');
                  return (
                    <div className="flex items-center gap-3">
                      <a
                        href={certHref}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:text-brand-800"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        <span>View</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                      <a
                        href={certHref}
                        download={downloadName}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:text-emerald-900 bg-emerald-50 hover:bg-emerald-100 px-2.5 py-1 rounded-md border border-emerald-200 transition-colors"
                        title="Download Certificate"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Download</span>
                      </a>
                    </div>
                  );
                })() : (
                  <span className="text-xs text-slate-400 italic">No document attached</span>
                )}

                {can('ACHIEVEMENT_VERIFY') && ach.verification_status === 'Pending' && (
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-emerald-700 hover:bg-emerald-50 border-emerald-300"
                      onClick={() => handleVerify(ach.id, 'Approved')}
                    >
                      <CheckCircle className="w-3.5 h-3.5 text-emerald-600 mr-1" />
                      Approve
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-rose-700 hover:bg-rose-50 border-rose-300"
                      onClick={() => handleVerify(ach.id, 'Rejected')}
                    >
                      <XCircle className="w-3.5 h-3.5 text-rose-600 mr-1" />
                      Reject
                    </Button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <Pagination
        currentPage={page}
        totalPages={Math.ceil(total / 10) || 1}
        totalItems={total}
        onPageChange={(p) => setPage(p)}
      />

      {/* Submit Achievement Modal */}
      <Modal isOpen={isSubmitOpen} onClose={() => setIsSubmitOpen(false)} title="Submit Achievement Record" size="md">
        <form onSubmit={handleSubmitAchievement} className="space-y-4">
          <Input
            label="Achievement / Event Title *"
            placeholder="e.g. 1st Place National Level Hackathon 2026"
            value={newAchievement.title}
            onChange={(e) => setNewAchievement({ ...newAchievement, title: e.target.value })}
            required
          />

          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Category *"
              value={newAchievement.category}
              onChange={(e) => setNewAchievement({ ...newAchievement, category: e.target.value })}
              options={ACHIEVEMENT_ONLY_CATEGORIES.map((c) => ({ value: c, label: c }))}
            />
            <Select
              label="Level *"
              value={newAchievement.achievementLevel}
              onChange={(e) => setNewAchievement({ ...newAchievement, achievementLevel: e.target.value })}
              options={ACHIEVEMENT_LEVELS.map((l) => ({ value: l, label: l }))}
            />
          </div>

          <DatePicker
            label="Event / Award Date"
            value={newAchievement.eventDate}
            onChange={(e) => setNewAchievement({ ...newAchievement, eventDate: e.target.value })}
          />

          <FileUploader
            file={certificateFile}
            onFileSelect={(file) => setCertificateFile(file)}
            label="Upload Certificate (PDF / Image)"
          />

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
            <Button variant="outline" onClick={() => setIsSubmitOpen(false)} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button type="submit" isLoading={isSubmitting}>
              Submit for Verification
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
