import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getMentorById, assignMentees } from '../services/mentor.service';
import { getStudents } from '../../students/services/student.service';
import { useToast } from '../../../contexts/ToastContext';
import { Button } from '../../../components/common/Button';
import { Input } from '../../../components/common/Input';
import { Select } from '../../../components/common/Select';
import { Avatar } from '../../../components/common/Avatar';
import { COURSES, SEMESTERS } from '../../../constants';
import {
  ArrowLeft,
  Users,
  CheckCircle2,
  UserX,
  Search,
  Save,
  CheckSquare,
  Square,
  Filter,
  ShieldCheck,
  UserCheck
} from 'lucide-react';

export const AllocateMenteesPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [mentor, setMentor] = useState(null);
  const [allStudents, setAllStudents] = useState([]);
  const [selectedStudentIds, setSelectedStudentIds] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isAssigning, setIsAssigning] = useState(false);

  // Filter States
  const [search, setSearch] = useState('');
  const [courseFilter, setCourseFilter] = useState('');
  const [semesterFilter, setSemesterFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('unassigned'); // 'all' | 'unassigned' | 'assigned'

  const fetchInitialData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [mentorRes, studentRes] = await Promise.all([
        getMentorById(id),
        getStudents({ limit: 1000 })
      ]);

      setMentor(mentorRes.data);
      const studentsData = studentRes.data || [];
      setAllStudents(studentsData);

      // Pre-select students currently assigned to this mentor
      const currentlyAssigned = studentsData
        .filter((s) => s.assigned_mentor_id === parseInt(id))
        .map((s) => s.id);
      setSelectedStudentIds(currentlyAssigned);
    } catch (error) {
      showToast(error.message || 'Failed to load allocation data', 'error');
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchInitialData();
  }, [fetchInitialData]);

  // Filter Logic
  const filteredStudents = useMemo(() => {
    return allStudents.filter((st) => {
      // Search term
      const term = search.toLowerCase().trim();
      if (term) {
        const matchesName = `${st.first_name} ${st.last_name || ''}`.toLowerCase().includes(term);
        const matchesReg  = String(st.register_number || '').toLowerCase().includes(term);
        if (!matchesName && !matchesReg) return false;
      }

      // Course filter
      if (courseFilter && st.course !== courseFilter) return false;

      // Semester filter
      if (semesterFilter && String(st.current_semester) !== String(semesterFilter)) return false;

      // Status filter
      if (statusFilter === 'unassigned' && st.assigned_mentor_id && st.assigned_mentor_id !== parseInt(id)) {
        return false;
      }
      if (statusFilter === 'assigned' && !st.assigned_mentor_id) return false;

      return true;
    });
  }, [allStudents, search, courseFilter, semesterFilter, statusFilter, id]);

  const toggleStudentSelection = (studentId) => {
    setSelectedStudentIds((prev) =>
      prev.includes(studentId)
        ? prev.filter((i) => i !== studentId)
        : [...prev, studentId]
    );
  };

  const handleSelectAllFiltered = () => {
    const filteredIds = filteredStudents.map((s) => s.id);
    const allSelected = filteredIds.every((id) => selectedStudentIds.includes(id));
    if (allSelected) {
      setSelectedStudentIds((prev) => prev.filter((id) => !filteredIds.includes(id)));
    } else {
      setSelectedStudentIds((prev) => Array.from(new Set([...prev, ...filteredIds])));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (selectedStudentIds.length === 0) {
      showToast('Please select at least one student mentee to allocate', 'error');
      return;
    }

    setIsAssigning(true);
    try {
      await assignMentees({
        mentorId: parseInt(id),
        studentIds: selectedStudentIds,
        academicYear: '2025-2026'
      });

      showToast(`Successfully allocated ${selectedStudentIds.length} mentees to ${mentor.first_name}!`, 'success');
      navigate('/mentors');
    } catch (error) {
      showToast(error.message || 'Failed to save mentee allocation', 'error');
    } finally {
      setIsAssigning(false);
    }
  };

  if (isLoading) {
    return (
      <div className="p-12 text-center text-slate-500">
        <div className="w-8 h-8 border-3 border-brand-600 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
        <p className="text-xs font-bold uppercase tracking-wider text-slate-600">Loading Mentee Allocation Workspace...</p>
      </div>
    );
  }

  if (!mentor) {
    return (
      <div className="p-8 text-center text-slate-500 bg-white rounded-xl border border-slate-200">
        <p>Faculty Mentor record not found.</p>
        <Button variant="outline" className="mt-4" onClick={() => navigate('/mentors')}>
          Back to Directory
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Top Header & Breadcrumb */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <button
          onClick={() => navigate('/mentors')}
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 hover:text-brand-600 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Faculty Mentors Directory</span>
        </button>

        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm" onClick={() => navigate('/mentors')} disabled={isAssigning}>
            Cancel
          </Button>
          <Button icon={Save} size="sm" onClick={handleSubmit} isLoading={isAssigning} className="shadow-sm">
            Save Mentee Allocation ({selectedStudentIds.length})
          </Button>
        </div>
      </div>

      {/* Faculty Profile Hero Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-dept-primary to-slate-900 text-white rounded-2xl p-6 sm:p-8 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <Avatar name={`${mentor.first_name} ${mentor.last_name || ''}`} size="lg" className="w-16 h-16 text-xl ring-4 ring-white/10 shrink-0" />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="text-2xl font-bold text-white tracking-tight">{mentor.first_name} {mentor.last_name}</h1>
                <span className="px-3 py-0.5 rounded-full bg-white/10 text-brand-300 text-xs font-semibold border border-white/10">
                  {mentor.designation || 'Faculty Member'}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-3 text-xs text-slate-300 mt-2 font-medium">
                <span>Department of Computer Science</span>
                <span>·</span>
                <span>Email: <strong className="text-white">{mentor.email}</strong></span>
                {mentor.phone && (
                  <>
                    <span>·</span>
                    <span>Phone: {mentor.phone}</span>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="bg-white/10 backdrop-blur-md px-5 py-3.5 rounded-xl border border-white/15 text-right shrink-0">
            <span className="text-[10px] text-slate-300 uppercase block font-bold tracking-wider">Total Mentees Selected</span>
            <span className="text-2xl font-black text-emerald-400 mt-0.5 block">{selectedStudentIds.length} Students</span>
          </div>
        </div>
      </div>

      {/* Main Allocation Workspace Panel */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-6">
        {/* Quick Search & Filter Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 bg-slate-50/80 p-4 rounded-xl border border-slate-200">
          <div className="sm:col-span-1">
            <Input
              placeholder="Search by name or Reg No..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="bg-white text-xs"
            />
          </div>

          <Select
            placeholder="All Courses"
            value={courseFilter}
            onChange={(e) => setCourseFilter(e.target.value)}
            options={COURSES}
            className="bg-white text-xs"
          />

          <Select
            placeholder="All Semesters"
            value={semesterFilter}
            onChange={(e) => setSemesterFilter(e.target.value)}
            options={SEMESTERS}
            className="bg-white text-xs"
          />

          <Select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            options={[
              { value: 'unassigned', label: 'Unassigned Students Only' },
              { value: 'all', label: 'All Department Students' },
              { value: 'assigned', label: 'Already Assigned Students' }
            ]}
            className="bg-white text-xs font-semibold text-brand-700"
          />
        </div>

        {/* Bulk Action Controls & Status Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleSelectAllFiltered}
              className="px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition-colors cursor-pointer shadow-xs inline-flex items-center gap-2"
            >
              <CheckSquare className="w-4 h-4 text-emerald-400" />
              <span>
                {filteredStudents.length > 0 && filteredStudents.every((s) => selectedStudentIds.includes(s.id))
                  ? 'Deselect All Filtered'
                  : `Select All Filtered (${filteredStudents.length})`}
              </span>
            </button>

            {selectedStudentIds.length > 0 && (
              <button
                type="button"
                onClick={() => setSelectedStudentIds([])}
                className="px-3.5 py-2 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 font-semibold text-xs transition-colors cursor-pointer border border-rose-200"
              >
                Clear Selection ({selectedStudentIds.length})
              </button>
            )}
          </div>

          <div className="text-xs text-slate-500 font-semibold">
            Showing <span className="text-slate-900 font-bold">{filteredStudents.length}</span> matching students out of <span className="text-slate-900 font-bold">{allStudents.length}</span> total mentees
          </div>
        </div>

        {/* Interactive Student Selection Cards Grid */}
        {filteredStudents.length === 0 ? (
          <div className="p-12 text-center text-slate-500 bg-slate-50 rounded-xl border border-dashed border-slate-300">
            <UserX className="w-10 h-10 text-slate-300 mx-auto mb-2" />
            <h3 className="text-sm font-bold text-slate-800">No student mentees match your current filter settings.</h3>
            <p className="text-xs text-slate-400 mt-1">Try switching to "All Department Students" or clear the search input.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 max-h-[550px] overflow-y-auto pr-1">
            {filteredStudents.map((st) => {
              const isSelected = selectedStudentIds.includes(st.id);
              const isAssignedToThisMentor = st.assigned_mentor_id === parseInt(id);

              return (
                <div
                  key={st.id}
                  onClick={() => toggleStudentSelection(st.id)}
                  className={`p-4 rounded-xl border transition-all cursor-pointer select-none flex flex-col justify-between ${
                    isSelected
                      ? 'bg-purple-50/80 border-purple-400 shadow-sm ring-2 ring-purple-600/20'
                      : 'bg-white border-slate-200 hover:border-brand-300 hover:shadow-xs'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-3 mb-2">
                      <div className="flex items-center gap-3">
                        <div className={`w-5 h-5 rounded flex items-center justify-center border transition-colors shrink-0 ${
                          isSelected ? 'bg-purple-600 border-purple-600 text-white' : 'border-slate-300 bg-white'
                        }`}>
                          {isSelected && <CheckSquare className="w-3.5 h-3.5" />}
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-slate-900 leading-tight">
                            {st.first_name} {st.last_name || ''}
                          </h4>
                          <span className="text-[11px] font-semibold text-slate-500 font-mono block mt-0.5">
                            Reg: {st.register_number}
                          </span>
                        </div>
                      </div>

                      <span className="px-2.5 py-0.5 rounded text-[10px] font-bold uppercase bg-brand-50 text-brand-700 border border-brand-100 shrink-0">
                        {st.course || 'MCA'}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500 font-medium mt-3 pt-2.5 border-t border-slate-100">
                      <span>Batch {st.batch_year}</span>
                      <span>·</span>
                      <span>Year {Math.ceil((st.current_semester || 1) / 2)} (Sem {st.current_semester})</span>
                    </div>
                  </div>

                  <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11px]">
                    <span className="text-slate-400 font-semibold">Mentor Status:</span>
                    {isAssignedToThisMentor ? (
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-purple-100 text-purple-800 border border-purple-200 inline-flex items-center gap-1">
                        <UserCheck className="w-3 h-3" />
                        Allocated to this Mentor
                      </span>
                    ) : st.mentor_name ? (
                      <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-slate-100 text-slate-600 border border-slate-200">
                        Curr: {st.mentor_name}
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 inline-flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" />
                        Unassigned
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Bottom Save Action Bar (Inside panel, no layout overlap!) */}
        <div className="bg-slate-900 text-white p-4 rounded-xl flex flex-col sm:flex-row items-center justify-between gap-4 shadow-lg mt-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-purple-600 text-white flex items-center justify-center font-bold text-base shadow-xs">
              {selectedStudentIds.length}
            </div>
            <div>
              <span className="text-xs font-bold text-white block">Student Mentees Selected for Allocation</span>
              <span className="text-[11px] text-slate-300 font-medium">Click Confirm to save allocation for {mentor.first_name}</span>
            </div>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
            <Button variant="outline" className="bg-white/10 text-white hover:bg-white/20 border-white/20" onClick={() => navigate('/mentors')} disabled={isAssigning}>
              Cancel
            </Button>
            <Button icon={Save} onClick={handleSubmit} isLoading={isAssigning} size="md" className="shadow-lg">
              Confirm & Save Allocation
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
