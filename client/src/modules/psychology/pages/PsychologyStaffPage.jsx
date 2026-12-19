import React, { useState, useEffect, useCallback } from 'react';
import {
  getPsychologyStaff,
  createPsychologyStaff,
  deletePsychologyStaff,
  getPsychologyBookings,
  updatePsychologyBookingStatus,
  updatePsychologyBookingRemarks
} from '../services/psychology.service';
import { useToast } from '../../../contexts/ToastContext';
import { Button } from '../../../components/common/Button';
import { Input } from '../../../components/common/Input';
import { Textarea } from '../../../components/common/Textarea';
import { Modal } from '../../../components/common/Modal';
import { Table } from '../../../components/common/Table';
import { StatusBadge } from '../../../components/common/StatusBadge';
import { HeartHandshake, UserPlus, Trash2, Calendar, Clock, FileEdit, CheckCircle2 } from 'lucide-react';

export const PsychologyStaffPage = () => {
  const { showToast } = useToast();
  const [staff, setStaff] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    designation: 'Psychology Counsellor',
    specialization: ''
  });
  const [editingBooking, setEditingBooking] = useState(null);
  const [remarksText, setRemarksText] = useState('');
  const [markCompleted, setMarkCompleted] = useState(false);
  const [isSavingRemarks, setIsSavingRemarks] = useState(false);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [staffRes, bookRes] = await Promise.all([
        getPsychologyStaff(),
        getPsychologyBookings()
      ]);
      setStaff(staffRes.data || []);
      setBookings(bookRes.data || []);
    } catch (error) {
      showToast(error.message || 'Failed to load psychology faculty data', 'error');
    } finally {
      setIsLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleAddStaff = async (e) => {
    e.preventDefault();
    if (!form.name) return;
    setIsSubmitting(true);
    try {
      await createPsychologyStaff(form);
      showToast('Psychology faculty member added successfully!', 'success');
      setForm({ name: '', email: '', password: '', phone: '', designation: 'Psychology Counsellor', specialization: '' });
      setIsModalOpen(false);
      loadData();
    } catch (error) {
      showToast(error.message || 'Failed to add psychology faculty member', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteStaff = async (member) => {
    try {
      await deletePsychologyStaff(member.id);
      showToast(`${member.name} removed`, 'success');
      loadData();
    } catch (error) {
      showToast(error.message || 'Failed to remove psychology staff', 'error');
    }
  };

  const handleStatusUpdate = async (bookingId, status) => {
    try {
      await updatePsychologyBookingStatus(bookingId, status);
      showToast(`Session marked as ${status}`, 'success');
      loadData();
    } catch (error) {
      showToast(error.message || 'Failed to update status', 'error');
    }
  };

  const openRemarksModal = (booking) => {
    setEditingBooking(booking);
    setRemarksText(booking.remarks || '');
    setMarkCompleted(booking.status === 'Scheduled');
  };

  const handleSaveRemarks = async (e) => {
    e.preventDefault();
    if (!editingBooking) return;
    if (!remarksText.trim()) {
      showToast('Please enter remarks for the student.', 'error');
      return;
    }
    setIsSavingRemarks(true);
    try {
      await updatePsychologyBookingRemarks(editingBooking.id, remarksText.trim(), markCompleted);
      showToast('Psychology counselling remarks saved successfully!', 'success');
      setEditingBooking(null);
      setRemarksText('');
      loadData();
    } catch (error) {
      showToast(error.message || 'Failed to save remarks', 'error');
    } finally {
      setIsSavingRemarks(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <HeartHandshake className="w-5 h-5 text-rose-600" />
            Psychology Faculty &amp; Counselling Schedule
          </h1>
          <p className="text-xs text-slate-500 mt-1 font-medium">
            Manage psychology faculty counsellors that mentors can book for their mentees.
          </p>
        </div>
        <Button icon={UserPlus} onClick={() => setIsModalOpen(true)}>
          Add Psychology Faculty
        </Button>
      </div>

      {/* Staff Table */}
      <Table
        headers={['Faculty Name', 'Designation', 'Specialization', 'Contact', 'Status', 'Actions']}
        data={staff}
        isLoading={isLoading}
        emptyMessage="No psychology faculty members added yet."
        renderRow={(m) => (
          <tr key={m.id} className="hover:bg-slate-50 text-xs">
            <td className="px-4 py-3 font-bold text-slate-900">{m.name}</td>
            <td className="px-4 py-3 text-slate-700">{m.designation || 'Psychology Counsellor'}</td>
            <td className="px-4 py-3 text-slate-600">{m.specialization || 'General Student Counselling'}</td>
            <td className="px-4 py-3 text-slate-600">
              <div>{m.email || '—'}</div>
              <div className="font-mono text-[11px] text-slate-400">{m.phone || ''}</div>
            </td>
            <td className="px-4 py-3">
              <StatusBadge status={m.status} variant={m.status === 'Active' ? 'success' : 'danger'} size="sm" />
            </td>
            <td className="px-4 py-3">
              <Button size="sm" variant="danger" icon={Trash2} onClick={() => handleDeleteStaff(m)}>
                Remove
              </Button>
            </td>
          </tr>
        )}
      />

      {/* All Scheduled Psychology Sessions */}
      <div className="space-y-3">
        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-800 flex items-center gap-2">
          <Calendar className="w-4 h-4 text-[#000064]" />
          All Booked Psychology Counselling Schedules ({bookings.length})
        </h2>
        <Table
          headers={['Date & Time Slot', 'Psychology Staff', 'Student', 'Assigned By Mentor', 'Reason & Staff Remarks', 'Status', 'Actions']}
          data={bookings}
          emptyMessage="No psychology counselling sessions booked yet."
          renderRow={(b) => (
            <tr key={b.id} className="hover:bg-slate-50 text-xs">
              <td className="px-4 py-3">
                <div className="font-mono font-bold text-slate-900">{b.booking_date}</div>
                <div className="text-[11px] text-brand-700 font-semibold flex items-center gap-1 mt-0.5">
                  <Clock className="w-3 h-3" /> {b.time_slot}
                </div>
              </td>
              <td className="px-4 py-3 font-semibold text-slate-800">{b.staff_name}</td>
              <td className="px-4 py-3">
                <div className="font-bold text-slate-900">{b.student_first_name} {b.student_last_name}</div>
                <div className="font-mono text-[11px] text-slate-500">{b.register_number}</div>
              </td>
              <td className="px-4 py-3 text-slate-600">{b.mentor_name || 'Admin'}</td>
              <td className="px-4 py-3 text-slate-600 max-w-xs">
                <div className="truncate">{b.reason || '—'}</div>
                {b.remarks && (
                  <div className="mt-1 text-[11px] text-emerald-800 bg-emerald-50 px-2 py-1 rounded border border-emerald-200 whitespace-pre-wrap">
                    <strong>Remarks:</strong> {b.remarks}
                  </div>
                )}
              </td>
              <td className="px-4 py-3">
                <StatusBadge
                  status={b.status}
                  variant={b.status === 'Completed' ? 'success' : b.status === 'Cancelled' ? 'danger' : 'info'}
                  size="sm"
                />
              </td>
              <td className="px-4 py-3">
                {b.status !== 'Cancelled' && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Button size="sm" variant="outline" icon={FileEdit} onClick={() => openRemarksModal(b)}>
                      {b.remarks ? 'Edit Remarks' : 'Add Remarks'}
                    </Button>
                    {b.status === 'Scheduled' && (
                      <Button size="sm" variant="outline" icon={CheckCircle2} onClick={() => handleStatusUpdate(b.id, 'Completed')}>
                        Complete
                      </Button>
                    )}
                  </div>
                )}
              </td>
            </tr>
          )}
        />
      </div>

      {/* Add Psychology Faculty Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Add Psychology Faculty Member" size="md">
        <form onSubmit={handleAddStaff} className="space-y-4">
          <Input
            label="Full Name *"
            placeholder="e.g. Dr. Meena Sundaram"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Login Email Address"
              type="email"
              placeholder="counsellor@periyar.edu"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
            <Input
              label="Login Password (default: psych123)"
              type="password"
              placeholder="psych123"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Phone Number"
              placeholder="9876543210"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
            <Input
              label="Designation"
              placeholder="Psychology Counsellor"
              value={form.designation}
              onChange={(e) => setForm({ ...form, designation: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-1 gap-4">
            <Input
              label="Specialization"
              placeholder="e.g. Academic Stress & Career"
              value={form.specialization}
              onChange={(e) => setForm({ ...form, specialization: e.target.value })}
            />
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
            <Button variant="outline" onClick={() => setIsModalOpen(false)} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button type="submit" isLoading={isSubmitting}>
              Add Psychology Faculty
            </Button>
          </div>
        </form>
      </Modal>

      {/* Post-Counselling Staff Remarks Modal */}
      <Modal
        isOpen={!!editingBooking}
        onClose={() => !isSavingRemarks && setEditingBooking(null)}
        title="Post-Counselling Student Remarks"
        size="md"
      >
        {editingBooking && (
          <form onSubmit={handleSaveRemarks} className="space-y-4">
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs space-y-1">
              <div className="font-bold text-slate-900">
                Student: {editingBooking.student_first_name} {editingBooking.student_last_name} ({editingBooking.register_number})
              </div>
              <div className="text-slate-600">
                Psychology Staff: <strong>{editingBooking.staff_name}</strong> · {editingBooking.booking_date} ({editingBooking.time_slot})
              </div>
            </div>

            <Textarea
              label="Counselling Remarks *"
              placeholder="Enter remarks, observations, or follow-up guidance for this student..."
              value={remarksText}
              onChange={(e) => setRemarksText(e.target.value)}
              rows={4}
              required
            />

            {editingBooking.status === 'Scheduled' && (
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
              <Button variant="outline" onClick={() => setEditingBooking(null)} disabled={isSavingRemarks}>
                Cancel
              </Button>
              <Button type="submit" isLoading={isSavingRemarks}>
                Save Remarks
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};
