import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { getMentors, createMentor, updateMentor, deleteMentor, assignMentorRole } from '../services/mentor.service';
import { getDepartments } from '../../departments/services/department.service';
import { uploadAvatar } from '../../students/services/student.service';
import { usePermission } from '../../../hooks/usePermission';
import { useToast } from '../../../contexts/ToastContext';
import { Table } from '../../../components/common/Table';
import { Button } from '../../../components/common/Button';
import { Input } from '../../../components/common/Input';
import { Modal } from '../../../components/common/Modal';
import { SearchBox } from '../../../components/common/SearchBox';
import { Avatar } from '../../../components/common/Avatar';
import { Pagination } from '../../../components/common/Pagination';
import { ConfirmDialog } from '../../../components/common/ConfirmDialog';
import { Select } from '../../../components/common/Select';
import { StatusBadge } from '../../../components/common/StatusBadge';
import { UserCheck, UserPlus, Users, Link as LinkIcon, Camera, Edit3, Trash2, Wand2, ShieldCheck } from 'lucide-react';

export const MentorListPage = () => {
  const navigate = useNavigate();
  const { can } = usePermission();
  const { showToast } = useToast();

  const [mentors, setMentors] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  // Add Mentor Modal state
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [newMentor, setNewMentor] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: 'mentor123',
    designation: 'Assistant Professor',
    phone: '',
    profileImageUrl: '',
    departmentId: 1,
    deptRole: 'Mentor'
  });
  const [isCreating, setIsCreating] = useState(false);

  // Assign Dept Coordinator / Role modal (Admin only)
  const [isRoleModalOpen, setIsRoleModalOpen] = useState(false);
  const [allMentorsForRole, setAllMentorsForRole] = useState([]);
  const [roleAssignDeptId, setRoleAssignDeptId] = useState('');
  const [roleAssignMentorId, setRoleAssignMentorId] = useState('');
  const [roleAssignValue, setRoleAssignValue] = useState('Dept Coordinator');
  const [isAssigningRole, setIsAssigningRole] = useState(false);

  // Edit Mentor Modal state
  const [editingMentor, setEditingMentor] = useState(null);
  const [isUpdating, setIsUpdating] = useState(false);

  // Delete Mentor state
  const [deletingMentor, setDeletingMentor] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDeleteMentor = async () => {
    if (!deletingMentor) return;
    setIsDeleting(true);
    try {
      await deleteMentor(deletingMentor.id);
      showToast(`Faculty Mentor ${deletingMentor.first_name} ${deletingMentor.last_name || ''} deleted successfully`, 'success');
      setDeletingMentor(null);
      fetchMentors();
    } catch (error) {
      showToast(error.message || 'Failed to delete faculty mentor', 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  const fetchMentors = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await getMentors({ search, page, limit: 10 });
      setMentors(res.data || []);
      setTotal(res.meta?.total || 0);
    } catch (error) {
      showToast(error.message || 'Failed to load faculty mentors', 'error');
    } finally {
      setIsLoading(false);
    }
  }, [search, page]);

  useEffect(() => {
    fetchMentors();
  }, [fetchMentors]);

  useEffect(() => {
    getDepartments()
      .then((res) => setDepartments(res.data || []))
      .catch(() => {});
  }, []);

  const handlePhotoUploadForNew = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const res = await uploadAvatar(file);
      if (res.data?.url) {
        setNewMentor((prev) => ({ ...prev, profileImageUrl: res.data.url }));
        showToast('Faculty mentor photo uploaded successfully!', 'success');
      }
    } catch (err) {
      showToast(err.message || 'Failed to upload mentor photo', 'error');
    }
  };

  const handlePhotoUploadForEdit = async (e) => {
    const file = e.target.files[0];
    if (!file || !editingMentor) return;
    try {
      const res = await uploadAvatar(file);
      if (res.data?.url) {
        const newPhotoUrl = res.data.url;
        setEditingMentor((prev) => ({ ...prev, profile_image_url: newPhotoUrl }));
        await updateMentor(editingMentor.id, {
          firstName: editingMentor.first_name,
          lastName: editingMentor.last_name,
          designation: editingMentor.designation,
          phone: editingMentor.phone,
          profileImageUrl: newPhotoUrl
        });
        showToast('Faculty mentor photo updated successfully!', 'success');
        fetchMentors();
      }
    } catch (err) {
      showToast(err.message || 'Failed to upload mentor photo', 'error');
    }
  };

  const openAssignRoleModal = async () => {
    setIsRoleModalOpen(true);
    try {
      const res = await getMentors({ limit: 500 });
      const list = res.data || [];
      setAllMentorsForRole(list);
      const firstDeptId = departments[0]?.id ? String(departments[0].id) : '';
      setRoleAssignDeptId(firstDeptId);
      const firstInDept = list.find((m) => !firstDeptId || String(m.department_id) === firstDeptId);
      setRoleAssignMentorId(firstInDept ? String(firstInDept.id) : '');
      setRoleAssignValue('Dept Coordinator');
    } catch {
      showToast('Failed to load mentors list', 'error');
    }
  };

  const handleAssignRoleSubmit = async (e) => {
    e.preventDefault();
    if (!roleAssignMentorId) {
      showToast('Please select a faculty mentor', 'error');
      return;
    }
    setIsAssigningRole(true);
    try {
      await assignMentorRole(roleAssignMentorId, roleAssignValue);
      showToast(`Mentor successfully assigned as ${roleAssignValue}!`, 'success');
      setIsRoleModalOpen(false);
      fetchMentors();
    } catch (error) {
      showToast(error.message || 'Failed to update faculty role', 'error');
    } finally {
      setIsAssigningRole(false);
    }
  };

  const handleCreateMentor = async (e) => {
    e.preventDefault();
    if (!newMentor.firstName || !newMentor.email) {
      showToast('First Name and Email Address are required', 'error');
      return;
    }
    setIsCreating(true);
    try {
      await createMentor(newMentor);
      showToast('Faculty mentor registered successfully!', 'success');
      setIsCreateOpen(false);
      setNewMentor({
        firstName: '',
        lastName: '',
        email: '',
        password: 'mentor123',
        designation: 'Assistant Professor',
        phone: '',
        profileImageUrl: '',
        departmentId: departments[0]?.id || 1,
        deptRole: 'Mentor'
      });
      fetchMentors();
    } catch (error) {
      showToast(error.message || 'Failed to create mentor', 'error');
    } finally {
      setIsCreating(false);
    }
  };

  const handleUpdateMentorSubmit = async (e) => {
    e.preventDefault();
    if (!editingMentor) return;
    setIsUpdating(true);
    try {
      const resolvedDeptRole =
        editingMentor.dept_role ||
        (editingMentor.is_hod ? 'Dept HOD' : editingMentor.is_coordinator ? 'Dept Coordinator' : 'Mentor');
      await updateMentor(editingMentor.id, {
        firstName: editingMentor.first_name,
        lastName: editingMentor.last_name,
        designation: editingMentor.designation,
        phone: editingMentor.phone,
        profileImageUrl: editingMentor.profile_image_url,
        departmentId: editingMentor.department_id,
        deptRole: resolvedDeptRole
      });
      showToast('Faculty mentor profile updated successfully!', 'success');
      setEditingMentor(null);
      fetchMentors();
    } catch (error) {
      showToast(error.message || 'Failed to update mentor profile', 'error');
    } finally {
      setIsUpdating(false);
    }
  };

  const tableHeaders = ['Faculty Mentor', 'Designation', 'Contact Info', 'Allocated Workload', 'Actions'];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-xl border border-slate-200 shadow-xs">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Faculty Mentors</h1>
          <p className="text-xs text-slate-500 mt-1 font-medium">
            Department of Computer Science faculty mentor directory & student mentee workload allocation.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          {can('SETTINGS_MANAGE') && (
            <Button variant="outline" icon={ShieldCheck} onClick={openAssignRoleModal}>
              Assign Dept Coordinator
            </Button>
          )}
          {can('MENTOR_ASSIGN') && (
            <Button variant="outline" icon={Wand2} onClick={() => navigate('/mentors/auto-assign')}>
              Auto-Assign Mentees
            </Button>
          )}
          {can('MENTOR_CREATE') && (
            <Button icon={UserPlus} onClick={() => setIsCreateOpen(true)}>
              Add Faculty Mentor
            </Button>
          )}
        </div>
      </div>

      {/* Search Toolbar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
        <SearchBox
          value={search}
          onChange={(val) => { setSearch(val); setPage(1); }}
          placeholder="Search by faculty name, designation, or email..."
        />
      </div>

      {/* Mentors Table */}
      <Table
        headers={tableHeaders}
        data={mentors}
        isLoading={isLoading}
        emptyMessage="No faculty mentors registered yet."
        renderRow={(mentor) => (
          <tr key={mentor.id} className="hover:bg-slate-50 transition-colors text-xs">
            <td className="px-4 py-3.5">
              <div className="flex items-center gap-3">
                <Avatar name={`${mentor.first_name} ${mentor.last_name || ''}`} src={mentor.profile_image_url} size="md" />
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-slate-900 text-sm">{mentor.first_name} {mentor.last_name}</span>
                    {(Boolean(mentor.is_hod) || mentor.dept_role === 'Dept HOD') && (
                      <StatusBadge status="Dept HOD" variant="warning" size="sm" />
                    )}
                    {(Boolean(mentor.is_coordinator) || mentor.dept_role === 'Dept Coordinator') && !Boolean(mentor.is_hod) && (
                      <StatusBadge status="Dept Coordinator" variant="info" size="sm" />
                    )}
                  </div>
                  <span className="text-[11px] text-slate-400 block font-mono">{mentor.email}</span>
                </div>
              </div>
            </td>
            <td className="px-4 py-3.5 text-slate-700 font-medium">
              <span className="block">{mentor.designation || 'Assistant Professor'}</span>
              <span className="text-[11px] text-slate-400">{mentor.department_name}</span>
            </td>
            <td className="px-4 py-3.5 text-slate-600">
              <span className="block text-slate-900 font-medium">{mentor.phone || 'No phone recorded'}</span>
            </td>
            <td className="px-4 py-3.5">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-purple-50 text-purple-700 border border-purple-100">
                <Users className="w-3.5 h-3.5" />
                {mentor.assigned_mentee_count || 0} Mentees Allocated
              </span>
            </td>
            <td className="px-4 py-3.5">
              <div className="flex items-center gap-2">
                {can('MENTOR_CREATE') && (
                  <Button
                    variant="outline"
                    size="sm"
                    icon={Edit3}
                    onClick={() => setEditingMentor(mentor)}
                    className="shadow-2xs text-slate-700 border-slate-300"
                  >
                    Edit & Photo
                  </Button>
                )}
                {can('MENTOR_ASSIGN') && (
                  <Button
                    variant="outline"
                    size="sm"
                    icon={LinkIcon}
                    onClick={() => navigate(`/mentors/${mentor.id}/assign`)}
                    className="shadow-2xs"
                  >
                    Allocate Mentees
                  </Button>
                )}
                {can('MENTOR_MANAGE') && (
                  <Button
                    variant="danger"
                    size="sm"
                    icon={Trash2}
                    onClick={() => setDeletingMentor(mentor)}
                    className="shadow-2xs px-2.5"
                    title="Delete Faculty Mentor"
                  >
                    Delete
                  </Button>
                )}
              </div>
            </td>
          </tr>
        )}
      />

      <ConfirmDialog
        isOpen={!!deletingMentor}
        title="Delete Faculty Mentor"
        message={`Are you sure you want to delete ${deletingMentor?.first_name} ${deletingMentor?.last_name || ''}? All active mentee allocations for this mentor will be released.`}
        confirmLabel="Delete Faculty Mentor"
        variant="danger"
        isLoading={isDeleting}
        onConfirm={handleDeleteMentor}
        onCancel={() => setDeletingMentor(null)}
      />

      <Pagination
        currentPage={page}
        totalPages={Math.ceil(total / 10) || 1}
        totalItems={total}
        onPageChange={(p) => setPage(p)}
      />

      {/* Add Mentor Modal */}
      <Modal isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} title="Register Faculty Mentor" size="md">
        <form onSubmit={handleCreateMentor} className="space-y-4">
          {/* Photo Upload Box */}
          <div className="flex items-center gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
            <Avatar name={`${newMentor.firstName} ${newMentor.lastName}`} src={newMentor.profileImageUrl} size="lg" className="w-16 h-16 shrink-0" />
            <div className="flex-1 min-w-0">
              <label className="text-xs font-bold text-slate-800 uppercase tracking-wider block mb-1">
                Faculty Profile Photo
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={handlePhotoUploadForNew}
                className="block w-full text-xs text-slate-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-brand-50 file:text-brand-700 hover:file:bg-brand-100 cursor-pointer"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="First Name *"
              value={newMentor.firstName}
              onChange={(e) => setNewMentor({ ...newMentor, firstName: e.target.value })}
              placeholder="e.g. Dr. Ramesh"
              required
            />
            <Input
              label="Last Name"
              value={newMentor.lastName}
              onChange={(e) => setNewMentor({ ...newMentor, lastName: e.target.value })}
              placeholder="e.g. Kumar"
            />
          </div>
          <Input
            label="Email Address *"
            type="email"
            value={newMentor.email}
            onChange={(e) => setNewMentor({ ...newMentor, email: e.target.value })}
            placeholder="faculty@department.edu"
            required
          />
          <Input
            label="Default Login Password"
            type="password"
            value={newMentor.password}
            onChange={(e) => setNewMentor({ ...newMentor, password: e.target.value })}
            placeholder="mentor123"
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Designation"
              value={newMentor.designation}
              onChange={(e) => setNewMentor({ ...newMentor, designation: e.target.value })}
              placeholder="e.g. Associate Professor"
            />
            <Input
              label="Phone Number"
              value={newMentor.phone}
              onChange={(e) => setNewMentor({ ...newMentor, phone: e.target.value })}
              placeholder="e.g. 9876543210"
            />
          </div>
          {can('SETTINGS_MANAGE') && departments.length > 0 && (
            <Select
              label="Department *"
              value={newMentor.departmentId}
              onChange={(e) => setNewMentor({ ...newMentor, departmentId: parseInt(e.target.value) })}
              options={departments.map((d) => ({ value: d.id, label: `${d.code} — ${d.name}` }))}
            />
          )}
          {can('SETTINGS_MANAGE') && (
            <Select
              label="Department Role *"
              value={newMentor.deptRole}
              onChange={(e) => setNewMentor({ ...newMentor, deptRole: e.target.value })}
              options={[
                { value: 'Mentor', label: 'Faculty Mentor Only' },
                { value: 'Dept Coordinator', label: 'Dept Coordinator (Equal Rights as Dept HOD)' },
                { value: 'Dept HOD', label: 'Dept HOD (Head of Department)' }
              ]}
            />
          )}
          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
            <Button variant="outline" onClick={() => setIsCreateOpen(false)} disabled={isCreating}>
              Cancel
            </Button>
            <Button type="submit" isLoading={isCreating}>
              Register Mentor
            </Button>
          </div>
        </form>
      </Modal>

      {/* Edit Mentor & Photo Modal */}
      {editingMentor && (
        <Modal isOpen={!!editingMentor} onClose={() => setEditingMentor(null)} title="Edit Faculty Mentor & Photo" size="md">
          <form onSubmit={handleUpdateMentorSubmit} className="space-y-4">
            {/* Photo Upload Box */}
            <div className="flex items-center gap-4 bg-purple-50/50 p-4 rounded-xl border border-purple-200">
              <Avatar name={`${editingMentor.first_name} ${editingMentor.last_name || ''}`} src={editingMentor.profile_image_url} size="lg" className="w-16 h-16 shrink-0" />
              <div className="flex-1 min-w-0">
                <label className="text-xs font-bold text-purple-900 uppercase tracking-wider block mb-1">
                  Update Profile Photo
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUploadForEdit}
                  className="block w-full text-xs text-slate-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-purple-100 file:text-purple-700 hover:file:bg-purple-200 cursor-pointer"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <Input
                label="First Name *"
                value={editingMentor.first_name || ''}
                onChange={(e) => setEditingMentor({ ...editingMentor, first_name: e.target.value })}
                required
              />
              <Input
                label="Last Name"
                value={editingMentor.last_name || ''}
                onChange={(e) => setEditingMentor({ ...editingMentor, last_name: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <Input
                label="Designation"
                value={editingMentor.designation || ''}
                onChange={(e) => setEditingMentor({ ...editingMentor, designation: e.target.value })}
              />
              <Input
                label="Phone Number"
                value={editingMentor.phone || ''}
                onChange={(e) => setEditingMentor({ ...editingMentor, phone: e.target.value })}
              />
            </div>

            {can('SETTINGS_MANAGE') && (
              <>
                {departments.length > 0 && (
                  <Select
                    label="Department"
                    value={editingMentor.department_id || 1}
                    onChange={(e) => setEditingMentor({ ...editingMentor, department_id: parseInt(e.target.value) })}
                    options={departments.map((d) => ({ value: d.id, label: `${d.code} — ${d.name}` }))}
                  />
                )}
                <Select
                  label="Department Role"
                  value={
                    editingMentor.dept_role ||
                    (editingMentor.is_hod ? 'Dept HOD' : editingMentor.is_coordinator ? 'Dept Coordinator' : 'Mentor')
                  }
                  onChange={(e) =>
                    setEditingMentor({
                      ...editingMentor,
                      dept_role: e.target.value,
                      is_hod: e.target.value === 'Dept HOD' ? 1 : 0,
                      is_coordinator: e.target.value === 'Dept Coordinator' ? 1 : 0
                    })
                  }
                  options={[
                    { value: 'Mentor', label: 'Faculty Mentor Only' },
                    { value: 'Dept Coordinator', label: 'Dept Coordinator (Equal Rights as Dept HOD)' },
                    { value: 'Dept HOD', label: 'Dept HOD (Head of Department)' }
                  ]}
                />
              </>
            )}

            <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
              <Button variant="outline" onClick={() => setEditingMentor(null)} disabled={isUpdating}>
                Cancel
              </Button>
              <Button type="submit" isLoading={isUpdating}>
                Save Faculty Profile
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {/* Assign Dept Coordinator / Role Modal (Admin only) */}
      <Modal
        isOpen={isRoleModalOpen}
        onClose={() => !isAssigningRole && setIsRoleModalOpen(false)}
        title="Assign Department Coordinator / Role"
        size="md"
      >
        <form onSubmit={handleAssignRoleSubmit} className="space-y-4">
          <p className="text-xs text-slate-600 bg-slate-50 p-3 rounded-lg border border-slate-200">
            Select a faculty mentor from a department and assign them as <strong>Dept Coordinator</strong> (with equal rights as the Department HOD) or <strong>Dept HOD</strong>.
          </p>

          {departments.length > 0 && (
            <Select
              label="Department"
              placeholder="All Departments"
              value={roleAssignDeptId}
              onChange={(e) => {
                const nextDept = e.target.value;
                setRoleAssignDeptId(nextDept);
                const firstMatch = allMentorsForRole.find((m) => !nextDept || String(m.department_id) === nextDept);
                setRoleAssignMentorId(firstMatch ? String(firstMatch.id) : '');
              }}
              options={departments.map((d) => ({ value: String(d.id), label: `${d.code} — ${d.name}` }))}
            />
          )}

          <Select
            label="Faculty Mentor *"
            placeholder="Select faculty mentor"
            value={roleAssignMentorId}
            onChange={(e) => setRoleAssignMentorId(e.target.value)}
            options={allMentorsForRole
              .filter((m) => !roleAssignDeptId || String(m.department_id) === roleAssignDeptId)
              .map((m) => ({
                value: String(m.id),
                label: `${m.first_name} ${m.last_name || ''} (${m.dept_role || 'Mentor'})`
              }))}
          />

          <Select
            label="Assigned Department Role *"
            placeholder=""
            value={roleAssignValue}
            onChange={(e) => setRoleAssignValue(e.target.value)}
            options={[
              { value: 'Dept Coordinator', label: 'Dept Coordinator (Equal Rights as Dept HOD)' },
              { value: 'Dept HOD', label: 'Dept HOD (Head of Department)' },
              { value: 'Mentor', label: 'Regular Faculty Mentor' }
            ]}
          />

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
            <Button variant="outline" onClick={() => setIsRoleModalOpen(false)} disabled={isAssigningRole}>
              Cancel
            </Button>
            <Button type="submit" isLoading={isAssigningRole}>
              Save Role Assignment
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
