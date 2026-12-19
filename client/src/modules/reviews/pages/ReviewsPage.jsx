import React, { useState, useEffect, useCallback } from 'react';
import {
  getReviews,
  createReview,
  deleteReview,
  getReviewDetail,
  submitReviewEntries,
  decideReviewSubmission,
  downloadReviewPdf
} from '../services/review.service';
import { getDepartments } from '../../departments/services/department.service';
import { useAuth } from '../../../contexts/AuthContext';
import { useToast } from '../../../contexts/ToastContext';
import { isDeptLeadRole } from '../../../constants';
import { Button } from '../../../components/common/Button';
import { Input } from '../../../components/common/Input';
import { Select } from '../../../components/common/Select';
import { Textarea } from '../../../components/common/Textarea';
import { Modal } from '../../../components/common/Modal';
import { StatusBadge } from '../../../components/common/StatusBadge';
import { DatePicker } from '../../../components/common/DatePicker';
import {
  ClipboardCheck,
  PlusCircle,
  Calendar,
  Download,
  CheckCircle2,
  XCircle,
  Send,
  Save,
  Trash2,
  ArrowLeft,
  Users
} from 'lucide-react';

export const ReviewsPage = ({ mode = 'auto' }) => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const role = user?.role;
  const isHod = role === 'Dept HOD';
  const isApprovalsView = mode === 'approvals' && isHod;
  const isMentoringView = mode === 'mentoring';
  const canPostReview = !isMentoringView && (role === 'Admin' || isDeptLeadRole(role));
  const canApprove = isHod && !isMentoringView;
  const isLead = !isMentoringView && (role === 'Admin' || isDeptLeadRole(role));
  const hasMentorProfile = !isApprovalsView && (role === 'Mentor' || Boolean(user?.profile?.mentor_id));

  const [reviews, setReviews] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Create review modal
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [newReview, setNewReview] = useState({
    reviewNumber: '1',
    title: 'Review 1',
    reviewDate: new Date().toISOString().split('T')[0],
    academicYear: '2025-2026',
    batchYear: '',
    course: '',
    maxMarks: '100',
    description: '',
    departmentId: ''
  });

  // Detail view
  const [selectedReviewId, setSelectedReviewId] = useState(null);
  const [detail, setDetail] = useState(null);
  const [isDetailLoading, setIsDetailLoading] = useState(false);
  const [entriesForm, setEntriesForm] = useState([]);
  const [isSavingEntries, setIsSavingEntries] = useState(false);
  const [detailTab, setDetailTab] = useState(isLead ? 'monitor' : 'my_mentees');

  // HOD Decision modal
  const [decisionTarget, setDecisionTarget] = useState(null);
  const [decisionStatus, setDecisionStatus] = useState('Approved');
  const [hodRemarks, setHodRemarks] = useState('');
  const [isDeciding, setIsDeciding] = useState(false);

  const loadReviews = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await getReviews();
      setReviews(res.data || []);
    } catch (error) {
      showToast(error.message || 'Failed to load reviews', 'error');
    } finally {
      setIsLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadReviews();
    if (isLead) {
      getDepartments()
        .then((res) => setDepartments(res.data || []))
        .catch(() => {});
    }
  }, [loadReviews, isLead]);

  const openReviewDetail = async (reviewId) => {
    setSelectedReviewId(reviewId);
    setIsDetailLoading(true);
    try {
      const res = await getReviewDetail(reviewId);
      const data = res.data;
      setDetail(data);
      const rows = (data.myMentees || []).map((m) => ({
        studentId: m.student_id,
        register_number: m.register_number,
        name: `${m.first_name} ${m.last_name || ''}`.trim(),
        course_key: m.course_key,
        batch_year: m.batch_year,
        attendanceStatus: m.attendance_status || 'Present',
        projectTitle: m.project_title || '',
        marks: m.marks !== null && m.marks !== undefined ? String(m.marks) : '',
        remarks: m.remarks || ''
      }));
      setEntriesForm(rows);
      setDetailTab(isApprovalsView ? 'monitor' : (hasMentorProfile ? 'my_mentees' : 'monitor'));
    } catch (error) {
      showToast(error.message || 'Failed to load review details', 'error');
      setSelectedReviewId(null);
    } finally {
      setIsDetailLoading(false);
    }
  };

  const handleCreateReview = async (e) => {
    e.preventDefault();
    if (!newReview.title || !newReview.reviewDate) {
      showToast('Review title and date are required.', 'error');
      return;
    }
    setIsCreating(true);
    try {
      await createReview({
        reviewNumber: parseInt(newReview.reviewNumber, 10),
        title: newReview.title,
        reviewDate: newReview.reviewDate,
        academicYear: newReview.academicYear,
        batchYear: newReview.batchYear || null,
        course: newReview.course || null,
        maxMarks: Number(newReview.maxMarks) || 100,
        description: newReview.description || null,
        departmentId: newReview.departmentId || undefined
      });
      showToast('Review posted successfully!', 'success');
      setIsCreateOpen(false);
      setNewReview({
        reviewNumber: '1',
        title: 'Review 1',
        reviewDate: new Date().toISOString().split('T')[0],
        academicYear: '2025-2026',
        batchYear: '',
        course: '',
        maxMarks: '100',
        description: '',
        departmentId: ''
      });
      loadReviews();
    } catch (error) {
      showToast(error.message || 'Failed to post review', 'error');
    } finally {
      setIsCreating(false);
    }
  };

  const handleDeleteReview = async (id) => {
    if (!window.confirm('Delete this review schedule and all submissions?')) return;
    try {
      await deleteReview(id);
      showToast('Review deleted.', 'success');
      if (selectedReviewId === id) {
        setSelectedReviewId(null);
        setDetail(null);
      }
      loadReviews();
    } catch (error) {
      showToast(error.message || 'Failed to delete review', 'error');
    }
  };

  const handleEntryChange = (idx, field, value) => {
    setEntriesForm((prev) =>
      prev.map((row, i) => (i === idx ? { ...row, [field]: value } : row))
    );
  };

  const handleSubmitEntries = async (submitForApproval) => {
    if (!selectedReviewId || entriesForm.length === 0) return;
    setIsSavingEntries(true);
    try {
      await submitReviewEntries(selectedReviewId, {
        submitForApproval,
        entries: entriesForm.map((r) => ({
          studentId: r.studentId,
          attendanceStatus: r.attendanceStatus,
          projectTitle: r.projectTitle,
          marks: r.marks,
          remarks: r.remarks
        }))
      });
      showToast(
        submitForApproval
          ? 'Review submitted for HOD approval!'
          : 'Draft saved successfully!',
        'success'
      );
      await openReviewDetail(selectedReviewId);
      loadReviews();
    } catch (error) {
      showToast(error.message || 'Failed to save review entries', 'error');
    } finally {
      setIsSavingEntries(false);
    }
  };

  const openDecisionModal = (mentorRow, status) => {
    setDecisionTarget(mentorRow);
    setDecisionStatus(status);
    setHodRemarks(mentorRow.hodRemarks || '');
  };

  const handleDecideSubmit = async (e) => {
    e.preventDefault();
    if (!decisionTarget || !selectedReviewId) return;
    setIsDeciding(true);
    try {
      await decideReviewSubmission(selectedReviewId, decisionTarget.submissionId, {
        status: decisionStatus,
        hodRemarks
      });
      showToast(`Submission ${decisionStatus.toLowerCase()}!`, 'success');
      setDecisionTarget(null);
      setHodRemarks('');
      await openReviewDetail(selectedReviewId);
      loadReviews();
    } catch (error) {
      showToast(error.message || 'Failed to update approval status', 'error');
    } finally {
      setIsDeciding(false);
    }
  };

  const handleDownloadPdf = async (reviewId, mentorId = null, label = '') => {
    try {
      await downloadReviewPdf(reviewId, mentorId ? { mentorId } : {}, label);
      showToast('Review PDF downloaded!', 'success');
    } catch (error) {
      showToast(error.message || 'Failed to download review PDF', 'error');
    }
  };

  const statusBadgeVariant = (status) => {
    if (status === 'Approved') return 'success';
    if (status === 'Rejected') return 'danger';
    if (status === 'Pending Approval') return 'warning';
    if (status === 'Draft') return 'info';
    return 'default';
  };

  // Detail View
  if (selectedReviewId && detail) {
    const rev = detail.review;
    const isApproved = detail.mySubmission?.status === 'Approved';

    return (
      <div className="space-y-6">
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => { setSelectedReviewId(null); setDetail(null); }}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-brand-600 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to All Reviews</span>
            </button>

            <div className="flex flex-wrap items-center gap-2">
              {hasMentorProfile && (
                <Button
                  size="sm"
                  variant="outline"
                  icon={Download}
                  onClick={() => handleDownloadPdf(rev.id, null, `${rev.title}`)}
                >
                  Download My Review PDF
                </Button>
              )}
              {isLead && (
                <Button
                  size="sm"
                  icon={Download}
                  onClick={() => handleDownloadPdf(rev.id, null, `${rev.title}_All`)}
                >
                  Download Consolidated PDF
                </Button>
              )}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-slate-100 pt-4">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <span className="px-2.5 py-0.5 rounded-full bg-brand-50 text-brand-700 border border-brand-200 text-xs font-bold">
                  Review {rev.review_number}
                </span>
                <span className="text-xs font-mono text-slate-500 inline-flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" /> {rev.review_date}
                </span>
                {rev.course && (
                  <span className="text-xs font-semibold text-slate-700 bg-slate-100 px-2 py-0.5 rounded">
                    {rev.course}
                  </span>
                )}
                {rev.batch_year && (
                  <span className="text-xs font-semibold text-slate-700 bg-slate-100 px-2 py-0.5 rounded">
                    Batch: {rev.batch_year}
                  </span>
                )}
              </div>
              <h1 className="text-xl font-bold text-slate-900">{rev.title}</h1>
              {rev.description && <p className="text-xs text-slate-500 mt-1">{rev.description}</p>}
            </div>
            <div className="text-xs font-semibold text-slate-600">
              Max Marks: <strong className="text-slate-900">{rev.max_marks}</strong>
            </div>
          </div>
        </div>

        {/* Sub-tabs when user is both Lead & Mentor */}
        {isLead && hasMentorProfile && (
          <div className="bg-white p-1.5 rounded-xl border border-slate-200 shadow-xs inline-flex gap-1 text-xs font-bold">
            <button
              type="button"
              onClick={() => setDetailTab('monitor')}
              className={`px-4 py-2 rounded-lg cursor-pointer ${
                detailTab === 'monitor' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              HOD Monitoring ({detail.mentorOverview?.length || 0} Mentors)
            </button>
            <button
              type="button"
              onClick={() => setDetailTab('my_mentees')}
              className={`px-4 py-2 rounded-lg cursor-pointer ${
                detailTab === 'my_mentees' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              My Mentees Review ({entriesForm.length})
            </button>
          </div>
        )}

        {/* HOD / Coordinator / Admin Monitoring Tab */}
        {isLead && detailTab === 'monitor' && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="bg-white p-4 rounded-xl border border-slate-200">
                <span className="text-[11px] font-bold uppercase text-slate-500">Not Started</span>
                <p className="text-2xl font-bold text-slate-900 mt-1">
                  {detail.mentorOverview.filter((m) => m.status === 'Not Started' || m.status === 'Draft').length}
                </p>
              </div>
              <div className="bg-white p-4 rounded-xl border border-amber-200">
                <span className="text-[11px] font-bold uppercase text-amber-700">Pending Approval</span>
                <p className="text-2xl font-bold text-amber-900 mt-1">
                  {detail.mentorOverview.filter((m) => m.status === 'Pending Approval').length}
                </p>
              </div>
              <div className="bg-white p-4 rounded-xl border border-emerald-200">
                <span className="text-[11px] font-bold uppercase text-emerald-700">Approved</span>
                <p className="text-2xl font-bold text-emerald-900 mt-1">
                  {detail.mentorOverview.filter((m) => m.status === 'Approved').length}
                </p>
              </div>
              <div className="bg-white p-4 rounded-xl border border-rose-200">
                <span className="text-[11px] font-bold uppercase text-rose-700">Rejected</span>
                <p className="text-2xl font-bold text-rose-900 mt-1">
                  {detail.mentorOverview.filter((m) => m.status === 'Rejected').length}
                </p>
              </div>
            </div>

            <div className="space-y-3">
              {detail.mentorOverview.map((m) => (
                <div key={m.mentorId} className="bg-white rounded-xl p-5 border border-slate-200 shadow-xs space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-bold text-slate-900">{m.mentorName}</h3>
                        <StatusBadge status={m.status} variant={statusBadgeVariant(m.status)} size="sm" />
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {m.designation || 'Faculty'} · Mentees: <strong>{m.menteeCount}</strong> · Entries: <strong>{m.entryCount}</strong> (Present: {m.presentCount})
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        icon={Download}
                        onClick={() => handleDownloadPdf(rev.id, m.mentorId, `${rev.title}_${m.mentorName}`)}
                      >
                        PDF Report
                      </Button>
                      {canApprove && m.submissionId && m.status !== 'Draft' && (
                        <>
                          <Button
                            size="sm"
                            icon={CheckCircle2}
                            onClick={() => openDecisionModal(m, 'Approved')}
                          >
                            Approve
                          </Button>
                          <Button
                            size="sm"
                            variant="danger"
                            icon={XCircle}
                            onClick={() => openDecisionModal(m, 'Rejected')}
                          >
                            Reject
                          </Button>
                        </>
                      )}
                    </div>
                  </div>

                  {m.hodRemarks && (
                    <div className="text-xs bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-700">
                      <strong>HOD Remarks:</strong> {m.hodRemarks}
                    </div>
                  )}

                  {m.entries.length > 0 && (
                    <div className="overflow-x-auto border border-slate-200 rounded-lg">
                      <table className="min-w-full divide-y divide-slate-200 text-xs">
                        <thead className="bg-slate-50">
                          <tr>
                            <th className="px-3 py-2 text-left font-bold text-slate-600 uppercase">Reg No</th>
                            <th className="px-3 py-2 text-left font-bold text-slate-600 uppercase">Mentee</th>
                            <th className="px-3 py-2 text-center font-bold text-slate-600 uppercase">Attendance</th>
                            <th className="px-3 py-2 text-left font-bold text-slate-600 uppercase">Title</th>
                            <th className="px-3 py-2 text-center font-bold text-slate-600 uppercase">Marks</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 bg-white">
                          {m.entries.map((e) => (
                            <tr key={e.id}>
                              <td className="px-3 py-2 font-mono font-semibold text-slate-800">{e.register_number}</td>
                              <td className="px-3 py-2 font-medium text-slate-900">{e.first_name} {e.last_name || ''}</td>
                              <td className="px-3 py-2 text-center">
                                <StatusBadge
                                  status={e.attendance_status}
                                  variant={e.attendance_status === 'Present' ? 'success' : 'danger'}
                                  size="sm"
                                />
                              </td>
                              <td className="px-3 py-2 text-slate-700">{e.project_title || '—'}</td>
                              <td className="px-3 py-2 text-center font-bold text-slate-900">
                                {e.marks !== null && e.marks !== undefined ? `${e.marks} / ${rev.max_marks}` : '—'}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Mentor Attendance & Marks Entry Tab */}
        {hasMentorProfile && detailTab === 'my_mentees' && (
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <span>Mentee Attendance, Title &amp; Marks</span>
                  {detail.mySubmission && (
                    <StatusBadge
                      status={detail.mySubmission.status}
                      variant={statusBadgeVariant(detail.mySubmission.status)}
                      size="sm"
                    />
                  )}
                </h2>
                {detail.mySubmission?.hod_remarks && (
                  <p className="text-xs text-rose-700 bg-rose-50 border border-rose-200 px-3 py-1.5 rounded-lg mt-2">
                    <strong>HOD Remarks:</strong> {detail.mySubmission.hod_remarks}
                  </p>
                )}
              </div>

              {!isApproved && entriesForm.length > 0 && (
                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    icon={Save}
                    isLoading={isSavingEntries}
                    onClick={() => handleSubmitEntries(false)}
                  >
                    Save Draft
                  </Button>
                  <Button
                    size="sm"
                    icon={Send}
                    isLoading={isSavingEntries}
                    onClick={() => handleSubmitEntries(true)}
                  >
                    Submit for HOD Approval
                  </Button>
                </div>
              )}
            </div>

            {entriesForm.length === 0 ? (
              <div className="p-10 text-center text-xs text-slate-500">
                No assigned mentees match this review&apos;s batch/course filter.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200 text-xs">
                  <thead className="bg-slate-50">
                    <tr>
                      <th className="px-4 py-3 text-left font-bold text-slate-600 uppercase">Reg No</th>
                      <th className="px-4 py-3 text-left font-bold text-slate-600 uppercase">Mentee Name</th>
                      <th className="px-3 py-3 text-center font-bold text-slate-600 uppercase">Attendance</th>
                      <th className="px-3 py-3 text-left font-bold text-slate-600 uppercase min-w-[220px]">Project / Review Title</th>
                      <th className="px-3 py-3 text-center font-bold text-slate-600 uppercase w-32">Marks (/{rev.max_marks})</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 bg-white">
                    {entriesForm.map((row, idx) => (
                      <tr key={row.studentId} className="hover:bg-slate-50/70">
                        <td className="px-4 py-3 font-mono font-semibold text-slate-800">{row.register_number}</td>
                        <td className="px-4 py-3">
                          <div className="font-bold text-slate-900">{row.name}</div>
                          <div className="text-[11px] text-slate-500">{row.course_key} · {row.batch_year}</div>
                        </td>
                        <td className="px-3 py-3 text-center">
                          <select
                            disabled={isApproved}
                            value={row.attendanceStatus}
                            onChange={(e) => handleEntryChange(idx, 'attendanceStatus', e.target.value)}
                            className={`rounded-lg border px-2.5 py-1.5 text-xs font-bold ${
                              row.attendanceStatus === 'Absent'
                                ? 'bg-rose-50 border-rose-300 text-rose-800'
                                : 'bg-emerald-50 border-emerald-300 text-emerald-800'
                            }`}
                          >
                            <option value="Present">Present</option>
                            <option value="Absent">Absent</option>
                          </select>
                        </td>
                        <td className="px-3 py-3">
                          <input
                            type="text"
                            disabled={isApproved}
                            value={row.projectTitle}
                            onChange={(e) => handleEntryChange(idx, 'projectTitle', e.target.value)}
                            placeholder="Enter title..."
                            className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-brand-500"
                          />
                        </td>
                        <td className="px-3 py-3 text-center">
                          <input
                            type="number"
                            step="0.5"
                            min="0"
                            max={rev.max_marks}
                            disabled={isApproved}
                            value={row.marks}
                            onChange={(e) => handleEntryChange(idx, 'marks', e.target.value)}
                            placeholder="0"
                            className="w-24 mx-auto text-center rounded-lg border border-slate-300 px-2 py-1.5 text-xs font-bold focus:outline-none focus:ring-2 focus:ring-brand-500"
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* HOD Approve / Reject Modal */}
        <Modal
          isOpen={!!decisionTarget}
          onClose={() => !isDeciding && setDecisionTarget(null)}
          title={`${decisionStatus} Review Submission`}
          size="md"
        >
          {decisionTarget && (
            <form onSubmit={handleDecideSubmit} className="space-y-4">
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs">
                <strong>Mentor:</strong> {decisionTarget.mentorName} ({decisionTarget.entryCount} mentees)
              </div>
              <Textarea
                label="HOD Remarks"
                placeholder="Add optional approval/rejection remarks for the mentor..."
                value={hodRemarks}
                onChange={(e) => setHodRemarks(e.target.value)}
                rows={3}
              />
              <div className="flex justify-end gap-3 pt-3 border-t border-slate-100">
                <Button variant="outline" onClick={() => setDecisionTarget(null)} disabled={isDeciding}>
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant={decisionStatus === 'Rejected' ? 'danger' : 'primary'}
                  isLoading={isDeciding}
                >
                  Confirm {decisionStatus}
                </Button>
              </div>
            </form>
          )}
        </Modal>
      </div>
    );
  }

  // List View
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-xl border border-slate-200 shadow-xs">
        <div>
          <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <ClipboardCheck className="w-5 h-5 text-brand-600" />
            <span>{isApprovalsView ? 'Review Approvals (HOD)' : isMentoringView ? 'My Mentoring Reviews' : 'Department Reviews'}</span>
          </h1>
          <p className="text-xs text-slate-500 mt-1 font-medium">
            {isApprovalsView
              ? 'Post department review dates, monitor mentor submission statuses, and approve or reject submitted reviews with remarks.'
              : 'Mark attendance, project title, and marks for your assigned mentees, submit for HOD approval, and export signed PDF reports.'}
          </p>
        </div>

        {canPostReview && (
          <Button icon={PlusCircle} onClick={() => setIsCreateOpen(true)}>
            Post Review Date
          </Button>
        )}
      </div>

      {isLoading ? (
        <div className="p-10 text-center bg-white rounded-xl border border-slate-200 text-xs text-slate-500">
          Loading department reviews...
        </div>
      ) : reviews.length === 0 ? (
        <div className="p-10 text-center bg-white rounded-xl border border-slate-200 text-sm text-slate-400">
          No department reviews posted yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {reviews.map((rev) => (
            <div key={rev.id} className="bg-white rounded-xl p-5 border border-slate-200 shadow-xs flex flex-col justify-between hover:border-brand-300 transition-all">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-brand-50 text-brand-700 border border-brand-200 text-xs font-bold">
                    Review {rev.review_number}
                  </span>
                  {rev.my_submission && (
                    <StatusBadge
                      status={rev.my_submission.status}
                      variant={statusBadgeVariant(rev.my_submission.status)}
                      size="sm"
                    />
                  )}
                </div>

                <div>
                  <h3 className="text-base font-bold text-slate-900">{rev.title}</h3>
                  <p className="text-xs font-mono text-slate-500 mt-1 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-brand-600" />
                    {rev.review_date}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2 text-[11px] text-slate-600">
                  {rev.course && <span className="px-2 py-0.5 rounded bg-slate-100 font-semibold">{rev.course}</span>}
                  {rev.batch_year && <span className="px-2 py-0.5 rounded bg-slate-100 font-semibold">Batch {rev.batch_year}</span>}
                  <span className="px-2 py-0.5 rounded bg-slate-100 font-semibold">Max: {rev.max_marks}</span>
                </div>

                {isLead && (
                  <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100 text-center text-[11px]">
                    <div className="p-1.5 rounded bg-amber-50 text-amber-800 font-bold">
                      {rev.pending_count} Pending
                    </div>
                    <div className="p-1.5 rounded bg-emerald-50 text-emerald-800 font-bold">
                      {rev.approved_count} Approved
                    </div>
                    <div className="p-1.5 rounded bg-rose-50 text-rose-800 font-bold">
                      {rev.rejected_count} Rejected
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                <Button size="sm" onClick={() => openReviewDetail(rev.id)} icon={Users}>
                  {isApprovalsView ? 'Monitor & Approve' : hasMentorProfile ? 'Enter Marks' : 'Monitor Reviews'}
                </Button>
                <div className="flex items-center gap-1">
                  <Button
                    size="sm"
                    variant="outline"
                    icon={Download}
                    onClick={() => handleDownloadPdf(rev.id, null, rev.title)}
                    title="Download PDF Report"
                  >
                    PDF
                  </Button>
                  {isLead && (
                    <button
                      type="button"
                      onClick={() => handleDeleteReview(rev.id)}
                      className="p-2 rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                      title="Delete Review"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Post Review Date Modal */}
      <Modal isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} title="Post New Department Review" size="md">
        <form onSubmit={handleCreateReview} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Review Number *"
              value={newReview.reviewNumber}
              onChange={(e) => {
                const val = e.target.value;
                setNewReview({ ...newReview, reviewNumber: val, title: `Review ${val}` });
              }}
              options={[
                { value: '1', label: 'Review 1 (First Review)' },
                { value: '2', label: 'Review 2 (Second Review)' },
                { value: '3', label: 'Review 3 (Final Review)' }
              ]}
            />
            <DatePicker
              label="Review Date *"
              value={newReview.reviewDate}
              onChange={(e) => setNewReview({ ...newReview, reviewDate: e.target.value })}
              required
            />
          </div>

          <Input
            label="Review Title *"
            value={newReview.title}
            onChange={(e) => setNewReview({ ...newReview, title: e.target.value })}
            placeholder="e.g. First Project Review"
            required
          />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Input
              label="Course / Class"
              value={newReview.course}
              onChange={(e) => setNewReview({ ...newReview, course: e.target.value })}
              placeholder="e.g. MCA"
            />
            <Input
              label="Batch Year"
              value={newReview.batchYear}
              onChange={(e) => setNewReview({ ...newReview, batchYear: e.target.value })}
              placeholder="e.g. 2024-2026"
            />
            <Input
              label="Max Marks"
              type="number"
              value={newReview.maxMarks}
              onChange={(e) => setNewReview({ ...newReview, maxMarks: e.target.value })}
            />
          </div>

          {role === 'Admin' && departments.length > 0 && (
            <Select
              label="Department"
              placeholder="Select department"
              value={newReview.departmentId}
              onChange={(e) => setNewReview({ ...newReview, departmentId: e.target.value })}
              options={departments.map((d) => ({ value: String(d.id), label: `${d.code} — ${d.name}` }))}
            />
          )}

          <Textarea
            label="Instructions / Notes"
            placeholder="Optional instructions for mentors regarding this review..."
            value={newReview.description}
            onChange={(e) => setNewReview({ ...newReview, description: e.target.value })}
            rows={3}
          />

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
            <Button variant="outline" onClick={() => setIsCreateOpen(false)} disabled={isCreating}>
              Cancel
            </Button>
            <Button type="submit" isLoading={isCreating}>
              Post Review
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
