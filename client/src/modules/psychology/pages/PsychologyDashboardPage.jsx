import React, { useState, useEffect, useCallback } from 'react';
import {
  getPsychologyBookings,
  updatePsychologyBookingStatus,
  updatePsychologyBookingRemarks
} from '../services/psychology.service';
import { useAuth } from '../../../contexts/AuthContext';
import { useToast } from '../../../contexts/ToastContext';
import { Button } from '../../../components/common/Button';
import { Textarea } from '../../../components/common/Textarea';
import { Modal } from '../../../components/common/Modal';
import { StatusBadge } from '../../../components/common/StatusBadge';
import {
  HeartHandshake,
  Calendar,
  Clock,
  CheckCircle2,
  XCircle,
  FileEdit,
  User
} from 'lucide-react';

export const PsychologyDashboardPage = () => {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [bookings, setBookings] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('all');

  // Remarks / Reject Modal
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [modalMode, setModalMode] = useState('remarks'); // 'remarks' | 'reject'
  const [remarksText, setRemarksText] = useState('');
  const [markCompleted, setMarkCompleted] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const loadBookings = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await getPsychologyBookings();
      setBookings(res.data || []);
    } catch (error) {
      showToast(error.message || 'Failed to load counselling requests', 'error');
    } finally {
      setIsLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  const handleQuickApprove = async (booking) => {
    try {
      await updatePsychologyBookingStatus(booking.id, 'Approved');
      showToast(`Approved counselling request for ${booking.student_first_name}.`, 'success');
      loadBookings();
    } catch (error) {
      showToast(error.message || 'Failed to approve request', 'error');
    }
  };

  const openRejectModal = (booking) => {
    setSelectedBooking(booking);
    setModalMode('reject');
    setRemarksText(booking.remarks || '');
  };

  const openRemarksModal = (booking) => {
    setSelectedBooking(booking);
    setModalMode('remarks');
    setRemarksText(booking.remarks || '');
    setMarkCompleted(booking.status === 'Approved' || booking.status === 'Scheduled');
  };

  const handleModalSubmit = async (e) => {
    e.preventDefault();
    if (!selectedBooking) return;
    if (!remarksText.trim()) {
      showToast(
        modalMode === 'reject'
          ? 'Please enter a reason for rejecting this request.'
          : 'Please enter post-counselling remarks for the student.',
        'error'
      );
      return;
    }

    setIsSaving(true);
    try {
      if (modalMode === 'reject') {
        await updatePsychologyBookingStatus(selectedBooking.id, 'Rejected', remarksText.trim());
        showToast('Counselling request rejected.', 'success');
      } else {
        await updatePsychologyBookingRemarks(selectedBooking.id, remarksText.trim(), markCompleted);
        showToast('Post-counselling remarks saved successfully!', 'success');
      }
      setSelectedBooking(null);
      setRemarksText('');
      loadBookings();
    } catch (error) {
      showToast(error.message || 'Failed to save changes', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const counts = {
    pending: bookings.filter((b) => b.status === 'Pending' || b.status === 'Scheduled').length,
    approved: bookings.filter((b) => b.status === 'Approved').length,
    completed: bookings.filter((b) => b.status === 'Completed').length,
    rejected: bookings.filter((b) => b.status === 'Rejected' || b.status === 'Cancelled').length
  };

  const filtered = bookings.filter((b) => {
    if (filterStatus === 'all') return true;
    if (filterStatus === 'Pending') return b.status === 'Pending' || b.status === 'Scheduled';
    if (filterStatus === 'Rejected') return b.status === 'Rejected' || b.status === 'Cancelled';
    return b.status === filterStatus;
  });

  const badgeVariant = (status) => {
    if (status === 'Completed' || status === 'Approved') return 'success';
    if (status === 'Rejected' || status === 'Cancelled') return 'danger';
    return 'warning';
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-rose-900 via-rose-800 to-slate-900 text-white rounded-2xl p-6 sm:p-8 shadow-xl">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-rose-100 text-xs font-semibold mb-3 border border-white/10">
          <HeartHandshake className="w-3.5 h-3.5" />
          <span>Psychology Counsellor Dashboard</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
          Welcome, {user?.profile?.name || user?.email}
        </h1>
        <p className="text-rose-100/80 text-sm mt-1 max-w-2xl">
          Review incoming student counselling requests, approve or reject appointments, and record post-counselling remarks for students.
        </p>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl border border-amber-200 shadow-xs">
          <span className="text-xs font-bold uppercase text-amber-700">Pending Requests</span>
          <p className="text-2xl font-extrabold text-amber-900 mt-1">{counts.pending}</p>
        </div>
        <div className="bg-white p-5 rounded-xl border border-indigo-200 shadow-xs">
          <span className="text-xs font-bold uppercase text-indigo-700">Approved</span>
          <p className="text-2xl font-extrabold text-indigo-900 mt-1">{counts.approved}</p>
        </div>
        <div className="bg-white p-5 rounded-xl border border-emerald-200 shadow-xs">
          <span className="text-xs font-bold uppercase text-emerald-700">Completed</span>
          <p className="text-2xl font-extrabold text-emerald-900 mt-1">{counts.completed}</p>
        </div>
        <div className="bg-white p-5 rounded-xl border border-rose-200 shadow-xs">
          <span className="text-xs font-bold uppercase text-rose-700">Rejected</span>
          <p className="text-2xl font-extrabold text-rose-900 mt-1">{counts.rejected}</p>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="bg-white p-2 rounded-xl border border-slate-200 shadow-xs flex flex-wrap gap-2 text-xs font-bold">
        {[
          { key: 'all', label: `All Requests (${bookings.length})` },
          { key: 'Pending', label: `Pending (${counts.pending})` },
          { key: 'Approved', label: `Approved (${counts.approved})` },
          { key: 'Completed', label: `Completed (${counts.completed})` },
          { key: 'Rejected', label: `Rejected (${counts.rejected})` }
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setFilterStatus(tab.key)}
            className={`px-3.5 py-2 rounded-lg transition-colors cursor-pointer ${
              filterStatus === tab.key
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Requests List */}
      {isLoading ? (
        <div className="p-10 text-center bg-white rounded-xl border border-slate-200 text-xs text-slate-500">
          Loading counselling requests...
        </div>
      ) : filtered.length === 0 ? (
        <div className="p-10 text-center bg-white rounded-xl border border-slate-200 text-sm text-slate-400">
          No counselling requests match this status filter.
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((b) => {
            const isPending = b.status === 'Pending' || b.status === 'Scheduled';
            return (
              <div
                key={b.id}
                className="bg-white rounded-xl p-5 border border-slate-200 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={b.status} variant={badgeVariant(b.status)} size="sm" />
                    <span className="text-xs font-mono font-bold text-slate-700 inline-flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      {b.booking_date}
                    </span>
                    <span className="text-xs font-semibold text-rose-700 bg-rose-50 px-2 py-0.5 rounded border border-rose-200 inline-flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {b.time_slot}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                    <User className="w-4 h-4 text-slate-400" />
                    <span>
                      {b.student_first_name} {b.student_last_name || ''} ({b.register_number})
                    </span>
                  </div>

                  <p className="text-xs text-slate-600">
                    <strong>Requested By Mentor:</strong> {b.mentor_name || 'Department Mentor'}
                  </p>

                  {b.reason && (
                    <p className="text-xs text-slate-600 bg-slate-50 px-3 py-2 rounded-lg border border-slate-100">
                      <strong>Reason / Notes:</strong> {b.reason}
                    </p>
                  )}

                  {b.remarks && (
                    <p className="text-xs text-emerald-900 bg-emerald-50 px-3 py-2 rounded-lg border border-emerald-200 whitespace-pre-wrap">
                      <strong>{b.status === 'Rejected' ? 'Rejection Reason:' : 'Post-Counselling Remarks:'}</strong>{' '}
                      {b.remarks}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {isPending && (
                    <>
                      <Button
                        size="sm"
                        icon={CheckCircle2}
                        onClick={() => handleQuickApprove(b)}
                      >
                        Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="danger"
                        icon={XCircle}
                        onClick={() => openRejectModal(b)}
                      >
                        Reject
                      </Button>
                    </>
                  )}
                  {(b.status === 'Approved' || b.status === 'Completed' || isPending) && (
                    <Button
                      size="sm"
                      variant="outline"
                      icon={FileEdit}
                      onClick={() => openRemarksModal(b)}
                    >
                      {b.remarks ? 'Edit Remarks' : 'Add Remarks'}
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Remarks / Rejection Modal */}
      <Modal
        isOpen={!!selectedBooking}
        onClose={() => !isSaving && setSelectedBooking(null)}
        title={modalMode === 'reject' ? 'Reject Counselling Request' : 'Post-Counselling Student Remarks'}
        size="md"
      >
        {selectedBooking && (
          <form onSubmit={handleModalSubmit} className="space-y-4">
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs space-y-1">
              <div className="font-bold text-slate-900">
                {selectedBooking.student_first_name} {selectedBooking.student_last_name || ''} ({selectedBooking.register_number})
              </div>
              <div className="text-slate-600">
                {selectedBooking.booking_date} · {selectedBooking.time_slot}
              </div>
            </div>

            <Textarea
              label={modalMode === 'reject' ? 'Reason for Rejection *' : 'Counselling Remarks for Student *'}
              placeholder={
                modalMode === 'reject'
                  ? 'Provide a brief reason for rejecting this request...'
                  : 'Enter observations, guidance, or follow-up remarks after the counselling session...'
              }
              value={remarksText}
              onChange={(e) => setRemarksText(e.target.value)}
              rows={4}
              required
            />

            {modalMode === 'remarks' && (selectedBooking.status === 'Approved' || selectedBooking.status === 'Scheduled' || selectedBooking.status === 'Pending') && (
              <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={markCompleted}
                  onChange={(e) => setMarkCompleted(e.target.checked)}
                  className="rounded border-slate-300 text-brand-600 focus:ring-brand-500"
                />
                <span>Also mark this counselling session as Completed</span>
              </label>
            )}

            <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
              <Button variant="outline" onClick={() => setSelectedBooking(null)} disabled={isSaving}>
                Cancel
              </Button>
              <Button
                type="submit"
                variant={modalMode === 'reject' ? 'danger' : 'primary'}
                isLoading={isSaving}
              >
                {modalMode === 'reject' ? 'Confirm Reject' : 'Save Remarks'}
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};
