import React, { useEffect, useState } from 'react';
import { ClipboardCheck, Pencil, Plus, Send, CheckCircle2, XCircle } from 'lucide-react';
import api, { extractError } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import {
  PageHeader, Badge, LoadingSpinner, EmptyState,
} from '../../components/common/UI';
import { SearchInput, Pagination, ErrorState } from '../../components/admin/AdminQuery';

const statusTone = (status) => {
  if (status === 'PUBLISHED') return 'emerald';
  if (status === 'PENDING_APPROVAL') return 'amber';
  if (status === 'CLOSED') return 'slate';
  return 'brand';
};

const statusLabel = (status) => ({
  DRAFT: 'Draft',
  PENDING_APPROVAL: 'Pending approval',
  PUBLISHED: 'Published',
  CLOSED: 'Closed',
}[status] || status);

export default function AdminExamsPage() {
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(10);
  const [total, setTotal] = useState(0);
  const [q, setQ] = useState('');
  const [courseId, setCourseId] = useState('');
  const [status, setStatus] = useState('');
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const toast = useToast();

  const cleanParams = (params) => Object.fromEntries(Object.entries(params).filter(([, value]) => value !== undefined && value !== ''));

  const load = async (pageOverride = page, overrides = {}) => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/admin/exams', {
        params: cleanParams({
          page: pageOverride,
          size,
          q: overrides.q !== undefined ? overrides.q : (q || undefined),
          courseId: overrides.courseId !== undefined ? overrides.courseId : (courseId || undefined),
          status: overrides.status !== undefined ? overrides.status : (status || undefined),
        }),
      });
      const data = res.data?.data;
      setItems(data?.items || []);
      setTotal(data?.totalElements || 0);
      setPage(data?.page ?? pageOverride);
    } catch (err) {
      setError(extractError(err));
    } finally {
      setLoading(false);
    }
  };

  const loadCourses = async () => {
    try {
      const res = await api.get('/courses', { params: { size: 100 } });
      const data = res.data?.data;
      setCourses(Array.isArray(data) ? data : data?.items || []);
    } catch (err) {
      toast.error(extractError(err));
    }
  };

  useEffect(() => { load(); loadCourses(); }, []);

  const applySearch = (event) => {
    event.preventDefault();
    setPage(0);
    load(0, { q });
  };

  const changeCourseFilter = (next) => {
    setCourseId(next);
    setPage(0);
    load(0, { courseId: next });
  };

  const changeStatusFilter = (next) => {
    setStatus(next);
    setPage(0);
    load(0, { status: next });
  };

  const changeExamStatus = async (item, next) => {
    try {
      await api.patch(`/admin/exams/${item.id}/status`, { status: next });
      toast.success(`Exam marked as ${statusLabel(next).toLowerCase()}`);
      load(page);
    } catch (err) {
      toast.error(extractError(err));
    }
  };

  const releaseResults = async (item) => {
    try {
      await api.post(`/admin/exams/${item.id}/release-results`, { released: !item.resultsReleased });
      toast.success(item.resultsReleased ? 'Results hidden' : 'Results released');
      load(page);
    } catch (err) {
      toast.error(extractError(err));
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Examination Management"
        subtitle="Review examinations across courses, publish or close papers, and control result release."
        action={<button type="button" className="ls-btn-primary" onClick={() => toast.info('Create exams from a course or the instructor exam page.')}><Plus className="h-4 w-4" /> Create Exam</button>}
      />

      <form onSubmit={applySearch} className="flex flex-col gap-3 xl:flex-row xl:items-center">
        <SearchInput value={q} onChange={setQ} placeholder="Search exams by title or course..." />
        <select value={courseId} onChange={(event) => changeCourseFilter(event.target.value)} className="ls-input min-w-56" aria-label="Filter by course">
          <option value="">All courses</option>
          {courses.map((course) => (
            <option key={course.id} value={course.id}>{course.title}</option>
          ))}
        </select>
        <select value={status} onChange={(event) => changeStatusFilter(event.target.value)} className="ls-input w-44" aria-label="Filter by exam status">
          <option value="">All statuses</option>
          <option value="DRAFT">Draft</option>
          <option value="PENDING_APPROVAL">Pending approval</option>
          <option value="PUBLISHED">Published</option>
          <option value="CLOSED">Closed</option>
        </select>
        <div className="flex gap-2">
          <button type="submit" className="ls-btn-primary">Search</button>
          <button type="button" className="ls-btn-secondary" onClick={() => { setQ(''); setCourseId(''); setStatus(''); setPage(0); load(0, { q: '', courseId: '', status: '' }); }}>
            Reset
          </button>
        </div>
      </form>

      {loading ? (
        <LoadingSpinner label="Loading examinations..." />
      ) : error ? (
        <ErrorState message={error} onRetry={() => load(page)} />
      ) : items.length === 0 ? (
        <EmptyState
          icon={ClipboardCheck}
          title="No examinations found"
          description={q || courseId || status ? 'Try a different search or filter.' : 'Create an exam or generate a paper to get started.'}
          action={<button type="button" className="ls-btn-primary" onClick={() => toast.info('Create exams from a course or the instructor exam page.')}><Plus className="h-4 w-4" /> Create Exam</button>}
        />
      ) : (
        <div className="ls-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1100px] text-left text-sm">
              <thead className="border-b border-slate-100 bg-slate-50 text-xs uppercase tracking-wide text-slate-500 dark:border-slate-800 dark:bg-slate-900/50">
                <tr>
                  <th className="px-5 py-3">Exam</th>
                  <th className="px-5 py-3">Course</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Paper</th>
                  <th className="px-5 py-3">Results</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {items.map((item) => (
                  <tr key={item.id} className="transition hover:bg-slate-50 dark:hover:bg-slate-900/50">
                    <td className="px-5 py-3.5">
                      <div className="flex items-start gap-3">
                        <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-sky-50 text-sky-600 dark:bg-sky-500/15 dark:text-sky-400">
                          <ClipboardCheck className="h-4 w-4" />
                        </div>
                        <div>
                          <p className="font-semibold text-slate-900 dark:text-white">{item.title}</p>
                          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                            {item.durationMinutes} min • up to {item.maxAttempts} attempt{item.maxAttempts === 1 ? '' : 's'}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-sm text-slate-600 dark:text-slate-300">{item.courseTitle || '—'}</td>
                    <td className="px-5 py-3.5">
                      <Badge tone={statusTone(item.status)}>{statusLabel(item.status)}</Badge>
                      <p className="mt-1 text-xs text-slate-400">{item.paperApproved ? 'Paper approved' : 'Needs approval'}</p>
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-slate-800 dark:text-slate-100">{item.questionCount} questions</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{item.totalMarks || 0} marks</p>
                    </td>
                    <td className="px-5 py-3.5">
                      {item.resultsReleased ? (
                        <Badge tone="emerald"><CheckCircle2 className="mr-1 h-3 w-3" /> Released</Badge>
                      ) : (
                        <Badge tone="slate"><XCircle className="mr-1 h-3 w-3" /> Hidden</Badge>
                      )}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex flex-col items-end gap-2">
                        <select
                          value={item.status}
                          onChange={(event) => changeExamStatus(item, event.target.value)}
                          className="ls-input w-40 py-1 text-xs"
                          aria-label={`Status for ${item.title}`}
                        >
                          <option value="DRAFT">Draft</option>
                          <option value="PENDING_APPROVAL">Pending approval</option>
                          <option value="PUBLISHED">Published</option>
                          <option value="CLOSED">Closed</option>
                        </select>
                        <button type="button" onClick={() => releaseResults(item)} className="ls-btn-secondary px-3 py-1 text-xs">
                          <Send className="h-3.5 w-3.5" /> {item.resultsReleased ? 'Hide results' : 'Release results'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={page} pageSize={size} total={total} onPageChange={(next) => { setPage(next); load(next); }} />
        </div>
      )}
    </div>
  );
}
