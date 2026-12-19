import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  getAutoAssignContext,
  previewAutoAssign,
  executeAutoAssign
} from '../services/mentor.service';
import { usePermission } from '../../../hooks/usePermission';
import { useToast } from '../../../contexts/ToastContext';
import { Button } from '../../../components/common/Button';
import { Select } from '../../../components/common/Select';
import { Avatar } from '../../../components/common/Avatar';
import { Modal } from '../../../components/common/Modal';
import { StatusBadge } from '../../../components/common/StatusBadge';
import {
  ArrowLeft,
  ArrowUp,
  ArrowDown,
  Shuffle,
  ListOrdered,
  Sparkles,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  Users,
  Wand2,
  Save,
  Eye
} from 'lucide-react';

export const AutoAssignMenteesPage = () => {
  const navigate = useNavigate();
  const { can } = usePermission();
  const { showToast } = useToast();
  const isAdmin = can('SETTINGS_MANAGE');

  const [isLoading, setIsLoading] = useState(true);
  const [batches, setBatches] = useState([]);
  const [selectedBatch, setSelectedBatch] = useState('');
  const [studentAcademicYears, setStudentAcademicYears] = useState([]);
  const [defaultAcademicYear, setDefaultAcademicYear] = useState('');
  const [departments, setDepartments] = useState([]);
  const [selectedDeptId, setSelectedDeptId] = useState('');
  const [mode, setMode] = useState('random'); // 'random' | 'sequential'
  const [includeAssigned, setIncludeAssigned] = useState(false);

  const [courses, setCourses] = useState([]);
  const [orderedMentors, setOrderedMentors] = useState([]);
  // countsByMentor: { [mentorId]: { [courseKey]: number } }
  const [countsByMentor, setCountsByMentor] = useState({});

  const [isPreviewLoading, setIsPreviewLoading] = useState(false);
  const [previewData, setPreviewData] = useState(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [isExecuting, setIsExecuting] = useState(false);

  const fetchContext = useCallback(
    async (batchOverride = selectedBatch, deptOverride = selectedDeptId) => {
      setIsLoading(true);
      try {
        const params = {};
        if (batchOverride) params.batchYear = batchOverride;
        if (deptOverride) params.departmentId = deptOverride;

        const res = await getAutoAssignContext(params);
        const data = res.data || {};

        setBatches(data.batches || []);
        setDepartments(data.departments || []);
        setCourses(data.courses || []);
        setStudentAcademicYears(data.studentAcademicYears || []);
        setDefaultAcademicYear(data.defaultAcademicYear || '');

        const resolvedBatch = data.selectedBatch || '';
        setSelectedBatch(resolvedBatch);

        const incomingMentors = data.mentors || [];
        setOrderedMentors((prev) => {
          if (prev.length === 0) return incomingMentors;
          // Preserve admin's custom mentor order across batch refreshes when same mentors exist
          const incomingMap = new Map(incomingMentors.map((m) => [m.id, m]));
          const preserved = prev
            .filter((m) => incomingMap.has(m.id))
            .map((m) => incomingMap.get(m.id));
          const preservedIds = new Set(preserved.map((m) => m.id));
          const added = incomingMentors.filter((m) => !preservedIds.has(m.id));
          return [...preserved, ...added];
        });
      } catch (error) {
        showToast(error.message || 'Failed to load auto-assignment context', 'error');
      } finally {
        setIsLoading(false);
      }
    },
    [selectedBatch, selectedDeptId, showToast]
  );

  useEffect(() => {
    fetchContext('', '');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleBatchChange = (e) => {
    const nextBatch = e.target.value;
    setSelectedBatch(nextBatch);
    setCountsByMentor({});
    fetchContext(nextBatch, selectedDeptId);
  };

  const handleDepartmentChange = (e) => {
    const nextDept = e.target.value;
    setSelectedDeptId(nextDept);
    setCountsByMentor({});
    setOrderedMentors([]);
    fetchContext(selectedBatch, nextDept);
  };

  const moveMentor = (index, direction) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= orderedMentors.length) return;
    setOrderedMentors((prev) => {
      const next = [...prev];
      const [moved] = next.splice(index, 1);
      next.splice(targetIndex, 0, moved);
      return next;
    });
  };

  const handleCountChange = (mentorId, courseKey, rawValue) => {
    const parsed = rawValue === '' ? 0 : Math.max(0, parseInt(rawValue, 10) || 0);
    setCountsByMentor((prev) => ({
      ...prev,
      [mentorId]: {
        ...(prev[mentorId] || {}),
        [courseKey]: parsed
      }
    }));
  };

  const courseAvailability = useMemo(() => {
    return courses.map((course) => {
      const available = includeAssigned ? course.totalCount : course.unassignedCount;
      const requested = orderedMentors.reduce(
        (sum, mentor) => sum + (countsByMentor[mentor.id]?.[course.courseKey] || 0),
        0
      );
      return {
        ...course,
        available,
        requested,
        remaining: available - requested,
        isOver: requested > available
      };
    });
  }, [courses, orderedMentors, countsByMentor, includeAssigned]);

  const totalRequestedAcrossAll = useMemo(
    () => courseAvailability.reduce((sum, c) => sum + c.requested, 0),
    [courseAvailability]
  );

  const hasOverAllocation = useMemo(
    () => courseAvailability.some((c) => c.isOver),
    [courseAvailability]
  );

  const handleDistributeEvenly = () => {
    if (orderedMentors.length === 0 || courses.length === 0) return;

    const nextCounts = {};
    orderedMentors.forEach((m) => {
      nextCounts[m.id] = {};
    });

    for (const course of courseAvailability) {
      const available = course.available;
      const base = Math.floor(available / orderedMentors.length);
      let remainder = available % orderedMentors.length;

      orderedMentors.forEach((mentor) => {
        const extra = remainder > 0 ? 1 : 0;
        if (remainder > 0) remainder -= 1;
        nextCounts[mentor.id][course.courseKey] = base + extra;
      });
    }

    setCountsByMentor(nextCounts);
    showToast('Evenly distributed available students across the staff list.', 'info');
  };

  const handleClearCounts = () => {
    setCountsByMentor({});
  };

  const buildAllocationsPayload = () =>
    orderedMentors.map((mentor) => ({
      mentorId: mentor.id,
      counts: countsByMentor[mentor.id] || {}
    }));

  const handleGeneratePreview = async () => {
    if (!selectedBatch) {
      showToast('Please select a batch year first.', 'error');
      return;
    }
    if (totalRequestedAcrossAll <= 0) {
      showToast('Please enter at least 1 mentee count to assign.', 'error');
      return;
    }
    if (hasOverAllocation) {
      showToast('Requested counts exceed available students in one or more courses.', 'error');
      return;
    }

    setIsPreviewLoading(true);
    try {
      const res = await previewAutoAssign({
        batchYear: selectedBatch,
        departmentId: selectedDeptId || undefined,
        mode,
        includeAssigned,
        allocations: buildAllocationsPayload()
      });
      setPreviewData(res.data);
      setIsPreviewOpen(true);
    } catch (error) {
      showToast(error.message || 'Failed to generate assignment preview', 'error');
    } finally {
      setIsPreviewLoading(false);
    }
  };

  const handleConfirmExecute = async () => {
    if (!previewData) return;
    setIsExecuting(true);
    try {
      const res = await executeAutoAssign({
        batchYear: selectedBatch,
        departmentId: selectedDeptId || undefined,
        academicYear: defaultAcademicYear || undefined,
        mode,
        includeAssigned,
        previewedPlan: previewData.plan.map((p) => ({
          mentorId: p.mentorId,
          studentIds: p.studentIds
        }))
      });

      showToast(
        res.message || `Assigned ${res.data?.assignedCount || 0} mentees successfully!`,
        'success'
      );
      setIsPreviewOpen(false);
      setPreviewData(null);
      setCountsByMentor({});
      await fetchContext(selectedBatch, selectedDeptId);
    } catch (error) {
      showToast(error.message || 'Failed to save auto-assignments', 'error');
    } finally {
      setIsExecuting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-xl border border-slate-200 shadow-xs">
        <div>
          <button
            type="button"
            onClick={() => navigate('/mentors')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-brand-600 mb-2 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Faculty Mentors</span>
          </button>
          <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Wand2 className="w-5 h-5 text-brand-600" />
            <span>Automated Mentee Assignment</span>
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Select a student batch year, specify how many mentees each faculty mentor receives per course, and assign randomly or sequentially by staff order.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <Button
            variant="outline"
            size="sm"
            icon={RotateCcw}
            onClick={handleClearCounts}
            disabled={totalRequestedAcrossAll === 0}
          >
            Clear Counts
          </Button>
          <Button
            size="sm"
            icon={Eye}
            onClick={handleGeneratePreview}
            isLoading={isPreviewLoading}
            disabled={!selectedBatch || totalRequestedAcrossAll === 0 || hasOverAllocation}
          >
            Preview & Assign ({totalRequestedAcrossAll})
          </Button>
        </div>
      </div>

      {/* Step 1 & Step 2 Configuration */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Batch & Scope Settings */}
        <div className="lg:col-span-6 bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-4">
          <h2 className="text-sm font-bold text-slate-900">1. Select Batch & Scope</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Select
              label="Student Batch Year *"
              placeholder={batches.length === 0 ? 'No batches found' : 'Select batch year'}
              value={selectedBatch}
              onChange={handleBatchChange}
              options={batches.map((b) => ({ value: b, label: b }))}
            />

            {isAdmin && departments.length > 0 && (
              <Select
                label="Department Filter"
                placeholder="All Departments"
                value={selectedDeptId}
                onChange={handleDepartmentChange}
                options={departments.map((d) => ({
                  value: String(d.id),
                  label: `${d.code} — ${d.name}`
                }))}
              />
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
            <Select
              label="Eligible Student Pool"
              placeholder=""
              value={includeAssigned ? 'all' : 'unassigned'}
              onChange={(e) => setIncludeAssigned(e.target.value === 'all')}
              options={[
                { value: 'unassigned', label: 'Unassigned Students Only (Recommended)' },
                { value: 'all', label: 'Include Already Assigned Students (Re-assign)' }
              ]}
            />

            <div className="px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
                Student Academic Year
              </span>
              <span className="font-semibold text-slate-900">
                {studentAcademicYears.length > 0
                  ? studentAcademicYears.join(', ')
                  : defaultAcademicYear || 'From student records'}
              </span>
            </div>
          </div>
        </div>

        {/* Assignment Mode Selection */}
        <div className="lg:col-span-6 bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-3">
          <h2 className="text-sm font-bold text-slate-900">2. Choose Assignment Mode</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setMode('random')}
              className={`p-4 rounded-xl border text-left transition-all cursor-pointer ${
                mode === 'random'
                  ? 'border-brand-600 bg-brand-50/70 ring-2 ring-brand-500/20'
                  : 'border-slate-200 hover:border-slate-300 bg-white'
              }`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <span className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-900">
                  <Shuffle className={`w-4 h-4 ${mode === 'random' ? 'text-brand-600' : 'text-slate-400'}`} />
                  Random Assignment
                </span>
                {mode === 'random' && <StatusBadge status="Active" variant="info" size="sm" />}
              </div>
              <p className="text-[11px] text-slate-600 leading-relaxed">
                Randomly shuffles eligible students in each course and picks the requested count for each mentor.
              </p>
            </button>

            <button
              type="button"
              onClick={() => setMode('sequential')}
              className={`p-4 rounded-xl border text-left transition-all cursor-pointer ${
                mode === 'sequential'
                  ? 'border-brand-600 bg-brand-50/70 ring-2 ring-brand-500/20'
                  : 'border-slate-200 hover:border-slate-300 bg-white'
              }`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <span className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-900">
                  <ListOrdered className={`w-4 h-4 ${mode === 'sequential' ? 'text-brand-600' : 'text-slate-400'}`} />
                  Sequential Assignment
                </span>
                {mode === 'sequential' && <StatusBadge status="Active" variant="info" size="sm" />}
              </div>
              <p className="text-[11px] text-slate-600 leading-relaxed">
                Assigns students sequentially by Register Number strictly following the <strong>Staff Order (#1, #2, ...)</strong> below.
              </p>
            </button>
          </div>
        </div>
      </div>

      {/* Course Availability Strip */}
      {selectedBatch && (
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                Course / Class Availability — Batch {selectedBatch}
              </h2>
              <p className="text-[11px] text-slate-500">
                Track available vs. requested mentees per course before running assignment.
              </p>
            </div>
            {courses.length > 0 && orderedMentors.length > 0 && (
              <Button variant="outline" size="sm" icon={Sparkles} onClick={handleDistributeEvenly}>
                Distribute Evenly Across Staff
              </Button>
            )}
          </div>

          {courses.length === 0 ? (
            <div className="p-4 rounded-lg bg-slate-50 border border-dashed border-slate-300 text-xs text-slate-500 text-center">
              No students found for batch <strong>{selectedBatch}</strong>.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {courseAvailability.map((c) => (
                <div
                  key={c.courseKey}
                  className={`p-3.5 rounded-xl border ${
                    c.isOver
                      ? 'bg-rose-50/70 border-rose-300'
                      : 'bg-slate-50/80 border-slate-200'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-900">{c.courseKey}</span>
                    {c.isOver ? (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-rose-700 bg-rose-100 px-2 py-0.5 rounded-full">
                        <AlertTriangle className="w-3 h-3" /> Exceeds
                      </span>
                    ) : (
                      <span className="text-[10px] font-semibold text-slate-500">
                        Total: {c.totalCount}
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-500 truncate mt-0.5" title={c.courseName}>
                    {c.courseName}
                  </p>
                  <div className="flex items-center justify-between mt-2.5 pt-2 border-t border-slate-200/80 text-[11px]">
                    <span className="text-slate-600">
                      Avail: <strong className="text-slate-900">{c.available}</strong>
                    </span>
                    <span className="text-brand-700 font-semibold">
                      Req: <strong>{c.requested}</strong>
                    </span>
                    <span className={c.isOver ? 'text-rose-700 font-bold' : 'text-emerald-700 font-semibold'}>
                      Left: {c.remaining}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Mentor List & Per-Course Allocation Matrix */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              3. Faculty Mentor Order & Course Counts
            </h2>
            <p className="text-[11px] text-slate-500 mt-0.5">
              {mode === 'sequential'
                ? 'Sequential mode is active: use the Up/Down arrows to set the exact order of staff members.'
                : 'Enter the number of students from each course to assign to each mentor.'}
            </p>
          </div>

          <div className="text-xs font-semibold text-slate-600 bg-slate-100 px-3 py-1.5 rounded-lg">
            Staff Count: <strong className="text-slate-900">{orderedMentors.length}</strong> · Total Selected:{' '}
            <strong className="text-brand-700">{totalRequestedAcrossAll}</strong>
          </div>
        </div>

        {isLoading ? (
          <div className="p-10 text-center text-xs text-slate-500">
            Loading mentors and batch courses...
          </div>
        ) : orderedMentors.length === 0 ? (
          <div className="p-10 text-center text-xs text-slate-500">
            No active faculty mentors available for the selected filter.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-xs">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-4 py-3 text-left font-bold text-slate-600 uppercase tracking-wider w-24">
                    Order
                  </th>
                  <th className="px-4 py-3 text-left font-bold text-slate-600 uppercase tracking-wider min-w-[230px]">
                    Faculty Mentor
                  </th>
                  <th className="px-4 py-3 text-center font-bold text-slate-600 uppercase tracking-wider whitespace-nowrap">
                    Current
                  </th>
                  {courseAvailability.map((c) => (
                    <th
                      key={c.courseKey}
                      className="px-3 py-3 text-center font-bold text-slate-700 uppercase tracking-wider min-w-[120px]"
                    >
                      <div>{c.courseKey}</div>
                      <div className={`text-[10px] font-semibold mt-0.5 ${c.isOver ? 'text-rose-600' : 'text-slate-500'}`}>
                        {c.requested} / {c.available}
                      </div>
                    </th>
                  ))}
                  <th className="px-4 py-3 text-center font-bold text-slate-700 uppercase tracking-wider whitespace-nowrap">
                    Row Total
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {orderedMentors.map((mentor, index) => {
                  const mentorCounts = countsByMentor[mentor.id] || {};
                  const rowTotal = courseAvailability.reduce(
                    (sum, c) => sum + (mentorCounts[c.courseKey] || 0),
                    0
                  );

                  return (
                    <tr key={mentor.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1.5">
                          <span className="w-6 h-6 rounded-md bg-slate-900 text-white text-[11px] font-bold flex items-center justify-center">
                            {index + 1}
                          </span>
                          <div className="flex flex-col gap-0.5">
                            <button
                              type="button"
                              onClick={() => moveMentor(index, -1)}
                              disabled={index === 0}
                              title="Move Staff Up"
                              className="p-0.5 rounded border border-slate-200 text-slate-600 hover:bg-slate-100 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                            >
                              <ArrowUp className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => moveMentor(index, 1)}
                              disabled={index === orderedMentors.length - 1}
                              title="Move Staff Down"
                              className="p-0.5 rounded border border-slate-200 text-slate-600 hover:bg-slate-100 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                            >
                              <ArrowDown className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <Avatar
                            name={`${mentor.first_name} ${mentor.last_name || ''}`}
                            src={mentor.profile_image_url}
                            size="sm"
                          />
                          <div className="min-w-0">
                            <div className="font-bold text-slate-900 truncate">
                              {mentor.first_name} {mentor.last_name || ''}
                            </div>
                            <div className="text-[11px] text-slate-500 truncate">
                              {mentor.designation || 'Faculty'} · {mentor.department_code || mentor.department_name}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-3 text-center">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-purple-50 text-purple-700 font-semibold border border-purple-100">
                          <Users className="w-3 h-3" />
                          {mentor.assigned_mentee_count || 0}
                        </span>
                      </td>

                      {courseAvailability.map((c) => {
                        const val = mentorCounts[c.courseKey] ?? 0;
                        return (
                          <td key={c.courseKey} className="px-3 py-3 text-center">
                            <input
                              type="number"
                              min="0"
                              max={c.available}
                              value={val === 0 ? '' : val}
                              placeholder="0"
                              onChange={(e) =>
                                handleCountChange(mentor.id, c.courseKey, e.target.value)
                              }
                              className={`w-20 mx-auto text-center rounded-lg border px-2 py-1.5 text-xs font-bold focus:outline-none focus:ring-2 ${
                                c.isOver && val > 0
                                  ? 'border-rose-400 bg-rose-50 text-rose-800 focus:ring-rose-500'
                                  : val > 0
                                    ? 'border-brand-400 bg-brand-50/40 text-brand-900 focus:ring-brand-500'
                                    : 'border-slate-300 bg-white text-slate-700 focus:ring-brand-500'
                              }`}
                            />
                          </td>
                        );
                      })}

                      <td className="px-4 py-3 text-center">
                        <span
                          className={`inline-flex items-center justify-center min-w-[2.25rem] px-2.5 py-1 rounded-full text-xs font-bold ${
                            rowTotal > 0
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-slate-100 text-slate-500'
                          }`}
                        >
                          {rowTotal}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Footer Action Bar */}
        <div className="bg-slate-900 text-white px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="text-xs">
            <span className="font-bold block">
              Mode: {mode === 'sequential' ? 'Sequential (by Staff Order & Register No.)' : 'Random'}
            </span>
            <span className="text-slate-300">
              {totalRequestedAcrossAll} student(s) ready to assign for Batch {selectedBatch || '—'}
              {studentAcademicYears.length > 0
                ? ` · Academic Year: ${studentAcademicYears.join(', ')}`
                : defaultAcademicYear
                  ? ` · Academic Year: ${defaultAcademicYear}`
                  : ''}
            </span>
          </div>

          <Button
            icon={Eye}
            onClick={handleGeneratePreview}
            isLoading={isPreviewLoading}
            disabled={!selectedBatch || totalRequestedAcrossAll === 0 || hasOverAllocation}
          >
            Preview & Assign Mentees
          </Button>
        </div>
      </div>

      {/* Preview & Confirm Modal */}
      <Modal
        isOpen={isPreviewOpen}
        onClose={() => !isExecuting && setIsPreviewOpen(false)}
        title={`Assignment Preview — ${previewData?.mode === 'sequential' ? 'Sequential Order' : 'Random Selection'}`}
        size="xl"
      >
        {previewData && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-50 p-3.5 rounded-xl border border-slate-200 text-xs">
              <div className="space-y-0.5">
                <p className="font-bold text-slate-900">
                  Batch {previewData.batchYear} · {previewData.totalAssigned} Total Mentees across{' '}
                  {previewData.plan.length} Mentor(s)
                </p>
                <p className="text-slate-500">
                  Academic Year: <strong>Based on each student&apos;s record ({studentAcademicYears.join(', ') || defaultAcademicYear || previewData.batchYear})</strong> ·{' '}
                  {previewData.mode === 'sequential'
                    ? 'Assigned sequentially by Register Number in your specified staff order.'
                    : 'Randomly selected per course.'}
                </p>
              </div>

              {previewData.mode === 'random' && (
                <Button
                  variant="outline"
                  size="sm"
                  icon={Shuffle}
                  onClick={handleGeneratePreview}
                  isLoading={isPreviewLoading}
                  disabled={isExecuting}
                >
                  Re-Shuffle Random
                </Button>
              )}
            </div>

            <div className="max-h-[420px] overflow-y-auto space-y-3 pr-1">
              {previewData.plan.map((entry, idx) => (
                <div
                  key={entry.mentorId}
                  className="p-4 rounded-xl border border-slate-200 bg-white space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2">
                    <div className="flex items-center gap-2">
                      <span className="w-6 h-6 rounded-md bg-brand-600 text-white text-xs font-bold flex items-center justify-center">
                        #{idx + 1}
                      </span>
                      <div>
                        <h4 className="text-sm font-bold text-slate-900">{entry.mentorName}</h4>
                        <span className="text-[11px] text-slate-500">
                          {entry.designation || 'Faculty'} · {entry.departmentName}
                        </span>
                      </div>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold">
                      {entry.students.length} Mentees
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                    {entry.students.map((st) => (
                      <div
                        key={st.id}
                        className="px-3 py-2 rounded-lg bg-slate-50 border border-slate-200/80 flex items-center justify-between gap-2 text-xs"
                      >
                        <div className="min-w-0">
                          <div className="font-semibold text-slate-900 truncate">
                            {st.first_name} {st.last_name || ''}
                          </div>
                          <div className="font-mono text-[10px] text-slate-500">
                            {st.register_number}
                          </div>
                        </div>
                        <span className="px-1.5 py-0.5 rounded bg-brand-50 text-brand-700 font-bold text-[10px] shrink-0">
                          {st.course_key}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
              <Button
                variant="outline"
                onClick={() => setIsPreviewOpen(false)}
                disabled={isExecuting}
              >
                Back to Edit Counts
              </Button>
              <Button
                icon={Save}
                onClick={handleConfirmExecute}
                isLoading={isExecuting}
              >
                Confirm & Save ({previewData.totalAssigned} Mentees)
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
