import React, { useEffect, useState } from 'react';
import { Users as UsersIcon, Pencil, Plus, Search, CheckSquare, X } from 'lucide-react';
import api, { extractError } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import {
  PageHeader, Badge, Modal, LoadingSpinner, EmptyState,
} from '../../components/common/UI';
import { SearchInput, Pagination, ErrorState } from '../../components/admin/AdminQuery';

const emptyForm = {
  code: '', name: '', departmentId: '', academicYear: '', instructorId: '', capacity: 60, active: true,
};

export default function AdminBatchesPage() {
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(10);
  const [total, setTotal] = useState(0);
  const [q, setQ] = useState('');
  const [departmentId, setDepartmentId] = useState('');
  const [active, setActive] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [departments, setDepartments] = useState([]);
  const [instructors, setInstructors] = useState([]);

  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const [studentsOpen, setStudentsOpen] = useState(false);
  const [studentsBatch, setStudentsBatch] = useState(null);
  const [studentOptions, setStudentOptions] = useState([]);
  const [studentTotal, setStudentTotal] = useState(0);
  const [studentPage, setStudentPage] = useState(0);
  const [studentQ, setStudentQ] = useState('');
  const [selectedStudents, setSelectedStudents] = useState([]);
  const [studentsLoading, setStudentsLoading] = useState(false);
  const [studentsError, setStudentsError] = useState('');
  const [savingStudents, setSavingStudents] = useState(false);

  const toast = useToast();

  const cleanParams = (params) => Object.fromEntries(Object.entries(params).filter(([, value]) => value !== undefined && value !== ''));

  const load = async (pageOverride = page, overrides = {}) => {
    setLoading(true);
    setError('');
    try {
      const params = {
        page: pageOverride,
        size,
        q: overrides.q !== undefined ? overrides.q : (q || undefined),
        departmentId: overrides.departmentId !== undefined ? overrides.departmentId : (departmentId || undefined),
        active: overrides.active !== undefined ? overrides.active : (active || undefined),
      };
      const res = await api.get('/admin/batches', { params: cleanParams(params) });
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

  const loadMeta = async () => {
    try {
      const [deptRes, userRes] = await Promise.all([
        api.get('/admin/departments', { params: { page: 0, size: 100 } }),
        api.get('/admin/users', { params: { role: 'INSTRUCTOR', page: 0, size: 100 } }),
      ]);
      setDepartments(deptRes.data?.data?.items || []);
      setInstructors(userRes.data?.data?.items || []);
    } catch (err) {
      toast.error(extractError(err));
    }
  };

  const loadStudentOptions = async (pageOverride = studentPage, overrides = {}) => {
    setStudentsLoading(true);
    setStudentsError('');
    try {
      const res = await api.get('/admin/batches/students', {
        params: {
          page: pageOverride,
          size: 50,
          q: overrides.q !== undefined ? overrides.q : (studentQ || undefined),
        },
      });
      const data = res.data?.data;
      setStudentOptions(data?.items || []);
      setStudentTotal(data?.totalElements || 0);
      setStudentPage(data?.page ?? pageOverride);
    } catch (err) {
      setStudentsError(extractError(err));
    } finally {
      setStudentsLoading(false);
    }
  };

  useEffect(() => { load(); loadMeta(); }, []);

  const applySearch = (event) => {
    event.preventDefault();
    setPage(0);
    load(0, { q });
  };

  const changeDepartmentFilter = (next) => {
    setDepartmentId(next);
    setPage(0);
    load(0, { departmentId: next });
  };

  const changeActiveFilter = (next) => {
    setActive(next);
    setPage(0);
    load(0, { active: next });
  };

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyForm);
    setOpen(true);
  };

  const openEdit = (item) => {
    setEditingId(item.id);
    setForm({
      code: item.code || '',
      name: item.name || '',
      departmentId: item.departmentId || '',
      academicYear: item.academicYear || '',
      instructorId: item.instructorId || '',
      capacity: item.capacity || 60,
      active: item.active,
    });
    setOpen(true);
  };

  const save = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      if (editingId) await api.put(`/admin/batches/${editingId}`, form);
      else await api.post('/admin/batches', form);
      toast.success(editingId ? 'Batch updated' : 'Batch created');
      setOpen(false);
      setEditingId(null);
      setForm(emptyForm);
      load(page);
    } catch (err) {
      toast.error(extractError(err));
    } finally {
      setSaving(false);
    }
  };

  const openStudents = async (item) => {
    setStudentsBatch(item);
    setSelectedStudents(item.studentIds || (item.students || []).map((student) => student.id));
    setStudentQ('');
    setStudentPage(0);
    setStudentsOpen(true);
    await loadStudentOptions(0, { q: '' });
  };

  const searchStudents = (event) => {
    event.preventDefault();
    setStudentPage(0);
    loadStudentOptions(0, { q: studentQ });
  };

  const toggleStudent = (id) => {
    setSelectedStudents((current) => current.includes(id)
      ? current.filter((studentId) => studentId !== id)
      : [...current, id]);
  };

  const saveStudents = async () => {
    if (!studentsBatch) return;
    setSavingStudents(true);
    try {
      await api.put(`/admin/batches/${studentsBatch.id}/students`, { studentIds: selectedStudents });
      toast.success('Batch students updated');
      setStudentsOpen(false);
      setStudentsBatch(null);
      load(page);
    } catch (err) {
      toast.error(extractError(err));
    } finally {
      setSavingStudents(false);
    }
  };

  const toggleActive = async (item) => {
    try {
      await api.patch(`/admin/batches/${item.id}/active`, { active: !item.active });
      toast.success(`Batch ${item.active ? 'deactivated' : 'activated'}`);
      load(page);
    } catch (err) {
      toast.error(extractError(err));
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Batch Management"
        subtitle="Create academic batches, assign students, and keep each cohort ready for courses and exams."
        action={<button type="button" onClick={openCreate} className="ls-btn-primary"><Plus className="h-4 w-4" /> New Batch</button>}
      />

      <form onSubmit={applySearch} className="flex flex-col gap-3 xl:flex-row xl:items-center">
        <SearchInput value={q} onChange={setQ} placeholder="Search batches by name or code..." />
        <select value={departmentId} onChange={(event) => changeDepartmentFilter(event.target.value)} className="ls-input w-56" aria-label="Filter by department">
          <option value="">All departments</option>
          {departments.map((department) => (
            <option key={department.id} value={department.id}>{department.name}</option>
          ))}
        </select>
        <select value={active} onChange={(event) => changeActiveFilter(event.target.value)} className="ls-input w-44" aria-label="Filter by status">
          <option value="">All statuses</option>
          <option value="true">Active</option>
          <option value="false">Inactive</option>
        </select>
        <div className="flex gap-2">
          <button type="submit" className="ls-btn-primary">Search</button>
          <button type="button" className="ls-btn-secondary" onClick={() => { setQ(''); setDepartmentId(''); setActive(''); setPage(0); load(0, { q: '', departmentId: '', active: '' }); }}>
            Reset
          </button>
        </div>
      </form>

      {loading ? (
        <LoadingSpinner label="Loading batches..." />
      ) : error ? (
        <ErrorState message={error} onRetry={() => load(page)} />
      ) : items.length === 0 ? (
        <EmptyState
          icon={UsersIcon}
          title="No batches found"
          description={q || departmentId || active ? 'Try a different search or filter.' : 'Create a batch and assign students to get started.'}
          action={<button type="button" onClick={openCreate} className="ls-btn-primary"><Plus className="h-4 w-4" /> New Batch</button>}
        />
      ) : (
        <div className="ls-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1000px] text-left text-sm">
              <thead className="border-b border-slate-100 bg-slate-50 text-xs uppercase tracking-wide text-slate-500 dark:border-slate-800 dark:bg-slate-900/50">
                <tr>
                  <th className="px-5 py-3">Batch</th>
                  <th className="px-5 py-3">Department</th>
                  <th className="px-5 py-3">Year / instructor</th>
                  <th className="px-5 py-3">Students</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {items.map((item) => {
                  const used = item.studentCount ?? item.students?.length ?? 0;
                  const seats = item.availableSeats ?? Math.max(0, (item.capacity || 0) - used);
                  return (
                    <tr key={item.id} className="transition hover:bg-slate-50 dark:hover:bg-slate-900/50">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="grid h-9 w-9 place-items-center rounded-xl bg-violet-50 text-violet-600 dark:bg-violet-500/15 dark:text-violet-400">
                            <UsersIcon className="h-4 w-4" />
                          </div>
                          <div>
                            <p className="font-semibold text-slate-900 dark:text-white">{item.name}</p>
                            <p className="text-xs text-slate-500 dark:text-slate-400">{item.code}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-sm text-slate-600 dark:text-slate-300">{item.departmentName || '—'}</td>
                      <td className="px-5 py-3.5 text-sm text-slate-600 dark:text-slate-300">
                        {item.academicYear || '—'}
                        <br />
                        <span className="text-xs text-slate-400">{item.instructorName || 'No instructor'}</span>
                      </td>
                      <td className="px-5 py-3.5">
                        <p className="font-medium text-slate-800 dark:text-slate-100">{used} / {item.capacity || 0}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">{seats} seats available</p>
                      </td>
                      <td className="px-5 py-3.5">
                        <Badge tone={item.active ? 'emerald' : 'rose'}>{item.active ? 'Active' : 'Inactive'}</Badge>
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex justify-end gap-2">
                          <button type="button" onClick={() => openStudents(item)} className="ls-btn-secondary px-3 py-1.5 text-xs">
                            <CheckSquare className="h-3.5 w-3.5" /> Students
                          </button>
                          <button type="button" onClick={() => openEdit(item)} className="ls-btn-secondary px-3 py-1.5 text-xs">
                            <Pencil className="h-3.5 w-3.5" /> Edit
                          </button>
                          <button type="button" onClick={() => toggleActive(item)} className="ls-btn-secondary px-3 py-1.5 text-xs">
                            {item.active ? 'Deactivate' : 'Activate'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <Pagination page={page} pageSize={size} total={total} onPageChange={(next) => { setPage(next); load(next); }} />
        </div>
      )}

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={editingId ? 'Edit Batch' : 'Create Batch'}
      >
        <form onSubmit={save} className="space-y-3.5">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="ls-label">Code *</label>
              <input required value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} className="ls-input" placeholder="CSE-2026" />
            </div>
            <div>
              <label className="ls-label">Name *</label>
              <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="ls-input" placeholder="CSE Batch A" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="ls-label">Department</label>
              <select value={form.departmentId} onChange={(e) => setForm({ ...form, departmentId: e.target.value })} className="ls-input">
                <option value="">No department</option>
                {departments.map((department) => (
                  <option key={department.id} value={department.id}>{department.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="ls-label">Academic year</label>
              <input value={form.academicYear} onChange={(e) => setForm({ ...form, academicYear: e.target.value })} className="ls-input" placeholder="2026-27" />
            </div>
          </div>
          <div>
            <label className="ls-label">Instructor</label>
            <select value={form.instructorId} onChange={(e) => setForm({ ...form, instructorId: e.target.value })} className="ls-input">
              <option value="">No instructor</option>
              {instructors.map((instructor) => (
                <option key={instructor.id} value={instructor.id}>{instructor.fullName}</option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="ls-label">Capacity</label>
              <input type="number" min={1} max={1000} value={form.capacity} onChange={(e) => setForm({ ...form, capacity: Number(e.target.value) })} className="ls-input" />
            </div>
            <label className="flex items-center gap-2 self-end pb-2 text-sm text-slate-600 dark:text-slate-300">
              <input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500" />
              Active
            </label>
          </div>
          <button type="submit" disabled={saving} className="ls-btn-primary w-full py-3">
            {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Create Batch'}
          </button>
        </form>
      </Modal>

      <Modal
        open={studentsOpen}
        onClose={() => setStudentsOpen(false)}
        title={`Assign Students — ${studentsBatch?.name || 'Batch'}`}
        maxWidth="max-w-2xl"
      >
        <div className="space-y-3.5">
          <form onSubmit={searchStudents} className="flex gap-2">
            <SearchInput value={studentQ} onChange={setStudentQ} placeholder="Search students by name or email..." />
            <button type="submit" className="ls-btn-secondary shrink-0"><Search className="h-4 w-4" /></button>
          </form>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {selectedStudents.length} selected · changes replace the current batch roster.
          </p>
          {studentsError ? (
            <ErrorState message={studentsError} onRetry={() => loadStudentOptions(studentPage, { q: studentQ })} />
          ) : studentsLoading ? (
            <LoadingSpinner label="Loading students..." />
          ) : studentOptions.length === 0 ? (
            <EmptyState title="No students found" description="Try a different search." />
          ) : (
            <div className="max-h-80 overflow-y-auto rounded-xl border border-slate-200 dark:border-slate-800">
              {studentOptions.map((student) => (
                <label key={student.id} className="flex cursor-pointer items-center gap-3 border-b border-slate-100 px-4 py-2.5 text-sm hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-900">
                  <input
                    type="checkbox"
                    checked={selectedStudents.includes(student.id)}
                    onChange={() => toggleStudent(student.id)}
                    className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block font-medium text-slate-900 dark:text-white">{student.fullName}</span>
                    <span className="block truncate text-xs text-slate-500 dark:text-slate-400">{student.email}</span>
                  </span>
                  {selectedStudents.includes(student.id) && <X className="h-4 w-4 text-brand-600" />}
                </label>
              ))}
            </div>
          )}
          {studentTotal > 50 && (
            <div className="flex items-center justify-between gap-2">
              <button type="button" className="ls-btn-secondary px-3 py-1.5 text-xs" disabled={studentPage <= 0} onClick={() => loadStudentOptions(studentPage - 1, { q: studentQ })}>Previous</button>
              <span className="text-xs text-slate-500">Students page {studentPage + 1}</span>
              <button type="button" className="ls-btn-secondary px-3 py-1.5 text-xs" disabled={studentPage + 1 >= Math.ceil(studentTotal / 50)} onClick={() => loadStudentOptions(studentPage + 1, { q: studentQ })}>Next</button>
            </div>
          )}
          <button type="button" onClick={saveStudents} disabled={savingStudents} className="ls-btn-primary w-full py-3">
            {savingStudents ? 'Saving...' : 'Save Students'}
          </button>
        </div>
      </Modal>
    </div>
  );
}
