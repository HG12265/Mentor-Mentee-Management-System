import React, { useState, useEffect, useCallback } from 'react';
import { getMeetings } from '../../dashboard/services/meeting.service';
import { getMentors } from '../../mentors/services/mentor.service';
import { useAuth } from '../../../contexts/AuthContext';
import { useToast } from '../../../contexts/ToastContext';
import { Select } from '../../../components/common/Select';
import { Avatar } from '../../../components/common/Avatar';
import { StatusBadge } from '../../../components/common/StatusBadge';
import { Building2, Calendar, Clock, Video, MapPin, Users, ExternalLink } from 'lucide-react';

export const DeptMeetingsPage = () => {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [meetings, setMeetings] = useState([]);
  const [mentorOptions, setMentorOptions] = useState([]);
  const [mentorFilter, setMentorFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    getMentors({ limit: 500 })
      .then((res) => {
        const list = (res.data || []).map((m) => ({
          value: String(m.id),
          label: `${m.first_name} ${m.last_name || ''}`.trim()
        }));
        setMentorOptions(list);
      })
      .catch(() => {});
  }, []);

  const fetchDeptMeetings = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await getMeetings({
        scope: 'department',
        mentorId: mentorFilter || undefined,
        meetingType: typeFilter || undefined
      });
      setMeetings(res.data || []);
    } catch (error) {
      showToast(error.message || 'Failed to load department meetings', 'error');
    } finally {
      setIsLoading(false);
    }
  }, [mentorFilter, typeFilter, showToast]);

  useEffect(() => {
    fetchDeptMeetings();
  }, [fetchDeptMeetings]);

  const deptName = user?.profile?.department_name || 'Your Department';

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs">
        <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-700 bg-brand-50 px-2.5 py-0.5 rounded-full border border-brand-200 mb-2">
          <Building2 className="w-3.5 h-3.5" />
          <span>Department Management</span>
        </div>
        <h1 className="text-xl font-bold text-slate-900">All Department Meetings</h1>
        <p className="text-xs text-slate-500 mt-1 font-medium">
          Complete list of mentor-mentee meetings scheduled across {deptName}. Filter by mentor or meeting mode.
        </p>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Select
            placeholder="All Mentors"
            value={mentorFilter}
            onChange={(e) => setMentorFilter(e.target.value)}
            options={mentorOptions}
          />
          <Select
            placeholder="All Meeting Modes"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            options={[
              { value: 'Online', label: 'Online Meeting' },
              { value: 'Offline', label: 'Offline In-Person' }
            ]}
          />
        </div>
      </div>

      {/* Meetings List */}
      {isLoading ? (
        <div className="p-10 text-center bg-white rounded-xl border border-slate-200 text-xs text-slate-500">
          Loading department meetings...
        </div>
      ) : meetings.length === 0 ? (
        <div className="p-10 text-center bg-white rounded-xl border border-slate-200 text-sm text-slate-400">
          No department meetings found for the selected filters.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {meetings.map((m) => {
            const isOnline = m.meeting_type === 'Online';
            return (
              <div
                key={m.id}
                className="bg-white rounded-xl p-5 border border-slate-200 shadow-xs flex flex-col justify-between space-y-3"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border ${
                        isOnline
                          ? 'bg-blue-50 text-blue-800 border-blue-200'
                          : 'bg-amber-50 text-amber-900 border-amber-200'
                      }`}
                    >
                      {isOnline ? <Video className="w-3.5 h-3.5" /> : <MapPin className="w-3.5 h-3.5" />}
                      <span>{isOnline ? 'Online Meeting' : 'Offline In-Person'}</span>
                    </span>
                    <StatusBadge status={m.status || 'Scheduled'} variant="info" size="sm" />
                  </div>

                  <h3 className="text-sm font-bold text-slate-900">{m.title}</h3>

                  <div className="flex items-center gap-2.5 bg-slate-50 p-2.5 rounded-lg border border-slate-100 text-xs">
                    <Avatar name={m.mentor_name || 'Mentor'} src={m.mentor_photo} size="xs" />
                    <div>
                      <span className="text-[10px] font-bold uppercase text-indigo-600 block">Posted By Mentor</span>
                      <span className="font-bold text-slate-900">{m.mentor_name}</span>
                      {m.mentor_designation && (
                        <span className="text-[11px] text-slate-500 block">{m.mentor_designation}</span>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-slate-700">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-indigo-600" />
                      {m.meeting_date}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-indigo-600" />
                      {m.meeting_time}
                    </span>
                    {m.duration && (
                      <span className="px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-200 text-[11px]">
                        {m.duration}
                      </span>
                    )}
                  </div>

                  {m.agenda && (
                    <p className="text-xs text-slate-600 bg-slate-50 px-3 py-2 rounded-lg border border-slate-100">
                      <strong>Purpose:</strong> {m.agenda}
                    </p>
                  )}

                  {m.participant_count > 0 && (
                    <p className="text-[11px] text-slate-600 inline-flex items-start gap-1">
                      <Users className="w-3.5 h-3.5 text-indigo-600 shrink-0 mt-0.5" />
                      <span>
                        <strong>Participants ({m.participant_count}):</strong> {m.participant_names}
                      </span>
                    </p>
                  )}
                </div>

                <div className="pt-2 border-t border-slate-100 text-xs">
                  {isOnline ? (
                    <a
                      href={m.venue_or_link.startsWith('http') ? m.venue_or_link : `https://${m.venue_or_link}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 font-semibold text-blue-700 hover:underline"
                    >
                      <Video className="w-3.5 h-3.5" />
                      <span>Open Online Meeting Link</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 font-semibold text-amber-800">
                      <MapPin className="w-3.5 h-3.5" />
                      <span>Venue: {m.venue_or_link}</span>
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
