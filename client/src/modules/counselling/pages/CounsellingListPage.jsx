import React, { useState, useEffect, useCallback } from 'react';
import { getCounsellingSessions, createCounsellingSession } from '../services/counselling.service';
import { getStudents } from '../../students/services/student.service';
import {
  getPsychologyStaff,
  getBookedSlots,
  getPsychologyBookings,
  createPsychologyBooking,
  updatePsychologyBookingStatus,
  updatePsychologyBookingRemarks
} from '../../psychology/services/psychology.service';

const formatTimeTo12Hr = (time24) => {
  if (!time24 || !time24.includes(':')) return '';
  const [hStr, mStr] = time24.split(':');
  const h = parseInt(hStr, 10);
  if (Number.isNaN(h)) return '';
  const suffix = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${String(h12).padStart(2, '0')}:${mStr} ${suffix}`;
};
import { usePermission } from '../../../hooks/usePermission';
import { useToast } from '../../../contexts/ToastContext';
import { Button } from '../../../components/common/Button';
import { Input } from '../../../components/common/Input';
import { Select } from '../../../components/common/Select';
import { Textarea } from '../../../components/common/Textarea';
import { Modal } from '../../../components/common/Modal';
import { StatusBadge } from '../../../components/common/StatusBadge';
import { DatePicker } from '../../../components/common/DatePicker';
import { Pagination } from '../../../components/common/Pagination';
import { SEMESTERS, COUNSELLING_CATEGORIES, isDeptLeadRole } from '../../../constants';
import { MessageSquare, PlusCircle, Calendar, User, CheckSquare, HeartHandshake, Clock, AlertCircle, FileEdit } from 'lucide-react';

export const CounsellingListPage = () => {
  const { can, role } = usePermission();
  const { showToast } = useToast();

  const [sessions, setSessions] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [semesterFilter, setSemesterFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [mySessionsOnly, setMySessionsOnly] = useState(role === 'Mentor' ? 'true' : 'false');
  const [isLoading, setIsLoading] = useState(true);

  // Modal State
  const [activeTab, setActiveTab] = useState('mentor'); // 'mentor' | 'psychology'
  const [isLogOpen, setIsLogOpen] = useState(false);
  const [studentsList, setStudentsList] = useState([]);
  const [newSession, setNewSession] = useState({
    studentId: '',
    semester: 5,
    sessionDate: new Date().toISOString().split('T')[0],
    category: 'Academic',
    discussionSummary: '',
    actionPlan: '',
    mentorRemarks: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Psychology Counselling State
  const [psychBookings, setPsychBookings] = useState([]);
  const [psychStaffList, setPsychStaffList] = useState([]);
  const [isPsychModalOpen, setIsPsychModalOpen] = useState(false);
  const [bookedSlots, setBookedSlots] = useState([]);
  const [isCheckingSlots, setIsCheckingSlots] = useState(false);
  const [isBookingPsych, setIsBookingPsych] = useState(false);
  const [psychForm, setPsychForm] = useState({
    studentId: '',
    psychologyStaffId: '',
    bookingDate: new Date().toISOString().split('T')[0],
    startTime: '',
    endTime: '',
    reason: ''
  });
  const [editingPsychBooking, setEditingPsychBooking] = useState(null);
  const [psychRemarksText, setPsychRemarksText] = useState('');
  const [markPsychCompleted, setMarkPsychCompleted] = useState(false);
  const [isSavingPsychRemarks, setIsSavingPsychRemarks] = useState(false);

  const fetchSessions = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await getCounsellingSessions({
        semester: semesterFilter,
        category: categoryFilter,
        mySessionsOnly,
        ...(isDeptLeadRole(role) ? { scope: 'mentor' } : {}),
        page,
        limit: 10
      });
      setSessions(res.data || []);
      setTotal(res.meta?.total || 0);
    } catch (error) {
      showToast(error.message || 'Failed to fetch counselling sessions', 'error');
    } finally {
      setIsLoading(false);
    }
  }, [semesterFilter, categoryFilter, mySessionsOnly, page]);

  useEffect(() => {
    fetchSessions();
  }, [fetchSessions]);

  const fetchPsychBookings = useCallback(async () => {
    try {
      const res = await getPsychologyBookings(isDeptLeadRole(role) ? { scope: 'mentor' } : {});
      setPsychBookings(res.data || []);
    } catch {
      // silent fallback
    }
  }, [role]);

  useEffect(() => {
    fetchPsychBookings();
  }, [fetchPsychBookings]);

  useEffect(() => {
    if (!isPsychModalOpen || !psychForm.psychologyStaffId || !psychForm.bookingDate) {
      setBookedSlots([]);
      return;
    }
    setIsCheckingSlots(true);
    getBookedSlots(psychForm.psychologyStaffId, psychForm.bookingDate)
      .then((res) => {
        const booked = res.data || [];
        setBookedSlots(booked);
      })
      .catch(() => setBookedSlots([]))
      .finally(() => setIsCheckingSlots(false));
  }, [isPsychModalOpen, psychForm.psychologyStaffId, psychForm.bookingDate]);

  const openPsychModal = async () => {
    setIsPsychModalOpen(true);
    try {
      const [stuRes, staffRes] = await Promise.all([
        getStudents({ limit: 100, assignedOnly: 'true', ...(isDeptLeadRole(role) ? { scope: 'mentor' } : {}) }),
        getPsychologyStaff()
      ]);
      setStudentsList(stuRes.data || []);
      const activeStaff = staffRes.data || [];
      setPsychStaffList(activeStaff);
      if (activeStaff.length > 0 && !psychForm.psychologyStaffId) {
        setPsychForm((prev) => ({ ...prev, psychologyStaffId: String(activeStaff[0].id) }));
      }
    } catch {
      showToast('Failed to load mentees or psychology faculty', 'error');
    }
  };

  const handleBookPsychology = async (e) => {
    e.preventDefault();
    if (!psychForm.studentId || !psychForm.psychologyStaffId || !psychForm.bookingDate || !psychForm.startTime || !psychForm.endTime) {
      showToast('Please select mentee, psychology staff, date, start time, and end time.', 'error');
      return;
    }
    if (psychForm.startTime >= psychForm.endTime) {
      showToast('End time must be after start time.', 'error');
      return;
    }
    const formattedTimeSlot = `${formatTimeTo12Hr(psychForm.startTime)} - ${formatTimeTo12Hr(psychForm.endTime)}`;
    setIsBookingPsych(true);
    try {
      await createPsychologyBooking({
        studentId: parseInt(psychForm.studentId),
        psychologyStaffId: parseInt(psychForm.psychologyStaffId),
        bookingDate: psychForm.bookingDate,
        timeSlot: formattedTimeSlot,
        reason: psychForm.reason
      });
      showToast('Psychology counselling scheduled successfully!', 'success');
      setIsPsychModalOpen(false);
      setPsychForm({
        studentId: '',
        psychologyStaffId: psychStaffList[0] ? String(psychStaffList[0].id) : '',
        bookingDate: new Date().toISOString().split('T')[0],
        startTime: '',
        endTime: '',
        reason: ''
      });
      fetchPsychBookings();
      setActiveTab('psychology');
    } catch (error) {
      showToast(error.message || 'Failed to book psychology counselling', 'error');
      if (psychForm.psychologyStaffId && psychForm.bookingDate) {
        getBookedSlots(psychForm.psychologyStaffId, psychForm.bookingDate)
          .then((r) => setBookedSlots(r.data || []))
          .catch(() => {});
      }
    } finally {
      setIsBookingPsych(false);
    }
  };

  const handlePsychStatusUpdate = async (id, status) => {
    try {
      await updatePsychologyBookingStatus(id, status);
      showToast(`Schedule marked as ${status}`, 'success');
      fetchPsychBookings();
    } catch (error) {
      showToast(error.message || 'Failed to update schedule status', 'error');
    }
  };

  const openPsychRemarksModal = (booking) => {
    setEditingPsychBooking(booking);
    setPsychRemarksText(booking.remarks || '');
    setMarkPsychCompleted(booking.status === 'Scheduled');
  };

  const handleSavePsychRemarks = async (e) => {
    e.preventDefault();
    if (!editingPsychBooking) return;
    if (!psychRemarksText.trim()) {
      showToast('Please enter post-counselling remarks for the student.', 'error');
      return;
    }
    setIsSavingPsychRemarks(true);
    try {
      await updatePsychologyBookingRemarks(
        editingPsychBooking.id,
        psychRemarksText.trim(),
        markPsychCompleted
      );
      showToast('Psychology counselling remarks saved successfully!', 'success');
      setEditingPsychBooking(null);
      setPsychRemarksText('');
      fetchPsychBookings();
    } catch (error) {
      showToast(error.message || 'Failed to save remarks', 'error');
    } finally {
      setIsSavingPsychRemarks(false);
    }
  };

  const openLogModal = async () => {
    setIsLogOpen(true);
    try {
      const res = await getStudents({ limit: 100, assignedOnly: 'true', ...(isDeptLeadRole(role) ? { scope: 'mentor' } : {}) });
      setStudentsList(res.data || []);
    } catch (error) {
      showToast('Failed to fetch assigned students list', 'error');
    }
  };

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    if (!newSession.studentId) {
      showToast('Please select a student mentee', 'error');
      return;
    }
    setIsSubmitting(true);
    try {
      await createCounsellingSession(newSession);
      showToast('Counselling session logged successfully!', 'success');
      setIsLogOpen(false);
      setNewSession({
        studentId: '',
        semester: 5,
        sessionDate: new Date().toISOString().split('T')[0],
        category: 'Academic',
        discussionSummary: '',
        actionPlan: '',
        mentorRemarks: ''
      });
      fetchSessions();
    } catch (error) {
      showToast(error.message || 'Failed to log counselling session', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const categoryBadgeVariant = {
    Academic: 'info',
    Attendance: 'warning',
    Career: 'success',
    Personal: 'purple',
    Disciplinary: 'danger'
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-xl border border-slate-200 shadow-xs">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Semester Counselling Records</h1>
          <p className="text-xs text-slate-500 mt-1 font-medium">
            Digital logs of student counselling sessions, action plans, and faculty mentor remarks.
          </p>
        </div>
        {can('COUNSELLING_CREATE') && (
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="outline" icon={HeartHandshake} onClick={openPsychModal} className="border-rose-300 text-rose-700 hover:bg-rose-50">
              Assign Psychology Staff
            </Button>
            <Button icon={PlusCircle} onClick={openLogModal}>
              Log New Counselling Session
            </Button>
          </div>
        )}
      </div>

      {/* Tab Switcher */}
      <div className="bg-white p-1.5 rounded-xl border border-slate-200 shadow-xs inline-flex items-center gap-1 text-xs font-bold">
        <button
          type="button"
          onClick={() => setActiveTab('mentor')}
          className={`px-4 py-2 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer ${
            activeTab === 'mentor' ? 'bg-[#000064] text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <MessageSquare className="w-4 h-4" />
          <span>Mentor Counselling Logs ({total})</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('psychology')}
          className={`px-4 py-2 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer ${
            activeTab === 'psychology' ? 'bg-rose-600 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <HeartHandshake className="w-4 h-4" />
          <span>Psychology Counselling ({psychBookings.length})</span>
        </button>
      </div>

      {activeTab === 'psychology' ? (
        <div className="space-y-4">
          {psychBookings.length === 0 ? (
            <div className="p-8 text-center text-slate-400 bg-white rounded-xl border border-slate-200 text-sm">
              No psychology counselling sessions scheduled yet.
            </div>
          ) : (
            <div className="space-y-3">
              {psychBookings.map((b) => (
                <div key={b.id} className="bg-white rounded-xl p-5 border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge
                        status={b.status}
                        variant={b.status === 'Completed' ? 'success' : b.status === 'Cancelled' ? 'danger' : 'info'}
                        size="sm"
                      />
                      <span className="text-xs font-mono font-bold text-slate-700 flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        {b.booking_date}
                      </span>
                      <span className="text-xs font-semibold text-rose-700 bg-rose-50 px-2 py-0.5 rounded border border-rose-200 flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {b.time_slot}
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-slate-900">
                      Student: {b.student_first_name} {b.student_last_name} ({b.register_number})
                    </h3>
                    <p className="text-xs text-slate-600">
                      <strong>Psychology Staff:</strong> {b.staff_name} ({b.staff_designation})
                    </p>
                    {b.reason && (
                      <p className="text-xs text-slate-500">
                        <strong>Reason:</strong> {b.reason}
                      </p>
                    )}
                    {b.remarks && (
                      <div className="mt-2 text-xs bg-emerald-50/70 p-2.5 rounded-lg border border-emerald-200 text-emerald-950">
                        <span className="font-bold text-emerald-800 block mb-0.5">
                          Post-Counselling Staff Remarks:
                        </span>
                        <span className="whitespace-pre-wrap">{b.remarks}</span>
                      </div>
                    )}
                  </div>
                  {can('COUNSELLING_CREATE') && b.status !== 'Cancelled' && (
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <Button
                        size="sm"
                        variant="outline"
                        icon={FileEdit}
                        onClick={() => openPsychRemarksModal(b)}
                      >
                        {b.remarks ? 'Edit Remarks' : 'Add Remarks'}
                      </Button>
                      {b.status === 'Scheduled' && (
                        <>
                          <Button size="sm" variant="outline" onClick={() => handlePsychStatusUpdate(b.id, 'Completed')}>
                            Mark Completed
                          </Button>
                          <Button size="sm" variant="danger" onClick={() => handlePsychStatusUpdate(b.id, 'Cancelled')}>
                            Cancel
                          </Button>
                        </>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <>

      {/* Filter Toolbar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-4">
        {role === 'Mentor' && (
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <span className="text-xs font-semibold text-brand-700 bg-brand-50 px-3 py-1 rounded-full border border-brand-200">
              Showing Sessions for Your Assigned Mentees Only
            </span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Select
            placeholder="All Semesters"
            value={semesterFilter}
            onChange={(e) => { setSemesterFilter(e.target.value); setPage(1); }}
            options={SEMESTERS}
          />
          <Select
            placeholder="All Categories"
            value={categoryFilter}
            onChange={(e) => { setCategoryFilter(e.target.value); setPage(1); }}
            options={COUNSELLING_CATEGORIES.map((c) => ({ value: c, label: c }))}
          />
        </div>
      </div>

      {/* Sessions Grid */}
      {isLoading ? (
        <div className="p-8 text-center text-slate-500 bg-white rounded-xl border border-slate-200">
          <div className="w-6 h-6 border-2 border-brand-600 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
          <p className="text-xs font-semibold uppercase tracking-wider">Loading Counselling Sessions...</p>
        </div>
      ) : sessions.length === 0 ? (
        <div className="p-8 text-center text-slate-400 bg-white rounded-xl border border-slate-200 text-sm">
          No counselling session entries match your filters.
        </div>
      ) : (
        <div className="space-y-4">
          {sessions.map((sess) => (
            <div key={sess.id} className="bg-white rounded-xl p-6 border border-slate-200 shadow-xs hover:border-slate-300 transition-all">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-xl bg-brand-50 text-brand-700 font-bold text-xs font-mono border border-brand-100">
                    Sem {sess.semester}
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">
                      {sess.student_first_name} {sess.student_last_name} ({sess.register_number})
                    </h3>
                    <p className="text-xs text-slate-500 font-medium">
                      Conducted by: <span className="text-slate-800 font-semibold">{sess.mentor_name}</span>
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <StatusBadge
                    status={sess.category}
                    variant={categoryBadgeVariant[sess.category] || 'default'}
                  />
                  <span className="text-xs font-mono text-slate-500 flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" />
                    {sess.session_date}
                  </span>
                </div>
              </div>

              {/* Discussion & Action Plan */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 text-xs">
                <div className="md:col-span-2">
                  <span className="font-semibold uppercase tracking-wider text-slate-500 block mb-1">
                    Discussion Summary
                  </span>
                  <p className="text-slate-700 leading-relaxed bg-slate-50 p-3 rounded-lg border border-slate-100 font-normal">
                    {sess.discussion_summary}
                  </p>
                </div>
                <div>
                  <span className="font-semibold uppercase tracking-wider text-slate-500 block mb-1">
                    Action Plan & Remediation
                  </span>
                  <p className="text-slate-700 leading-relaxed bg-emerald-50/50 p-3 rounded-lg border border-emerald-100 font-normal">
                    {sess.action_plan || 'No specific action plan recorded.'}
                  </p>
                </div>
              </div>

              {sess.mentor_remarks && (
                <div className="mt-3 text-xs bg-purple-50/50 p-2.5 rounded-lg border border-purple-100 text-purple-900 font-medium">
                  <span className="font-bold mr-1">Faculty Remarks:</span> {sess.mentor_remarks}
                </div>
              )}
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
        </>
      )}

      {/* Assign Psychology Staff Modal */}
      <Modal
        isOpen={isPsychModalOpen}
        onClose={() => setIsPsychModalOpen(false)}
        title="Assign Psychology Staff for Mentee Counselling"
        size="lg"
      >
        <form onSubmit={handleBookPsychology} className="space-y-4">
          <Select
            label="Select Assigned Mentee *"
            value={psychForm.studentId}
            onChange={(e) => setPsychForm({ ...psychForm, studentId: e.target.value })}
            placeholder="Choose mentee..."
            options={studentsList.map((s) => ({
              value: s.id,
              label: `${s.register_number} - ${s.first_name} ${s.last_name || ''}`
            }))}
            required
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select
              label="Psychology Faculty Member *"
              value={psychForm.psychologyStaffId}
              onChange={(e) => setPsychForm({ ...psychForm, psychologyStaffId: e.target.value })}
              placeholder="Choose psychology staff..."
              options={psychStaffList.map((ps) => ({
                value: String(ps.id),
                label: `${ps.name}${ps.specialization ? ` (${ps.specialization})` : ''}`
              }))}
              required
            />
            <DatePicker
              label="Counselling Date *"
              value={psychForm.bookingDate}
              onChange={(e) => setPsychForm({ ...psychForm, bookingDate: e.target.value })}
              required
            />
          </div>

          <div className="space-y-3">
            <label className="text-xs font-bold text-slate-700 block">
              Custom Time Session * {isCheckingSlots && <span className="text-slate-400 font-normal">(Checking existing bookings...)</span>}
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                type="time"
                label="Start Time *"
                value={psychForm.startTime}
                onChange={(e) => setPsychForm({ ...psychForm, startTime: e.target.value })}
                required
              />
              <Input
                type="time"
                label="End Time *"
                value={psychForm.endTime}
                onChange={(e) => setPsychForm({ ...psychForm, endTime: e.target.value })}
                required
              />
            </div>

            {psychForm.startTime && psychForm.endTime && (
              <div className={`text-xs px-3 py-2 rounded-lg border flex items-center gap-2 font-semibold ${
                psychForm.startTime >= psychForm.endTime
                  ? 'bg-rose-50 border-rose-200 text-rose-700'
                  : 'bg-indigo-50 border-indigo-200 text-indigo-800'
              }`}>
                <Clock className="w-3.5 h-3.5 shrink-0" />
                {psychForm.startTime >= psychForm.endTime
                  ? 'End time must be after start time.'
                  : `Selected Session: ${formatTimeTo12Hr(psychForm.startTime)} - ${formatTimeTo12Hr(psychForm.endTime)}`}
              </div>
            )}

            {bookedSlots.length > 0 && (
              <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-1">
                <div className="font-bold flex items-center gap-1.5">
                  <AlertCircle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                  Already booked sessions for this staff on {psychForm.bookingDate}:
                </div>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {bookedSlots.map((slot) => (
                    <span
                      key={slot}
                      className="px-2 py-0.5 rounded bg-white border border-amber-300 text-amber-800 font-semibold text-[11px]"
                    >
                      {slot}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          <Textarea
            label="Reason / Counselling Notes"
            placeholder="Brief context for the psychology counsellor..."
            value={psychForm.reason}
            onChange={(e) => setPsychForm({ ...psychForm, reason: e.target.value })}
          />

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
            <Button variant="outline" onClick={() => setIsPsychModalOpen(false)} disabled={isBookingPsych}>
              Cancel
            </Button>
            <Button
              type="submit"
              isLoading={isBookingPsych}
              disabled={!psychForm.startTime || !psychForm.endTime || psychForm.startTime >= psychForm.endTime}
            >
              Confirm Psychology Booking
            </Button>
          </div>
        </form>
      </Modal>

      {/* Log Counselling Modal */}
      <Modal isOpen={isLogOpen} onClose={() => setIsLogOpen(false)} title="Log Semester Counselling Session" size="lg">
        <form onSubmit={handleCreateSubmit} className="space-y-4">
          <Select
            label="Select Mentee *"
            value={newSession.studentId}
            onChange={(e) => setNewSession({ ...newSession, studentId: e.target.value })}
            options={studentsList.map((st) => ({
              value: st.id,
              label: `${st.register_number} - ${st.first_name} ${st.last_name || ''} (Sem ${st.current_semester})`
            }))}
            required
          />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Select
              label="Semester *"
              value={newSession.semester}
              onChange={(e) => setNewSession({ ...newSession, semester: e.target.value })}
              options={SEMESTERS}
            />
            <DatePicker
              label="Session Date *"
              value={newSession.sessionDate}
              onChange={(e) => setNewSession({ ...newSession, sessionDate: e.target.value })}
              required
            />
            <Select
              label="Category *"
              value={newSession.category}
              onChange={(e) => setNewSession({ ...newSession, category: e.target.value })}
              options={COUNSELLING_CATEGORIES.map((c) => ({ value: c, label: c }))}
            />
          </div>

          <Textarea
            label="Discussion Summary *"
            placeholder="Key discussion points regarding academics, attendance, or personal feedback..."
            value={newSession.discussionSummary}
            onChange={(e) => setNewSession({ ...newSession, discussionSummary: e.target.value })}
            required
          />

          <Textarea
            label="Action Plan & Remediation Strategy"
            placeholder="Target goals for next semester, remedial classes, or career guidance steps..."
            value={newSession.actionPlan}
            onChange={(e) => setNewSession({ ...newSession, actionPlan: e.target.value })}
          />

          <Input
            label="Faculty Mentor Remarks"
            placeholder="General observations or recommendation..."
            value={newSession.mentorRemarks}
            onChange={(e) => setNewSession({ ...newSession, mentorRemarks: e.target.value })}
          />

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
            <Button variant="outline" onClick={() => setIsLogOpen(false)} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button type="submit" isLoading={isSubmitting}>
              Log Counselling Record
            </Button>
          </div>
        </form>
      </Modal>

      {/* Post-Counselling Psychology Remarks Modal */}
      <Modal
        isOpen={!!editingPsychBooking}
        onClose={() => !isSavingPsychRemarks && setEditingPsychBooking(null)}
        title="Psychology Counselling Staff Remarks"
        size="md"
      >
        {editingPsychBooking && (
          <form onSubmit={handleSavePsychRemarks} className="space-y-4">
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs space-y-1">
              <div className="font-bold text-slate-900">
                Student: {editingPsychBooking.student_first_name} {editingPsychBooking.student_last_name} ({editingPsychBooking.register_number})
              </div>
              <div className="text-slate-600">
                Psychology Staff: <strong>{editingPsychBooking.staff_name}</strong> · {editingPsychBooking.booking_date} ({editingPsychBooking.time_slot})
              </div>
            </div>

            <Textarea
              label="Counselling Remarks for Student *"
              placeholder="Enter observations, guidance, or follow-up remarks after psychology counselling..."
              value={psychRemarksText}
              onChange={(e) => setPsychRemarksText(e.target.value)}
              rows={4}
              required
            />

            {editingPsychBooking.status === 'Scheduled' && (
              <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={markPsychCompleted}
                  onChange={(e) => setMarkPsychCompleted(e.target.checked)}
                  className="rounded border-slate-300 text-brand-600 focus:ring-brand-500"
                />
                <span>Also mark this counselling session as Completed</span>
              </label>
            )}

            <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
              <Button
                variant="outline"
                onClick={() => setEditingPsychBooking(null)}
                disabled={isSavingPsychRemarks}
              >
                Cancel
              </Button>
              <Button type="submit" isLoading={isSavingPsychRemarks}>
                Save Remarks
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};
