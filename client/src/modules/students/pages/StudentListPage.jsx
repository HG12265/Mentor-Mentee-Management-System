import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { getStudents, createStudent, updateLearnerStatus, deleteStudent } from '../services/student.service';
import { getMentors } from '../../mentors/services/mentor.service';
import { createStudentSchema, learnerStatusSchema } from '../validations/studentSchema';
import { usePermission } from '../../../hooks/usePermission';
import { useToast } from '../../../contexts/ToastContext';
import { Table } from '../../../components/common/Table';
import { Button } from '../../../components/common/Button';
import { Input } from '../../../components/common/Input';
import { Select } from '../../../components/common/Select';
import { Textarea } from '../../../components/common/Textarea';
import { Modal } from '../../../components/common/Modal';
import { SearchBox } from '../../../components/common/SearchBox';
import { StatusBadge } from '../../../components/common/StatusBadge';
import { Pagination } from '../../../components/common/Pagination';
import { ConfirmDialog } from '../../../components/common/ConfirmDialog';
import { BulkExcelUploadModal } from '../components/BulkExcelUploadModal';
import { GalleyUploadModal } from '../components/GalleyUploadModal';
import { Avatar } from '../../../components/common/Avatar';
import { SEMESTERS, LEARNER_CATEGORIES, isDeptLeadRole } from '../../../constants';
import { UserPlus, Eye, Edit3, Trash2, Shield, Filter, FileSpreadsheet } from 'lucide-react';

export const StudentListPage = () => {
  const navigate = useNavigate();
  const { can, role } = usePermission();
  const { showToast } = useToast();

  const [students, setStudents] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [semesterFilter, setSemesterFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [mentorFilter, setMentorFilter] = useState('');
  const [mentorOptions, setMentorOptions] = useState([]);
  const [assignedOnlyFilter, setAssignedOnlyFilter] = useState(role === 'Mentor' ? 'true' : 'false');
  const [isLoading, setIsLoading] = useState(true);

  // Modals state
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isBulkUploadOpen, setIsBulkUploadOpen] = useState(false);
  const [isGalleyUploadOpen, setIsGalleyUploadOpen] = useState(false);
  const [selectedStudentForLearner, setSelectedStudentForLearner] = useState(null);
  const [deleteTargetId, setDeleteTargetId] = useState(null);

  // Form for Student Creation
  const {
    register: regCreate,
    handleSubmit: handleCreateSubmit,
    reset: resetCreate,
    formState: { errors: errorsCreate, isSubmitting: isCreating }
  } = useForm({
    resolver: zodResolver(createStudentSchema),
    defaultValues: {
      email: '',
      password: 'student123',
      registerNumber: '',
      firstName: '',
      lastName: '',
      batchYear: '2022-2026',
      currentSemester: 5,
      section: 'A',
      phone: '',
      parentPhone: ''
    }
  });

  // Form for Learner Status Update
  const {
    register: regLearner,
    handleSubmit: handleLearnerSubmit,
    setValue: setLearnerValue,
    formState: { errors: errorsLearner, isSubmitting: isUpdatingLearner }
  } = useForm({
    resolver: zodResolver(learnerStatusSchema)
  });

  const fetchStudents = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await getStudents({
        search,
        semester: semesterFilter,
        category: categoryFilter,
        ...(role === 'Admin' && mentorFilter ? { mentorId: mentorFilter } : {}),
        assignedOnly: assignedOnlyFilter,
        ...(isDeptLeadRole(role) ? { scope: 'mentor' } : {}),
        page,
        limit: 10
      });
      setStudents(res.data || []);
      setTotal(res.meta?.total || 0);
    } catch (error) {
      showToast(error.message || 'Failed to load students', 'error');
    } finally {
      setIsLoading(false);
    }
  }, [search, semesterFilter, categoryFilter, mentorFilter, assignedOnlyFilter, page, role]);

  useEffect(() => {
    fetchStudents();
  }, [fetchStudents]);

  useEffect(() => {
    if (role !== 'Admin') return;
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

  const onCreateSubmit = async (data) => {
    try {
      await createStudent(data);
      showToast('Student registered successfully!', 'success');
      setIsCreateOpen(false);
      resetCreate();
      fetchStudents();
    } catch (error) {
      showToast(error.message || 'Failed to create student record', 'error');
    }
  };

  const onLearnerStatusSubmit = async (data) => {
    if (!selectedStudentForLearner) return;
    try {
      await updateLearnerStatus(selectedStudentForLearner.id, data);
      showToast('Learner status updated successfully!', 'success');
      setSelectedStudentForLearner(null);
      fetchStudents();
    } catch (error) {
      showToast(error.message || 'Failed to update learner status', 'error');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTargetId) return;
    try {
      await deleteStudent(deleteTargetId);
      showToast('Student record soft-deleted.', 'success');
      setDeleteTargetId(null);
      fetchStudents();
    } catch (error) {
      showToast(error.message || 'Failed to delete student', 'error');
    }
  };

  const openLearnerModal = (student) => {
    setSelectedStudentForLearner(student);
    setLearnerValue('learnerCategory', student.learner_category || 'Normal');
    setLearnerValue('learnerNotes', student.learner_notes || '');
  };

  const categoryBadgeVariant = {
    'Normal': 'default',
    'Slow Learner': 'danger',
    'Advanced Learner': 'success'
  };

  const tableHeaders = ['Student Name', 'Register Number', 'Batch / Sem', 'Learner Status', 'Assigned Mentor', 'Actions'];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-xl border border-slate-200 shadow-xs">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Student Directory</h1>
          <p className="text-xs text-slate-500 mt-1 font-medium">
            Manage enrolled department mentees and track slow/advanced learner categorizations.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {can('GALLEY_UPLOAD') && (
            <Button
              variant="outline"
              icon={FileSpreadsheet}
              onClick={() => setIsGalleyUploadOpen(true)}
              className="shadow-2xs border-brand-300 text-brand-700 hover:bg-brand-50"
            >
              Upload Result Galley
            </Button>
          )}
          {can('STUDENT_CREATE') && (
            <>
              <Button
                variant="outline"
                icon={FileSpreadsheet}
                onClick={() => setIsBulkUploadOpen(true)}
                className="shadow-2xs"
              >
                Bulk Excel Registration
              </Button>
              <Button icon={UserPlus} onClick={() => navigate('/students/new')}>
                Register Student
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-4">
        {(role === 'Mentor' || isDeptLeadRole(role)) && (
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <span className="text-xs font-semibold text-brand-700 bg-brand-50 px-3 py-1 rounded-full border border-brand-200">
              Showing Your Assigned Mentees Only {isDeptLeadRole(role) ? '(Use Department Management to view all dept students)' : ''}
            </span>
          </div>
        )}

        <div className={`grid grid-cols-1 ${role === 'Admin' ? 'sm:grid-cols-5' : 'sm:grid-cols-4'} gap-3`}>
          <div className="sm:col-span-2">
            <SearchBox
              value={search}
              onChange={(val) => { setSearch(val); setPage(1); }}
              placeholder="Search by name or register no..."
            />
          </div>
          {role === 'Admin' && (
            <Select
              placeholder="All Mentors"
              value={mentorFilter}
              onChange={(e) => { setMentorFilter(e.target.value); setPage(1); }}
              options={mentorOptions}
            />
          )}

          <Select
            placeholder="All Semesters"
            value={semesterFilter}
            onChange={(e) => { setSemesterFilter(e.target.value); setPage(1); }}
            options={SEMESTERS}
          />

          <Select
            placeholder="All Learner Categories"
            value={categoryFilter}
            onChange={(e) => { setCategoryFilter(e.target.value); setPage(1); }}
            options={[
              { value: 'Normal', label: 'Normal' },
              { value: 'Slow Learner', label: 'Slow Learner' },
              { value: 'Advanced Learner', label: 'Advanced Learner' }
            ]}
          />
        </div>
      </div>

      {/* Student Data Table */}
      <Table
        headers={tableHeaders}
        data={students}
        isLoading={isLoading}
        emptyMessage="No student records match your query filters."
        renderRow={(student) => (
          <tr key={student.id} className="hover:bg-slate-50 transition-colors">
            <td className="px-4 py-3.5">
              <div className="flex items-center gap-3">
                <Avatar name={`${student.first_name} ${student.last_name}`} src={student.profile_image_url} size="md" />
                <div>
                  <span className="font-semibold text-slate-800 text-sm block">{student.first_name} {student.last_name}</span>
                  <span className="text-xs text-slate-400 block">{student.email}</span>
                </div>
              </div>
            </td>
            <td className="px-4 py-3.5 text-xs font-mono text-slate-600 font-medium">
              {student.register_number}
            </td>
            <td className="px-4 py-3.5 text-xs text-slate-700">
              <span className="font-medium block">{student.batch_year}</span>
              <span className="text-brand-700 font-semibold">Semester {student.current_semester}</span>
            </td>
            <td className="px-4 py-3.5">
              <StatusBadge
                status={student.learner_category || 'Normal'}
                variant={categoryBadgeVariant[student.learner_category] || 'default'}
              />
              {student.learner_notes && (
                <p className="text-[11px] text-slate-500 italic mt-1 max-w-xs truncate" title={student.learner_notes}>
                  "{student.learner_notes}"
                </p>
              )}
            </td>
            <td className="px-4 py-3.5 text-xs font-medium text-slate-700">
              {student.mentor_name ? (
                <span className="text-slate-900 font-semibold">{student.mentor_name}</span>
              ) : (
                <span className="text-amber-600 italic bg-amber-50 px-2 py-0.5 rounded-md border border-amber-100">
                  Unassigned
                </span>
              )}
            </td>
            <td className="px-4 py-3.5">
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => navigate(`/students/${student.id}`)}
                  title="View Student Profile"
                  className="p-1.5 text-slate-500 hover:text-brand-600 hover:bg-brand-50 rounded-lg transition-colors"
                >
                  <Eye className="h-4 w-4" />
                </button>

                {can('STUDENT_LEARNER_STATUS_UPDATE') && (
                  <button
                    onClick={() => openLearnerModal(student)}
                    title="Update Learner Category"
                    className="p-1.5 text-slate-500 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition-colors"
                  >
                    <Edit3 className="h-4 w-4" />
                  </button>
                )}

                {can('STUDENT_DELETE') && (
                  <button
                    onClick={() => setDeleteTargetId(student.id)}
                    title="Delete Student Record"
                    className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            </td>
          </tr>
        )}
      />

      {/* Pagination */}
      <Pagination
        currentPage={page}
        totalPages={Math.ceil(total / 10) || 1}
        totalItems={total}
        onPageChange={(p) => setPage(p)}
      />

      {/* Create Student Modal */}
      <Modal isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} title="Register New Student Mentee" size="lg">
        <form onSubmit={handleCreateSubmit(onCreateSubmit)} className="space-y-4">
          <div>
            <Input label="Register Number *" error={errorsCreate.registerNumber?.message} {...regCreate('registerNumber')} placeholder="e.g. 710022104001" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="First Name *" error={errorsCreate.firstName?.message} {...regCreate('firstName')} placeholder="Anand" />
            <Input label="Last Name" error={errorsCreate.lastName?.message} {...regCreate('lastName')} placeholder="Sharma" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Email Address *" type="email" error={errorsCreate.email?.message} {...regCreate('email')} placeholder="student@department.edu" />
            <Input label="Default Password" type="password" error={errorsCreate.password?.message} {...regCreate('password')} placeholder="student123" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Batch Year *" error={errorsCreate.batchYear?.message} {...regCreate('batchYear')} placeholder="2022-2026" />
            <Select label="Semester *" options={SEMESTERS} error={errorsCreate.currentSemester?.message} {...regCreate('currentSemester')} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Student Phone" error={errorsCreate.phone?.message} {...regCreate('phone')} placeholder="9123456780" />
            <Input label="Parent Phone" error={errorsCreate.parentPhone?.message} {...regCreate('parentPhone')} placeholder="9876501234" />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
            <Button variant="outline" onClick={() => setIsCreateOpen(false)} disabled={isCreating}>
              Cancel
            </Button>
            <Button type="submit" isLoading={isCreating}>
              Register Student
            </Button>
          </div>
        </form>
      </Modal>

      {/* Update Learner Category Modal */}
      <Modal isOpen={!!selectedStudentForLearner} onClose={() => setSelectedStudentForLearner(null)} title="Update Learner Classification" size="md">
        <form onSubmit={handleLearnerSubmit(onLearnerStatusSubmit)} className="space-y-4">
          <p className="text-xs text-slate-600">
            Updating classification for <span className="font-bold text-slate-900">{selectedStudentForLearner?.first_name} ({selectedStudentForLearner?.register_number})</span>
          </p>

          <Select
            label="Learner Classification Category *"
            options={[
              { value: 'Normal', label: 'Normal Learner' },
              { value: 'Slow Learner', label: 'Slow Learner (Remedial Attention Needed)' },
              { value: 'Advanced Learner', label: 'Advanced Learner (Peer Tutor / Project Focus)' }
            ]}
            error={errorsLearner.learnerCategory?.message}
            {...regLearner('learnerCategory')}
          />

          <Textarea
            label="Mentoring Notes & Observations"
            placeholder="Add observations regarding academic performance, attendance, or remediation plan..."
            error={errorsLearner.learnerNotes?.message}
            {...regLearner('learnerNotes')}
          />

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
            <Button variant="outline" onClick={() => setSelectedStudentForLearner(null)} disabled={isUpdatingLearner}>
              Cancel
            </Button>
            <Button type="submit" isLoading={isUpdatingLearner}>
              Save Category
            </Button>
          </div>
        </form>
      </Modal>

      {/* Permanent Delete Confirm Dialog */}
      <ConfirmDialog
        isOpen={!!deleteTargetId}
        onClose={() => setDeleteTargetId(null)}
        onConfirm={handleConfirmDelete}
        title="Permanently Delete Student Record"
        message="Are you sure you want to permanently delete this student record and all associated academic/attendance data? This action cannot be undone."
        confirmText="Permanently Delete Record"
      />
      {/* Bulk Excel Upload Modal */}
      <BulkExcelUploadModal
        isOpen={isBulkUploadOpen}
        onClose={() => setIsBulkUploadOpen(false)}
        onSuccess={() => fetchStudents()}
      />

      {/* Result Galley Upload Modal (Mentors Only) */}
      <GalleyUploadModal
        isOpen={isGalleyUploadOpen}
        onClose={() => setIsGalleyUploadOpen(false)}
        onSuccess={() => fetchStudents()}
      />
    </div>
  );
};
