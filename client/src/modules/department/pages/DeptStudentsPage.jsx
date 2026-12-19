import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { getStudents } from '../../students/services/student.service';
import { getMentors } from '../../mentors/services/mentor.service';
import { useAuth } from '../../../contexts/AuthContext';
import { useToast } from '../../../contexts/ToastContext';
import { Table } from '../../../components/common/Table';
import { Button } from '../../../components/common/Button';
import { Select } from '../../../components/common/Select';
import { SearchBox } from '../../../components/common/SearchBox';
import { StatusBadge } from '../../../components/common/StatusBadge';
import { Avatar } from '../../../components/common/Avatar';
import { Pagination } from '../../../components/common/Pagination';
import { SEMESTERS, LEARNER_CATEGORIES } from '../../../constants';
import { Building2, Eye } from 'lucide-react';

export const DeptStudentsPage = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [students, setStudents] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [mentorFilter, setMentorFilter] = useState('');
  const [semesterFilter, setSemesterFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [mentorOptions, setMentorOptions] = useState([]);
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

  const fetchStudents = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await getStudents({
        search,
        semester: semesterFilter,
        category: categoryFilter,
        mentorId: mentorFilter || undefined,
        scope: 'department',
        page,
        limit: 10
      });
      setStudents(res.data || []);
      setTotal(res.meta?.total || 0);
    } catch (error) {
      showToast(error.message || 'Failed to load department students', 'error');
    } finally {
      setIsLoading(false);
    }
  }, [search, semesterFilter, categoryFilter, mentorFilter, page, showToast]);

  useEffect(() => {
    fetchStudents();
  }, [fetchStudents]);

  const deptName = user?.profile?.department_name || 'Your Department';

  const categoryBadgeVariant = {
    Normal: 'default',
    'Slow Learner': 'danger',
    'Advanced Learner': 'success'
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs">
        <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-700 bg-brand-50 px-2.5 py-0.5 rounded-full border border-brand-200 mb-2">
          <Building2 className="w-3.5 h-3.5" />
          <span>Department Management</span>
        </div>
        <h1 className="text-xl font-bold text-slate-900">Department Students Directory</h1>
        <p className="text-xs text-slate-500 mt-1 font-medium">
          View all students enrolled in {deptName}. Filter by mentor, semester, or learner category.
        </p>
      </div>

      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="lg:col-span-2">
            <SearchBox
              value={search}
              onChange={(val) => { setSearch(val); setPage(1); }}
              placeholder="Search by name, register no, or email..."
            />
          </div>
          <Select
            placeholder="All Mentors"
            value={mentorFilter}
            onChange={(e) => { setMentorFilter(e.target.value); setPage(1); }}
            options={mentorOptions}
          />
          <Select
            placeholder="All Semesters"
            value={semesterFilter}
            onChange={(e) => { setSemesterFilter(e.target.value); setPage(1); }}
            options={SEMESTERS}
          />
          <Select
            placeholder="All Learner Statuses"
            value={categoryFilter}
            onChange={(e) => { setCategoryFilter(e.target.value); setPage(1); }}
            options={Object.values(LEARNER_CATEGORIES).map((c) => ({ value: c, label: c }))}
          />
        </div>
      </div>

      <Table
        headers={['Student', 'Course / Batch / Sem', 'Assigned Mentor', 'Learner Status', 'Actions']}
        data={students}
        isLoading={isLoading}
        emptyMessage="No students found matching your filters."
        renderRow={(s) => (
          <tr key={s.id} className="hover:bg-slate-50 text-xs">
            <td className="px-4 py-3">
              <div className="flex items-center gap-2.5">
                <Avatar name={`${s.first_name} ${s.last_name || ''}`} src={s.profile_image_url} size="sm" />
                <div>
                  <span className="font-bold text-slate-900 block">{s.first_name} {s.last_name || ''}</span>
                  <span className="font-mono text-[11px] text-slate-500">{s.register_number}</span>
                </div>
              </div>
            </td>
            <td className="px-4 py-3 text-slate-600">
              <span className="font-semibold text-slate-800 block">{s.course_code || s.course || '—'}</span>
              <span className="text-[11px] text-slate-500">{s.batch_year} · Sem {s.current_semester}</span>
            </td>
            <td className="px-4 py-3 text-slate-700 font-medium">
              {s.mentor_name || <span className="text-rose-500 italic">Unassigned</span>}
            </td>
            <td className="px-4 py-3">
              <StatusBadge
                status={s.learner_category || 'Normal'}
                variant={categoryBadgeVariant[s.learner_category] || 'default'}
                size="sm"
              />
            </td>
            <td className="px-4 py-3">
              <Button size="sm" variant="outline" icon={Eye} onClick={() => navigate(`/students/${s.id}`)}>
                View Profile
              </Button>
            </td>
          </tr>
        )}
      />

      <Pagination
        currentPage={page}
        totalPages={Math.ceil(total / 10) || 1}
        totalItems={total}
        onPageChange={setPage}
      />
    </div>
  );
};
