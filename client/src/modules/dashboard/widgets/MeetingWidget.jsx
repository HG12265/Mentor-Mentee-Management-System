import React, { useState, useEffect, useCallback } from 'react';
import { getMeetings, createMeeting, deleteMeeting } from '../services/meeting.service';
import { getStudents } from '../../students/services/student.service';
import { useAuth } from '../../../contexts/AuthContext';
import { useToast } from '../../../contexts/ToastContext';
import { Button } from '../../../components/common/Button';
import { Modal } from '../../../components/common/Modal';
import { Input } from '../../../components/common/Input';
import { Select } from '../../../components/common/Select';
import { Textarea } from '../../../components/common/Textarea';
import { Avatar } from '../../../components/common/Avatar';
import {
  Calendar,
  Clock,
  Video,
  MapPin,
  PlusCircle,
  ExternalLink,
  Users,
  AlertCircle,
  Trash2,
  Bell,
  CheckCircle2
} from 'lucide-react';

export const MeetingWidget = () => {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [meetings, setMeetings] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isDeptLead = user?.role === 'Dept HOD' || user?.role === 'Dept Coordinator';
  const isMentor = user?.role === 'Mentor' || (isDeptLead && Boolean(user?.profile?.mentor_id));
  const isStudent = user?.role === 'Student';
  const isAdmin = user?.role === 'Admin' || isDeptLead;

  const [mentees, setMentees] = useState([]);
  const [selectedMenteeIds, setSelectedMenteeIds] = useState([]);

  const [formData, setFormData] = useState({
    title: '',
    meetingType: 'Online', // 'Online' or 'Offline'
    meetingDate: new Date().toISOString().split('T')[0],
    meetingTime: '10:30 AM',
    duration: '30 mins',
    venueOrLink: '',
    agenda: ''
  });

  useEffect(() => {
    if (!isModalOpen || !isMentor) return;
    getStudents({ limit: 500, scope: 'mentor' })
      .then((res) => {
        const list = res.data || [];
        setMentees(list);
        setSelectedMenteeIds(list.map((s) => s.id));
      })
      .catch(() => {});
  }, [isModalOpen, isMentor]);

  const toggleMentee = (id) => {
    setSelectedMenteeIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleSelectAllMentees = () => {
    if (selectedMenteeIds.length === mentees.length) {
      setSelectedMenteeIds([]);
    } else {
      setSelectedMenteeIds(mentees.map((m) => m.id));
    }
  };

  const fetchMeetings = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await getMeetings(isDeptLead ? { scope: 'mentor' } : {});
      setMeetings(res.data || []);
    } catch (err) {
      console.warn('Failed to load meetings:', err);
    } finally {
      setIsLoading(false);
    }
  }, [isDeptLead]);

  useEffect(() => {
    fetchMeetings();
  }, [fetchMeetings]);

  const handleCreateMeeting = async (e) => {
    e.preventDefault();
    if (!formData.title || !formData.meetingDate || !formData.meetingTime || !formData.venueOrLink) {
      showToast('Please fill in Title, Date, Time, and Venue/Link', 'error');
      return;
    }
    if (selectedMenteeIds.length === 0) {
      showToast('Please select at least one of your assigned mentees to schedule this meeting.', 'error');
      return;
    }

    setIsSubmitting(true);
    try {
      await createMeeting({ ...formData, studentIds: selectedMenteeIds });
      showToast(
        `Mentee meeting scheduled (${formData.meetingType} mode)! Selected mentees notified.`,
        'success'
      );
      setIsModalOpen(false);
      setFormData({
        title: '',
        meetingType: 'Online',
        meetingDate: new Date().toISOString().split('T')[0],
        meetingTime: '10:30 AM',
        duration: '30 mins',
        venueOrLink: '',
        agenda: ''
      });
      fetchMeetings();
    } catch (err) {
      showToast(err.message || 'Failed to schedule meeting', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteMeeting = async (id) => {
    try {
      await deleteMeeting(id);
      showToast('Meeting cancelled successfully', 'success');
      fetchMeetings();
    } catch (err) {
      showToast(err.message || 'Failed to cancel meeting', 'error');
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-5">
      {/* Widget Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-[#000064] text-white flex items-center justify-center shadow-xs">
            <Bell className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <span>{isStudent ? 'Mentee Meeting Schedule' : 'Mentor-Mentee Meetings'}</span>
              <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                {meetings.length} Upcoming
              </span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {isStudent
                ? 'Scheduled online meeting links and offline room sessions assigned to you by your faculty mentor.'
                : isMentor
                  ? 'Schedule online meeting or in-person meetings for your assigned student mentees.'
                  : 'View all scheduled online meeting and in-person meetings across faculty mentors.'}
            </p>
          </div>
        </div>

        {isMentor && (
          <Button
            icon={PlusCircle}
            variant="primary"
            size="sm"
            onClick={() => setIsModalOpen(true)}
            className="shadow-sm"
          >
            Schedule Mentee Meeting
          </Button>
        )}
      </div>

      {/* Content Area */}
      {isLoading ? (
        <div className="py-8 text-center text-slate-400 text-xs">
          <div className="w-5 h-5 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
          <span>Loading scheduled meetings...</span>
        </div>
      ) : meetings.length === 0 ? (
        <div className="py-8 text-center bg-slate-50 rounded-xl border border-dashed border-slate-200 p-6">
          <Calendar className="w-8 h-8 text-slate-300 mx-auto mb-2" />
          <p className="text-xs font-bold text-slate-700">No Upcoming Meetings Scheduled</p>
          <p className="text-[11px] text-slate-400 max-w-sm mx-auto mt-1">
            {isStudent
              ? 'Your faculty mentor has not assigned any upcoming meetings for you yet. Notifications will appear here when posted.'
                : isMentor
                  ? 'Click "Schedule Mentee Meeting" above to create an online meeting session or offline room meeting for your mentees.'
                  : 'No faculty mentor meetings have been scheduled yet.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {meetings.map((m) => {
            const isOnline = m.meeting_type === 'Online';

            return (
              <div
                key={m.id}
                className={`rounded-xl p-4 border transition-all shadow-xs relative flex flex-col justify-between ${
                  isOnline
                    ? 'bg-gradient-to-br from-blue-50/50 to-indigo-50/30 border-blue-200/80 hover:border-blue-300'
                    : 'bg-gradient-to-br from-amber-50/50 to-orange-50/30 border-amber-200/80 hover:border-amber-300'
                }`}
              >
                <div className="space-y-3">
                  {/* Top Bar: Mode Badge & Cancel button */}
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border ${
                        isOnline
                          ? 'bg-blue-100 text-blue-800 border-blue-300'
                          : 'bg-amber-100 text-amber-900 border-amber-300'
                      }`}
                    >
                      {isOnline ? <Video className="w-3.5 h-3.5" /> : <MapPin className="w-3.5 h-3.5" />}
                      <span>{isOnline ? 'Online Meeting' : 'Offline In-Person'}</span>
                    </span>

                    {(isMentor || isAdmin) && (
                      <button
                        onClick={() => handleDeleteMeeting(m.id)}
                        className="text-slate-400 hover:text-rose-600 transition-colors p-1 rounded-md hover:bg-white/80 cursor-pointer"
                        title="Cancel Meeting"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  {/* Meeting Title */}
                  <h4 className="text-sm font-extrabold text-slate-900 leading-snug">{m.title}</h4>

                  {/* Mentor details (shown for Students and Admin / HOD / Coordinator) */}
                  {(isStudent || isAdmin) && m.mentor_name && (
                    <div className="flex items-center gap-2 text-xs text-slate-600 font-medium bg-white/70 p-2 rounded-lg border border-slate-200/60">
                      <Avatar name={m.mentor_name || 'Faculty Mentor'} src={m.mentor_photo} size="xs" />
                      <div>
                        <span className="text-[10px] uppercase tracking-wider font-bold text-indigo-600 block">
                          {isAdmin ? 'Posted By Mentor' : 'Faculty Mentor'}
                        </span>
                        <span className="font-bold text-slate-900 block leading-tight">{m.mentor_name}</span>
                        <span className="text-[10px] text-slate-500 block">{m.mentor_designation || 'Faculty Mentor'}</span>
                      </div>
                    </div>
                  )}

                  {/* Date, Time & Duration */}
                  <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-slate-700">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-indigo-600" />
                      {m.meeting_date}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-indigo-600" />
                      {m.meeting_time}
                    </span>
                    {m.duration && (
                      <span className="px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-200 text-[11px] font-bold">
                        Duration: {m.duration}
                      </span>
                    )}
                  </div>

                  {/* Purpose / Agenda */}
                  {m.agenda && (
                    <p className="text-xs text-slate-600 bg-white/60 p-2.5 rounded-lg border border-slate-200/60 line-clamp-2">
                      <span className="font-bold text-slate-800">Purpose: </span>
                      {m.agenda}
                    </p>
                  )}

                  {!isStudent && m.participant_count > 0 && (
                    <div className="text-[11px] text-slate-600 bg-white/70 px-2.5 py-1.5 rounded-lg border border-slate-200/60">
                      <span className="font-bold text-slate-800 inline-flex items-center gap-1">
                        <Users className="w-3 h-3 text-indigo-600" />
                        Participants ({m.participant_count}):
                      </span>{' '}
                      <span className="truncate">{m.participant_names}</span>
                    </div>
                  )}
                </div>

                {/* Bottom Action: Join Link or Venue Display */}
                <div className="mt-4 pt-3 border-t border-slate-200/60 flex items-center justify-between">
                  {isOnline ? (
                    <a
                      href={m.venue_or_link.startsWith('http') ? m.venue_or_link : `https://${m.venue_or_link}`}
                      target="_blank"
                      rel="noreferrer"
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold shadow-xs transition-colors"
                    >
                      <Video className="w-4 h-4" />
                      <span>Join Online Meeting</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  ) : (
                    <div className="flex items-center gap-1.5 text-xs font-bold text-amber-900 bg-amber-100/80 px-3 py-1.5 rounded-lg w-full">
                      <MapPin className="w-4 h-4 text-amber-700 shrink-0" />
                      <span className="truncate">Venue: {m.venue_or_link}</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Schedule Meeting Modal (Mentor Mode) */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Schedule Mentee Meeting"
        maxWidth="max-w-lg"
      >
        <form onSubmit={handleCreateMeeting} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
              Meeting Title *
            </label>
            <Input
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="e.g. Semester 4 Academic Progress & Career Guidance Session"
              required
            />
          </div>

          {/* Mode Selector Toggle */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
              Meeting Mode *
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setFormData({ ...formData, meetingType: 'Online', venueOrLink: '' })}
                className={`p-3 rounded-xl border flex items-center justify-center gap-2 text-xs font-bold cursor-pointer transition-all ${
                  formData.meetingType === 'Online'
                    ? 'bg-blue-50 border-blue-600 text-blue-900 ring-2 ring-blue-600/20'
                    : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                }`}
              >
                <Video className="w-4 h-4 text-blue-600" />
                <span>🎥 Online Meeting</span>
              </button>

              <button
                type="button"
                onClick={() => setFormData({ ...formData, meetingType: 'Offline', venueOrLink: '' })}
                className={`p-3 rounded-xl border flex items-center justify-center gap-2 text-xs font-bold cursor-pointer transition-all ${
                  formData.meetingType === 'Offline'
                    ? 'bg-amber-50 border-amber-600 text-amber-900 ring-2 ring-amber-600/20'
                    : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                }`}
              >
                <MapPin className="w-4 h-4 text-amber-600" />
                <span>📍 Offline (In-Person Room)</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                Meeting Date *
              </label>
              <Input
                type="date"
                value={formData.meetingDate}
                onChange={(e) => setFormData({ ...formData, meetingDate: e.target.value })}
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                Meeting Time *
              </label>
              <Input
                type="text"
                value={formData.meetingTime}
                onChange={(e) => setFormData({ ...formData, meetingTime: e.target.value })}
                placeholder="e.g. 10:30 AM"
                required
              />
            </div>

            <div>
              <Select
                label="Duration *"
                value={formData.duration}
                onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                options={[
                  { value: '15 mins', label: '15 mins' },
                  { value: '30 mins', label: '30 mins' },
                  { value: '45 mins', label: '45 mins' },
                  { value: '1 hour', label: '1 hour' },
                  { value: '1.5 hours', label: '1.5 hours' },
                  { value: '2 hours', label: '2 hours' }
                ]}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
              {formData.meetingType === 'Online' ? 'Online Meeting Link / URL *' : 'Venue / Room Location *'}
            </label>
            <Input
              value={formData.venueOrLink}
              onChange={(e) => setFormData({ ...formData, venueOrLink: e.target.value })}
              placeholder={
                formData.meetingType === 'Online'
                  ? 'https://meeting-link.example.com/session'
                  : 'Department Lab 2 / HOD Conference Room'
              }
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
              Purpose of Meeting *
            </label>
            <Textarea
              value={formData.agenda}
              onChange={(e) => setFormData({ ...formData, agenda: e.target.value })}
              placeholder="State the purpose of the meeting, topics to cover, or documents to bring..."
              rows={2}
              required
            />
          </div>

          {/* Mentees Selection with Select All */}
          {isMentor && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-700 uppercase">
                  Mentees to Take Part ({selectedMenteeIds.length} / {mentees.length})
                </label>
                {mentees.length > 0 && (
                  <button
                    type="button"
                    onClick={toggleSelectAllMentees}
                    className="text-xs font-bold text-[#000064] hover:underline cursor-pointer"
                  >
                    {selectedMenteeIds.length === mentees.length ? 'Deselect All' : 'Select All Mentees'}
                  </button>
                )}
              </div>
              <div className="max-h-36 overflow-y-auto border border-slate-200 rounded-xl p-2 bg-slate-50 space-y-1">
                {mentees.length === 0 ? (
                  <p className="text-xs text-slate-400 p-2 text-center">No assigned mentees found.</p>
                ) : (
                  mentees.map((s) => (
                    <label
                      key={s.id}
                      className="flex items-center gap-2.5 p-1.5 rounded-lg hover:bg-white cursor-pointer text-xs"
                    >
                      <input
                        type="checkbox"
                        checked={selectedMenteeIds.includes(s.id)}
                        onChange={() => toggleMentee(s.id)}
                        className="rounded border-slate-300 text-[#000064] focus:ring-[#000064]"
                      />
                      <span className="font-mono font-bold text-slate-800">{s.register_number}</span>
                      <span className="text-slate-700">{s.first_name} {s.last_name || ''}</span>
                    </label>
                  ))
                )}
              </div>
            </div>
          )}

          <div className="pt-3 border-t border-slate-200 flex justify-end gap-3">
            <Button variant="outline" type="button" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" isLoading={isSubmitting}>
              Schedule Meeting & Notify Mentees
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
