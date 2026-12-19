import React, { useState, useEffect, useCallback } from 'react';
import {
  getDepartments,
  createDepartment,
  deleteDepartment,
  addCourseToDepartment,
  deleteCourseFromDepartment
} from '../services/department.service';
import { useToast } from '../../../contexts/ToastContext';
import { Button } from '../../../components/common/Button';
import { Input } from '../../../components/common/Input';
import { Modal } from '../../../components/common/Modal';
import { StatusBadge } from '../../../components/common/StatusBadge';
import { Building2, PlusCircle, BookOpen, Trash2, Users, UserCheck } from 'lucide-react';

export const DepartmentCatalogPage = () => {
  const { showToast } = useToast();
  const [departments, setDepartments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Create Department modal
  const [isDeptModalOpen, setIsDeptModalOpen] = useState(false);
  const [deptForm, setDeptForm] = useState({ code: '', name: '' });
  const [isCreatingDept, setIsCreatingDept] = useState(false);

  // Add Course modal
  const [courseTargetDept, setCourseTargetDept] = useState(null);
  const [courseForm, setCourseForm] = useState({ code: '', name: '' });
  const [isAddingCourse, setIsAddingCourse] = useState(false);

  const fetchDepartments = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await getDepartments();
      setDepartments(res.data || []);
    } catch (error) {
      showToast(error.message || 'Failed to load departments', 'error');
    } finally {
      setIsLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchDepartments();
  }, [fetchDepartments]);

  const handleCreateDept = async (e) => {
    e.preventDefault();
    if (!deptForm.code || !deptForm.name) return;
    setIsCreatingDept(true);
    try {
      await createDepartment(deptForm);
      showToast('Department created successfully!', 'success');
      setDeptForm({ code: '', name: '' });
      setIsDeptModalOpen(false);
      fetchDepartments();
    } catch (error) {
      showToast(error.message || 'Failed to create department', 'error');
    } finally {
      setIsCreatingDept(false);
    }
  };

  const handleDeleteDept = async (dept) => {
    try {
      await deleteDepartment(dept.id);
      showToast(`Department ${dept.name} deleted`, 'success');
      fetchDepartments();
    } catch (error) {
      showToast(error.message || 'Cannot delete department', 'error');
    }
  };

  const handleAddCourse = async (e) => {
    e.preventDefault();
    if (!courseTargetDept || !courseForm.code || !courseForm.name) return;
    setIsAddingCourse(true);
    try {
      await addCourseToDepartment(courseTargetDept.id, courseForm);
      showToast(`Course ${courseForm.code} added to ${courseTargetDept.name}!`, 'success');
      setCourseForm({ code: '', name: '' });
      setCourseTargetDept(null);
      fetchDepartments();
    } catch (error) {
      showToast(error.message || 'Failed to add course', 'error');
    } finally {
      setIsAddingCourse(false);
    }
  };

  const handleDeleteCourse = async (deptId, courseId) => {
    try {
      await deleteCourseFromDepartment(deptId, courseId);
      showToast('Course removed successfully', 'success');
      fetchDepartments();
    } catch (error) {
      showToast(error.message || 'Failed to remove course', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Building2 className="w-5 h-5 text-[#000064]" />
            Departments &amp; Courses Management
          </h1>
          <p className="text-xs text-slate-500 mt-1 font-medium">
            Create academic departments and manage one or multiple courses under each department.
          </p>
        </div>
        <Button icon={PlusCircle} onClick={() => setIsDeptModalOpen(true)}>
          Create Department
        </Button>
      </div>

      {isLoading ? (
        <div className="bg-white p-8 rounded-xl border border-slate-200 text-center text-xs text-slate-500">
          Loading departments &amp; courses...
        </div>
      ) : departments.length === 0 ? (
        <div className="bg-white p-8 rounded-xl border border-slate-200 text-center text-xs text-slate-500">
          No departments created yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {departments.map((dept) => (
            <div key={dept.id} className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden flex flex-col">
              <div className="p-5 border-b border-slate-100 bg-slate-50/70 flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <StatusBadge status={dept.code} variant="info" size="sm" />
                    <h2 className="text-base font-bold text-slate-900">{dept.name}</h2>
                  </div>
                  <div className="flex items-center gap-4 mt-2 text-xs text-slate-500 font-medium">
                    <span className="inline-flex items-center gap-1"><Users className="w-3.5 h-3.5" /> {dept.student_count || 0} Students</span>
                    <span className="inline-flex items-center gap-1"><UserCheck className="w-3.5 h-3.5" /> {dept.mentor_count || 0} Mentors</span>
                    <span className="inline-flex items-center gap-1"><BookOpen className="w-3.5 h-3.5" /> {(dept.courses || []).length} Courses</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    icon={PlusCircle}
                    onClick={() => setCourseTargetDept(dept)}
                  >
                    Add Course
                  </Button>
                  {dept.id !== 1 && (
                    <Button
                      size="sm"
                      variant="danger"
                      icon={Trash2}
                      onClick={() => handleDeleteDept(dept)}
                      title="Delete Department"
                    />
                  )}
                </div>
              </div>

              <div className="p-5 space-y-2 flex-1">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-2">
                  Courses Under {dept.code}
                </span>
                {(dept.courses || []).length === 0 ? (
                  <p className="text-xs text-slate-400 italic">No courses added yet. Click &quot;Add Course&quot; to add one.</p>
                ) : (
                  <div className="space-y-2">
                    {dept.courses.map((course) => (
                      <div
                        key={course.id}
                        className="flex items-center justify-between gap-3 p-3 rounded-lg bg-slate-50 border border-slate-100 text-xs"
                      >
                        <div>
                          <span className="font-bold text-slate-900">{course.code}</span>
                          <span className="text-slate-600 ml-2">— {course.name}</span>
                        </div>
                        <div className="flex items-center gap-3 shrink-0">
                          <span className="text-[11px] font-mono text-slate-500">{course.student_count || 0} students</span>
                          <button
                            type="button"
                            onClick={() => handleDeleteCourse(dept.id, course.id)}
                            className="text-rose-500 hover:text-rose-700 p-1 rounded cursor-pointer"
                            title="Remove Course"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Department Modal */}
      <Modal isOpen={isDeptModalOpen} onClose={() => setIsDeptModalOpen(false)} title="Create New Department" size="md">
        <form onSubmit={handleCreateDept} className="space-y-4">
          <Input
            label="Department Code *"
            placeholder="e.g. IT, ECE, MBA"
            value={deptForm.code}
            onChange={(e) => setDeptForm({ ...deptForm, code: e.target.value })}
            required
          />
          <Input
            label="Department Name *"
            placeholder="e.g. Department of Information Technology"
            value={deptForm.name}
            onChange={(e) => setDeptForm({ ...deptForm, name: e.target.value })}
            required
          />
          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
            <Button variant="outline" onClick={() => setIsDeptModalOpen(false)} disabled={isCreatingDept}>
              Cancel
            </Button>
            <Button type="submit" isLoading={isCreatingDept}>
              Create Department
            </Button>
          </div>
        </form>
      </Modal>

      {/* Add Course Modal */}
      <Modal
        isOpen={!!courseTargetDept}
        onClose={() => setCourseTargetDept(null)}
        title={`Add Course to ${courseTargetDept?.name || ''}`}
        size="md"
      >
        <form onSubmit={handleAddCourse} className="space-y-4">
          <Input
            label="Course Code *"
            placeholder="e.g. B.Sc IT, MCA, M.Sc CS"
            value={courseForm.code}
            onChange={(e) => setCourseForm({ ...courseForm, code: e.target.value })}
            required
          />
          <Input
            label="Course Full Name *"
            placeholder="e.g. Master of Computer Applications"
            value={courseForm.name}
            onChange={(e) => setCourseForm({ ...courseForm, name: e.target.value })}
            required
          />
          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
            <Button variant="outline" onClick={() => setCourseTargetDept(null)} disabled={isAddingCourse}>
              Cancel
            </Button>
            <Button type="submit" isLoading={isAddingCourse}>
              Add Course
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
