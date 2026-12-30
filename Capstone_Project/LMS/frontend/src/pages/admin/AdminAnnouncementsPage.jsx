import React, { useEffect, useState } from 'react';
import { Megaphone, Pencil, Plus, Send, Trash2 } from 'lucide-react';
import api, { extractError } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import {
  PageHeader, Badge, Modal, LoadingSpinner, EmptyState,
} from '../../components/common/UI';
import { SearchInput, Pagination, ErrorState } from '../../components/admin/AdminQuery';

const emptyForm = { title: '', message: '', audience: 'ALL', courseId: '', published: true };

const audienceLabel = (audience) => ({
  ALL: 'All users',
  STUDENT: 'Students',
  INSTRUCTOR: 'Instructors',
}[audience] || audience);

export default function AdminAnnouncementsPage() {
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(10);
  const [total, setTotal] = useState(0);
  const [q, setQ] = useState('');
  const [audience, setAudience] = useState('');
  const [courseId, setCourseId] = useState('');
  const [published, setPublished] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [courses, setCourses] = useState([]);

  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const toast = useToast();

  const cleanParams = (params) => Object.fromEntries(Object.entries(params).filter(([, value]) => value !== undefined && value !== ''));

  const load = async (pageOverride = page, overrides = {}) => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/admin/announcements', {
        params: cleanParams({
          page: pageOverride,
          size,
          q: overrides.q !== undefined ? overrides.q : (q || undefined),
          audience: overrides.audience !== undefined ? overrides.audience : (audience || undefined),
          courseId: overrides.courseId !== undefined ? overrides.courseId : (courseId || undefined),
          published: overrides.published !== undefined ? overrides.published : (published || undefined),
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

  const resetFilters = () => {
    setQ('');
    setAudience('');
    setCourseId('');
    setPublished('');
    setPage(0);
    load(0, { q: '', audience: '', courseId: '', published: '' });
  };

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyForm);
    setOpen(true);
  };

  const openEdit = (item) => {
    setEditingId(item.id);
    setForm({
      title: item.title || '',
      message: item.message || '',
      audience: item.audience || 'ALL',
      courseId: item.courseId || '',
      published: item.published,
    });
    setOpen(true);
  };

  const save = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      const payload = {
        title: form.title,
        message: form.message,
        audience: form.audience,
        courseId: form.courseId || null,
        published: form.published,
      };
      if (editingId) await api.put(`/admin/announcements/${editingId}`, payload);
      else await api.post('/admin/announcements', payload);
      toast.success(editingId ? 'Announcement updated' : 'Announcement created');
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

  const togglePublish = async (item) => {
    try {
      await api.patch(`/admin/announcements/${item.id}/publish`, { published: !item.published });
      toast.success(item.published ? 'Announcement unpublished' : 'Announcement published');
      load(page);
    } catch (err) {
      toast.error(extractError(err));
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/admin/announcements/${deleteTarget.id}`);
      toast.success('Announcement deleted');
      setDeleteTarget(null);
      load(page);
    } catch (err) {
      toast.error(extractError(err));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Announcement Management"
        subtitle="Publish notices for all users, students, instructors, or a specific course."
        action={<button type="button" onClick={openCreate} className="ls-btn-primary"><Plus className="h-4 w-4" /> New Announcement</button>}
      />

      <form onSubmit={applySearch} className="flex flex-col gap-3 xl:flex-row xl:items-center">
        <SearchInput value={q} onChange={setQ} placeholder="Search announcements by title or message..." />
        <select value={audience} onChange={(event) => { setAudience(event.target.value); setPage(0); load(0, { audience: event.target.value }); }} className="ls-input w-44" aria-label="Filter by audience">
          <option value="">All audiences</option>
          <option value="ALL">All users</option>
          <option value="STUDENT">Students</option>
          <option value="INSTRUCTOR">Instructors</option>
        </select>
        <select value={courseId} onChange={(event) => { setCourseId(event.target.value); setPage(0); load(0, { courseId: event.target.value }); }} className="ls-input min-w-56" aria-label="Filter by course">
          <option value="">All courses</option>
          {courses.map((course) => (
            <option key={course.id} value={course.id}>{course.title}</option>
          ))}
        </select>
        <select value={published} onChange={(event) => { setPublished(event.target.value); setPage(0); load(0, { published: event.target.value }); }} className="ls-input w-40" aria-label="Filter by publication status">
          <option value="">All statuses</option>
          <option value="true">Published</option>
          <option value="false">Draft</option>
        </select>
        <div className="flex gap-2">
          <button type="submit" className="ls-btn-primary">Search</button>
          <button type="button" className="ls-btn-secondary" onClick={resetFilters}>Reset</button>
        </div>
      </form>

      {loading ? (
        <LoadingSpinner label="Loading announcements..." />
      ) : error ? (
        <ErrorState message={error} onRetry={() => load(page)} />
      ) : items.length === 0 ? (
        <EmptyState
          icon={Megaphone}
          title="No announcements found"
          description={q || audience || courseId || published ? 'Try a different search or filter.' : 'Create your first announcement.'}
          action={<button type="button" onClick={openCreate} className="ls-btn-primary"><Plus className="h-4 w-4" /> New Announcement</button>}
        />
      ) : (
        <div className="ls-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1000px] text-left text-sm">
              <thead className="border-b border-slate-100 bg-slate-50 text-xs uppercase tracking-wide text-slate-500 dark:border-slate-800 dark:bg-slate-900/50">
                <tr>
                  <th className="px-5 py-3">Announcement</th>
                  <th className="px-5 py-3">Audience / course</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Author</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {items.map((item) => (
                  <tr key={item.id} className="transition hover:bg-slate-50 dark:hover:bg-slate-900/50">
                    <td className="px-5 py-3.5">
                      <div className="flex items-start gap-3">
                        <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">
                          <Megaphone className="h-4 w-4" />
                        </div>
                        <div>
                          <p className="font-semibold text-slate-900 dark:text-white">{item.title}</p>
                          <p className="mt-1 line-clamp-2 max-w-xl text-xs text-slate-500 dark:text-slate-400">{item.message}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <Badge tone="brand">{audienceLabel(item.audience)}</Badge>
                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{item.courseTitle || 'All courses'}</p>
                    </td>
                    <td className="px-5 py-3.5">
                      <Badge tone={item.published ? 'emerald' : 'amber'}>{item.published ? 'Published' : 'Draft'}</Badge>
                      {item.publishedAt && <p className="mt-1 text-xs text-slate-400">{new Date(item.publishedAt).toLocaleDateString()}</p>}
                    </td>
                    <td className="px-5 py-3.5 text-sm text-slate-600 dark:text-slate-300">{item.authorName || 'System'}</td>
                    <td className="px-5 py-3.5">
                      <div className="flex justify-end gap-2">
                        <button type="button" onClick={() => openEdit(item)} className="ls-btn-secondary px-3 py-1.5 text-xs">
                          <Pencil className="h-3.5 w-3.5" /> Edit
                        </button>
                        <button type="button" onClick={() => togglePublish(item)} className="ls-btn-secondary px-3 py-1.5 text-xs">
                          <Send className="h-3.5 w-3.5" /> {item.published ? 'Unpublish' : 'Publish'}
                        </button>
                        <button type="button" onClick={() => setDeleteTarget(item)} className="ls-btn-secondary px-3 py-1.5 text-xs text-rose-600 dark:text-rose-400">
                          <Trash2 className="h-3.5 w-3.5" /> Delete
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

      <Modal open={open} onClose={() => setOpen(false)} title={editingId ? 'Edit Announcement' : 'Create Announcement'}>
        <form onSubmit={save} className="space-y-3.5">
          <div>
            <label className="ls-label">Title *</label>
            <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="ls-input" placeholder="Important update" />
          </div>
          <div>
            <label className="ls-label">Message *</label>
            <textarea required rows={5} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className="ls-input" placeholder="Write the announcement..." />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="ls-label">Audience</label>
              <select value={form.audience} onChange={(e) => setForm({ ...form, audience: e.target.value })} className="ls-input">
                <option value="ALL">All users</option>
                <option value="STUDENT">Students</option>
                <option value="INSTRUCTOR">Instructors</option>
              </select>
            </div>
            <div>
              <label className="ls-label">Course (optional)</label>
              <select value={form.courseId} onChange={(e) => setForm({ ...form, courseId: e.target.value })} className="ls-input">
                <option value="">All courses</option>
                {courses.map((course) => (
                  <option key={course.id} value={course.id}>{course.title}</option>
                ))}
              </select>
            </div>
          </div>
          <label className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
            <input type="checkbox" checked={form.published} onChange={(e) => setForm({ ...form, published: e.target.checked })} className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500" />
            Publish immediately
          </label>
          <button type="submit" disabled={saving} className="ls-btn-primary w-full py-3">
            {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Create Announcement'}
          </button>
        </form>
      </Modal>

      <Modal open={Boolean(deleteTarget)} onClose={() => setDeleteTarget(null)} title="Delete Announcement">
        <div className="space-y-4">
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Delete <span className="font-semibold">{deleteTarget?.title}</span>? This cannot be undone.
          </p>
          <div className="flex gap-2">
            <button type="button" className="ls-btn-secondary flex-1" onClick={() => setDeleteTarget(null)}>Cancel</button>
            <button type="button" className="ls-btn-primary flex-1 bg-rose-600 hover:bg-rose-700" onClick={confirmDelete} disabled={deleting}>
              {deleting ? 'Deleting...' : 'Delete'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
