import React, { useState, useEffect, useCallback } from 'react';
import * as XLSX from 'xlsx';
import {
  getProjects,
  createProject,
  verifyProject,
  deleteProject
} from '../services/project.service';
import { getMentors } from '../../mentors/services/mentor.service';
import { useAuth } from '../../../contexts/AuthContext';
import { useToast } from '../../../contexts/ToastContext';
import { isDeptLeadRole } from '../../../constants';
import { Button } from '../../../components/common/Button';
import { Input } from '../../../components/common/Input';
import { Select } from '../../../components/common/Select';
import { Textarea } from '../../../components/common/Textarea';
import { SearchBox } from '../../../components/common/SearchBox';
import { Modal } from '../../../components/common/Modal';
import { StatusBadge } from '../../../components/common/StatusBadge';
import {
  FolderGit2,
  PlusCircle,
  CheckCircle2,
  XCircle,
  FileSpreadsheet,
  Trash2,
  Cpu,
  User
} from 'lucide-react';

export const ProjectsPage = ({ mode = 'auto' }) => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const role = user?.role;

  const isStudent = role === 'Student';
  const isAdmin = role === 'Admin';
  const isDeptView = mode === 'department' || isAdmin;
  const isMentorView = !isAdmin && !isStudent && !isDeptView;
  const ownMentorId = user?.profile?.mentor_id ? Number(user.profile.mentor_id) : null;
  const canExportExcel = isDeptView && (isAdmin || isDeptLeadRole(role));

  const [projects, setProjects] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [mentorFilter, setMentorFilter] = useState('');
  const [mentorOptions, setMentorOptions] = useState([]);

  // Student submit modal
  const [isSubmitOpen, setIsSubmitOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [newProject, setNewProject] = useState({
    title: '',
    abstract: '',
    techStack: ''
  });

  // Mentor verify modal
  const [verifyTarget, setVerifyTarget] = useState(null);
  const [verifyStatus, setVerifyStatus] = useState('Approved');
  const [mentorRemarks, setMentorRemarks] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);

  // Selected project details popup
  const [selectedProject, setSelectedProject] = useState(null);

  useEffect(() => {
    if (!canExportExcel) return;
    getMentors({ limit: 500 })
      .then((res) => {
        setMentorOptions(
          (res.data || []).map((m) => ({
            value: String(m.id),
            label: `${m.first_name} ${m.last_name || ''}`.trim()
          }))
        );
      })
      .catch(() => {});
  }, [canExportExcel]);

  const fetchProjects = useCallback(async () => {
    setIsLoading(true);
    try {
      const params = {};
      if (search.trim()) params.search = search.trim();
      if (isDeptLeadRole(role) && !isDeptView) {
        params.scope = 'mentor';
      }
      if (canExportExcel && mentorFilter) {
        params.mentorId = mentorFilter;
      }
      const res = await getProjects(params);
      setProjects(res.data || []);
    } catch (error) {
      showToast(error.message || 'Failed to load projects', 'error');
    } finally {
      setIsLoading(false);
    }
  }, [search, role, isDeptView, canExportExcel, mentorFilter, showToast]);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  const handleSubmitProject = async (e) => {
    e.preventDefault();
    if (!newProject.title.trim() || !newProject.abstract.trim()) {
      showToast('Project title and abstract are required.', 'error');
      return;
    }
    setIsSubmitting(true);
    try {
      await createProject({
        title: newProject.title.trim(),
        abstract: newProject.abstract.trim(),
        techStack: newProject.techStack.trim() || undefined
      });
      showToast('Project submitted for mentor approval!', 'success');
      setIsSubmitOpen(false);
      setNewProject({ title: '', abstract: '', techStack: '' });
      fetchProjects();
    } catch (error) {
      showToast(error.message || 'Failed to submit project', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const openVerifyModal = (project, status) => {
    setVerifyTarget(project);
    setVerifyStatus(status);
    setMentorRemarks(project.mentor_remarks || '');
  };

  const handleVerifySubmit = async (e) => {
    e.preventDefault();
    if (!verifyTarget) return;
    setIsVerifying(true);
    try {
      await verifyProject(verifyTarget.id, verifyStatus, mentorRemarks.trim());
      showToast(`Project ${verifyStatus.toLowerCase()} successfully!`, 'success');
      setVerifyTarget(null);
      setMentorRemarks('');
      fetchProjects();
    } catch (error) {
      showToast(error.message || 'Failed to update project status', 'error');
    } finally {
      setIsVerifying(false);
    }
  };

  const handleDeleteProject = async (project) => {
    if (!window.confirm(`Delete project "${project.title}"?`)) return;
    try {
      await deleteProject(project.id);
      showToast('Project removed.', 'success');
      fetchProjects();
    } catch (error) {
      showToast(error.message || 'Failed to delete project', 'error');
    }
  };

  const handleExportExcel = () => {
    if (projects.length === 0) {
      showToast('No approved projects to export.', 'error');
      return;
    }
    const rows = projects.map((p) => ({
      'Student Reg No': p.register_number || '',
      'Student Name': `${p.student_first_name || ''} ${p.student_last_name || ''}`.trim(),
      'Mentor Name': p.mentor_name || 'Unassigned',
      Title: p.title || '',
      Abstract: p.abstract || '',
      'Tech Stack': p.tech_stack || ''
    }));

    const ws = XLSX.utils.json_to_sheet(rows);
    ws['!cols'] = [
      { wch: 18 },
      { wch: 24 },
      { wch: 24 },
      { wch: 30 },
      { wch: 60 },
      { wch: 26 }
    ];
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Approved_Projects');
    XLSX.writeFile(wb, `Student_Projects_${new Date().toISOString().split('T')[0]}.xlsx`);
    showToast('Project details exported to Excel!', 'success');
  };

  const badgeVariant = (status) => {
    if (status === 'Approved') return 'success';
    if (status === 'Rejected') return 'danger';
    return 'warning';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-xl border border-slate-200 shadow-xs">
        <div>
          <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <FolderGit2 className="w-5 h-5 text-brand-600" />
            <span>
              {isDeptView
                ? 'Approved Student Projects'
                : isStudent
                  ? 'My Projects'
                  : 'Mentee Project Approvals'}
            </span>
          </h1>
          <p className="text-xs text-slate-500 mt-1 font-medium">
            {isDeptView
              ? 'Viewing mentor-approved student projects. Download complete details as an Excel sheet.'
              : isStudent
                ? 'Upload your project title, abstract, and optional tech stack for mentor review.'
                : 'Review projects submitted by your assigned mentees. Approved projects become visible to HOD, Coordinator, and Admin.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isStudent && (
            <Button icon={PlusCircle} onClick={() => setIsSubmitOpen(true)}>
              Upload Project
            </Button>
          )}
          {canExportExcel && (
            <Button
              icon={FileSpreadsheet}
              onClick={handleExportExcel}
              disabled={projects.length === 0}
            >
              Download Excel
            </Button>
          )}
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
        <div className={`grid grid-cols-1 ${canExportExcel ? 'sm:grid-cols-3' : ''} gap-3`}>
          <div className={canExportExcel ? 'sm:col-span-2' : ''}>
            <SearchBox
              value={search}
              onChange={setSearch}
              placeholder="Search by project title, abstract, tech stack, student name, or reg no..."
            />
          </div>
          {canExportExcel && (
            <Select
              placeholder="All Mentors"
              value={mentorFilter}
              onChange={(e) => setMentorFilter(e.target.value)}
              options={mentorOptions}
            />
          )}
        </div>
      </div>

      {/* Project Cards */}
      {isLoading ? (
        <div className="p-10 text-center bg-white rounded-xl border border-slate-200 text-xs text-slate-500">
          Loading projects...
        </div>
      ) : projects.length === 0 ? (
        <div className="p-10 text-center bg-white rounded-xl border border-slate-200 text-sm text-slate-400">
          {isDeptView
            ? 'No mentor-approved projects found yet.'
            : isStudent
              ? 'You have not uploaded any projects yet.'
              : 'No mentee projects submitted yet.'}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {projects.map((p) => (
            <div
              key={p.id}
              onClick={() => setSelectedProject(p)}
              className="bg-white rounded-xl p-5 border border-slate-200 shadow-xs space-y-3 hover:border-brand-400 hover:shadow-md transition-all cursor-pointer flex flex-col justify-between"
            >
              <div className="space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-sm font-bold text-slate-900 line-clamp-2 leading-snug">{p.title}</h3>
                  <StatusBadge
                    status={p.verification_status}
                    variant={badgeVariant(p.verification_status)}
                    size="sm"
                  />
                </div>

                <div className="text-xs text-slate-600 space-y-1">
                  <div className="flex items-center gap-1.5 font-semibold text-slate-800">
                    <User className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">
                      {p.student_first_name} {p.student_last_name || ''} ({p.register_number})
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                    {p.mentor_name && (
                      <span>
                        Mentor: <strong className="text-slate-700">{p.mentor_name}</strong>
                      </span>
                    )}
                    {p.course && <span>· {p.course}</span>}
                    {p.batch_year && <span>· {p.batch_year}</span>}
                  </div>
                </div>

                {p.tech_stack && (
                  <div className="flex items-center gap-1.5 text-[11px] text-indigo-800 bg-indigo-50/70 px-2.5 py-1.5 rounded-lg border border-indigo-100">
                    <Cpu className="w-3 h-3 shrink-0" />
                    <span className="truncate">{p.tech_stack}</span>
                  </div>
                )}
              </div>

              <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold text-brand-600">Click to view full details →</span>
                <div
                  className="flex items-center gap-1.5 shrink-0"
                  onClick={(e) => e.stopPropagation()}
                >
                  {isMentorView && ownMentorId && Number(p.assigned_mentor_id) === ownMentorId && (
                    <>
                      {p.verification_status !== 'Approved' && (
                        <Button
                          size="sm"
                          icon={CheckCircle2}
                          onClick={() => openVerifyModal(p, 'Approved')}
                        >
                          Approve
                        </Button>
                      )}
                      {p.verification_status !== 'Rejected' && (
                        <Button
                          size="sm"
                          variant="danger"
                          icon={XCircle}
                          onClick={() => openVerifyModal(p, 'Rejected')}
                        >
                          Reject
                        </Button>
                      )}
                    </>
                  )}
                  {isStudent && p.verification_status !== 'Approved' && (
                    <Button
                      size="sm"
                      variant="danger"
                      icon={Trash2}
                      onClick={() => handleDeleteProject(p)}
                    >
                      Delete
                    </Button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Student Upload Project Modal */}
      <Modal
        isOpen={isSubmitOpen}
        onClose={() => !isSubmitting && setIsSubmitOpen(false)}
        title="Upload Project Details"
        size="lg"
      >
        <form onSubmit={handleSubmitProject} className="space-y-4">
          <Input
            label="Project Title *"
            placeholder="e.g. Smart Campus Energy Monitoring System"
            value={newProject.title}
            onChange={(e) => setNewProject({ ...newProject, title: e.target.value })}
            required
          />

          <Textarea
            label="Abstract (Approx. 10 Lines) *"
            placeholder="Write a clear summary of your project problem statement, methodology, and expected outcomes..."
            rows={10}
            value={newProject.abstract}
            onChange={(e) => setNewProject({ ...newProject, abstract: e.target.value })}
            required
          />

          <Input
            label="Tech Stack (Optional)"
            placeholder="e.g. React, Node.js, MySQL, Python"
            value={newProject.techStack}
            onChange={(e) => setNewProject({ ...newProject, techStack: e.target.value })}
          />

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
            <Button variant="outline" onClick={() => setIsSubmitOpen(false)} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button type="submit" isLoading={isSubmitting}>
              Submit for Mentor Approval
            </Button>
          </div>
        </form>
      </Modal>

      {/* Full Project Details Popup */}
      <Modal
        isOpen={!!selectedProject}
        onClose={() => setSelectedProject(null)}
        title="Project Details"
        size="lg"
      >
        {selectedProject && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-100 pb-3">
              <div className="space-y-1">
                <h3 className="text-lg font-bold text-slate-900">{selectedProject.title}</h3>
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
                  <span className="inline-flex items-center gap-1 font-semibold text-slate-800">
                    <User className="w-3.5 h-3.5 text-slate-400" />
                    {selectedProject.student_first_name} {selectedProject.student_last_name || ''} ({selectedProject.register_number})
                  </span>
                  {selectedProject.course && <span>· {selectedProject.course}</span>}
                  {selectedProject.batch_year && <span>· Batch {selectedProject.batch_year}</span>}
                </div>
                {selectedProject.mentor_name && (
                  <p className="text-xs text-slate-600">
                    <strong>Assigned Mentor:</strong> {selectedProject.mentor_name}
                  </p>
                )}
              </div>
              <StatusBadge
                status={selectedProject.verification_status}
                variant={badgeVariant(selectedProject.verification_status)}
                size="sm"
              />
            </div>

            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block mb-1.5">
                Full Abstract
              </span>
              <div className="text-xs text-slate-800 leading-relaxed whitespace-pre-wrap bg-slate-50 p-4 rounded-xl border border-slate-200 max-h-72 overflow-y-auto">
                {selectedProject.abstract}
              </div>
            </div>

            {selectedProject.tech_stack && (
              <div className="flex items-center gap-2 text-xs text-indigo-800 bg-indigo-50/70 px-3.5 py-2.5 rounded-lg border border-indigo-100">
                <Cpu className="w-4 h-4 shrink-0" />
                <span>
                  <strong>Tech Stack:</strong> {selectedProject.tech_stack}
                </span>
              </div>
            )}

            {selectedProject.mentor_remarks && (
              <div className="text-xs bg-emerald-50/70 text-emerald-950 px-3.5 py-2.5 rounded-lg border border-emerald-200">
                <strong>Mentor Remarks:</strong> {selectedProject.mentor_remarks}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-end gap-2 pt-3 border-t border-slate-100">
              {isMentorView && ownMentorId && Number(selectedProject.assigned_mentor_id) === ownMentorId && (
                <>
                  {selectedProject.verification_status !== 'Approved' && (
                    <Button
                      size="sm"
                      icon={CheckCircle2}
                      onClick={() => {
                        const target = selectedProject;
                        setSelectedProject(null);
                        openVerifyModal(target, 'Approved');
                      }}
                    >
                      Approve
                    </Button>
                  )}
                  {selectedProject.verification_status !== 'Rejected' && (
                    <Button
                      size="sm"
                      variant="danger"
                      icon={XCircle}
                      onClick={() => {
                        const target = selectedProject;
                        setSelectedProject(null);
                        openVerifyModal(target, 'Rejected');
                      }}
                    >
                      Reject
                    </Button>
                  )}
                </>
              )}
              {isStudent && selectedProject.verification_status !== 'Approved' && (
                <Button
                  size="sm"
                  variant="danger"
                  icon={Trash2}
                  onClick={() => {
                    const target = selectedProject;
                    setSelectedProject(null);
                    handleDeleteProject(target);
                  }}
                >
                  Delete
                </Button>
              )}
              <Button variant="outline" size="sm" onClick={() => setSelectedProject(null)}>
                Close
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Mentor Approve / Reject Modal */}
      <Modal
        isOpen={!!verifyTarget}
        onClose={() => !isVerifying && setVerifyTarget(null)}
        title={`${verifyStatus} Project`}
        size="md"
      >
        {verifyTarget && (
          <form onSubmit={handleVerifySubmit} className="space-y-4">
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs space-y-1">
              <div className="font-bold text-slate-900">{verifyTarget.title}</div>
              <div className="text-slate-600">
                {verifyTarget.student_first_name} {verifyTarget.student_last_name || ''} ({verifyTarget.register_number})
              </div>
            </div>

            <Textarea
              label="Mentor Remarks (Optional)"
              placeholder={
                verifyStatus === 'Approved'
                  ? 'Optional feedback or commendation...'
                  : 'Reason for rejection or suggestions to revise...'
              }
              value={mentorRemarks}
              onChange={(e) => setMentorRemarks(e.target.value)}
              rows={3}
            />

            <div className="flex justify-end gap-3 pt-3 border-t border-slate-100">
              <Button variant="outline" onClick={() => setVerifyTarget(null)} disabled={isVerifying}>
                Cancel
              </Button>
              <Button
                type="submit"
                variant={verifyStatus === 'Rejected' ? 'danger' : 'primary'}
                isLoading={isVerifying}
              >
                Confirm {verifyStatus}
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};
