import React, { useEffect, useState } from 'react';
import { Building2, Pencil, Plus, ToggleLeft } from 'lucide-react';
import api, { extractError } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import {
  PageHeader, Badge, Modal, LoadingSpinner, EmptyState,
} from '../../components/common/UI';
import { SearchInput, Pagination, ErrorState } from '../../components/admin/AdminQuery';

const emptyForm = { code: '', name: '', description: '', active: true };

export default function AdminDepartmentsPage() {
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(10);
  const [total, setTotal] = useState(0);
  const [q, setQ] = useState('');
  const [active, setActive] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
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
        active: overrides.active !== undefined ? overrides.active : (active || undefined),
      };
      const res = await api.get('/admin/departments', { params: cleanParams(params) });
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

  useEffect(() => { load(); }, []);

  const applySearch = (event) => {
    event.preventDefault();
    setPage(0);
    load(0, { q });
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
      description: item.description || '',
      active: item.active,
    });
    setOpen(true);
  };

  const save = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form, active: form.active };
      if (editingId) await api.put(`/admin/departments/${editingId}`, payload);
      else await api.post('/admin/departments', payload);
      toast.success(editingId ? 'Department updated' : 'Department created');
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

  const toggleActive = async (item) => {
    try {
      await api.patch(`/admin/departments/${item.id}/active`, { active: !item.active });
      toast.success(`Department ${item.active ? 'deactivated' : 'activated'}`);
      load(page);
    } catch (err) {
      toast.error(extractError(err));
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Department Management"
        subtitle="Create academic departments, edit details and keep them active for students, instructors and batches."
        action={<button type="button" onClick={openCreate} className="ls-btn-primary"><Plus className="h-4 w-4" /> New Department</button>}
      />

      <form onSubmit={applySearch} className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <SearchInput value={q} onChange={setQ} placeholder="Search departments by name or code..." />
        <div className="flex gap-2">
          <button type="submit" className="ls-btn-primary">Search</button>
          <button type="button" className="ls-btn-secondary" onClick={() => { setQ(''); setActive(''); setPage(0); load(0, { q: '', active: '' }); }}>
            Reset
          </button>
        </div>
        <select value={active} onChange={(event) => changeActiveFilter(event.target.value)} className="ls-input w-44" aria-label="Filter by status">
          <option value="">All statuses</option>
          <option value="true">Active</option>
          <option value="false">Inactive</option>
        </select>
      </form>

      {loading ? (
        <LoadingSpinner label="Loading departments..." />
      ) : error ? (
        <ErrorState message={error} onRetry={() => load(page)} />
      ) : items.length === 0 ? (
        <EmptyState
          icon={Building2}
          title="No departments found"
          description={q || active ? 'Try a different search or clear the filters.' : 'Create your first department to organise courses and batches.'}
          action={<button type="button" onClick={openCreate} className="ls-btn-primary"><Plus className="h-4 w-4" /> New Department</button>}
        />
      ) : (
        <div className="ls-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead className="border-b border-slate-100 bg-slate-50 text-xs uppercase tracking-wide text-slate-500 dark:border-slate-800 dark:bg-slate-900/50">
                <tr>
                  <th className="px-5 py-3">Department</th>
                  <th className="px-5 py-3">Head</th>
                  <th className="px-5 py-3">People / batches</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {items.map((item) => (
                  <tr key={item.id} className="transition hover:bg-slate-50 dark:hover:bg-slate-900/50">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="grid h-9 w-9 place-items-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">
                          <Building2 className="h-4 w-4" />
                        </div>
                        <div>
                          <p className="font-semibold text-slate-900 dark:text-white">{item.name}</p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {item.code} {item.description ? `• ${item.description}` : ''}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-sm text-slate-600 dark:text-slate-300">
                      {item.headName || <span className="text-slate-400">Not assigned</span>}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-600 dark:text-slate-300">
                      {item.studentCount || 0} students • {item.instructorCount || 0} instructors
                      <br />
                      <span className="text-slate-400">{item.batchCount || 0} batches</span>
                    </td>
                    <td className="px-5 py-3.5">
                      <Badge tone={item.active ? 'emerald' : 'rose'}>{item.active ? 'Active' : 'Inactive'}</Badge>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex justify-end gap-2">
                        <button type="button" onClick={() => openEdit(item)} className="ls-btn-secondary px-3 py-1.5 text-xs">
                          <Pencil className="h-3.5 w-3.5" /> Edit
                        </button>
                        <button type="button" onClick={() => toggleActive(item)} className="ls-btn-secondary px-3 py-1.5 text-xs">
                          <ToggleLeft className="h-3.5 w-3.5" /> {item.active ? 'Deactivate' : 'Activate'}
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

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={editingId ? 'Edit Department' : 'Create Department'}
      >
        <form onSubmit={save} className="space-y-3.5">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="ls-label">Code *</label>
              <input required maxLength={32} value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} className="ls-input" placeholder="CSE" />
            </div>
            <div>
              <label className="ls-label">Name *</label>
              <input required maxLength={120} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="ls-input" placeholder="Computer Science & Engineering" />
            </div>
          </div>
          <div>
            <label className="ls-label">Description</label>
            <textarea rows={3} maxLength={1000} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="ls-input" placeholder="Optional description..." />
          </div>
          <label className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
            <input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500" />
            Active
          </label>
          <button type="submit" disabled={saving} className="ls-btn-primary w-full py-3">
            {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Create Department'}
          </button>
        </form>
      </Modal>
    </div>
  );
}
