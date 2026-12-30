import React, { useEffect, useState } from 'react';
import { LifeBuoy, Plus, Search, Send, UserRound } from 'lucide-react';
import api, { extractError } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import {
  PageHeader, Badge, Modal, LoadingSpinner, EmptyState,
} from '../../components/common/UI';
import { SearchInput, Pagination, ErrorState } from '../../components/admin/AdminQuery';

const statusTone = (status) => {
  if (status === 'OPEN') return 'amber';
  if (status === 'IN_PROGRESS') return 'brand';
  if (status === 'RESOLVED') return 'emerald';
  return 'slate';
};

const priorityTone = (priority) => {
  if (priority === 'URGENT') return 'rose';
  if (priority === 'HIGH') return 'amber';
  if (priority === 'MEDIUM') return 'sky';
  return 'slate';
};

export default function AdminSupportTicketsPage() {
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(10);
  const [total, setTotal] = useState(0);
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('');
  const [priority, setPriority] = useState('');
  const [assigneeId, setAssigneeId] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [users, setUsers] = useState([]);
  const [assignees, setAssignees] = useState([]);

  const [createOpen, setCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState({ subject: '', description: '', category: '', userId: '', priority: 'MEDIUM' });
  const [creating, setCreating] = useState(false);

  const [detailOpen, setDetailOpen] = useState(false);
  const [detail, setDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState('');
  const [statusValue, setStatusValue] = useState('');
  const [assigneeValue, setAssigneeValue] = useState('');
  const [reply, setReply] = useState('');
  const [savingDetail, setSavingDetail] = useState(false);

  const toast = useToast();

  const cleanParams = (params) => Object.fromEntries(Object.entries(params).filter(([, value]) => value !== undefined && value !== ''));

  const load = async (pageOverride = page, overrides = {}) => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/admin/support-tickets', {
        params: cleanParams({
          page: pageOverride,
          size,
          q: overrides.q !== undefined ? overrides.q : (q || undefined),
          status: overrides.status !== undefined ? overrides.status : (status || undefined),
          priority: overrides.priority !== undefined ? overrides.priority : (priority || undefined),
          assigneeId: overrides.assigneeId !== undefined ? overrides.assigneeId : (assigneeId || undefined),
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

  const loadMeta = async () => {
    try {
      const [ticketRes, userRes] = await Promise.all([
        api.get('/admin/support-tickets/assignees'),
        api.get('/admin/users', { params: { page: 0, size: 100 } }),
      ]);
      setAssignees(ticketRes.data?.data || []);
      setUsers(userRes.data?.data?.items || []);
    } catch (err) {
      toast.error(extractError(err));
    }
  };

  const openDetail = async (ticket) => {
    setDetailOpen(true);
    setDetail(ticket);
    setDetailLoading(true);
    setDetailError('');
    setStatusValue(ticket.status);
    setAssigneeValue(ticket.assigneeId || '');
    setReply('');
    try {
      const res = await api.get(`/admin/support-tickets/${ticket.id}`);
      setDetail(res.data?.data || ticket);
      setStatusValue(res.data?.data?.status || ticket.status);
      setAssigneeValue(res.data?.data?.assigneeId || '');
    } catch (err) {
      setDetailError(extractError(err));
    } finally {
      setDetailLoading(false);
    }
  };

  const closeDetail = () => {
    setDetailOpen(false);
    setDetail(null);
    setDetailError('');
    setReply('');
  };

  useEffect(() => { load(); loadMeta(); }, []);

  const applySearch = (event) => {
    event.preventDefault();
    setPage(0);
    load(0, { q });
  };

  const resetFilters = () => {
    setQ(''); setStatus(''); setPriority(''); setAssigneeId(''); setPage(0);
    load(0, { q: '', status: '', priority: '', assigneeId: '' });
  };

  const create = async (event) => {
    event.preventDefault();
    setCreating(true);
    try {
      await api.post('/admin/support-tickets', createForm);
      toast.success('Support ticket created');
      setCreateOpen(false);
      setCreateForm({ subject: '', description: '', category: '', userId: '', priority: 'MEDIUM' });
      load(page);
    } catch (err) {
      toast.error(extractError(err));
    } finally {
      setCreating(false);
    }
  };

  const saveDetail = async () => {
    if (!detail) return;
    setSavingDetail(true);
    try {
      await api.patch(`/admin/support-tickets/${detail.id}/status`, { status: statusValue });
      if (assigneeValue) await api.patch(`/admin/support-tickets/${detail.id}/assign`, { assigneeId: assigneeValue });
      const res = await api.get(`/admin/support-tickets/${detail.id}`);
      setDetail(res.data?.data || detail);
      setStatusValue(res.data?.data?.status || statusValue);
      setAssigneeValue(res.data?.data?.assigneeId || '');
      toast.success('Ticket updated');
    } catch (err) {
      toast.error(extractError(err));
    } finally {
      setSavingDetail(false);
    }
  };

  const submitReply = async () => {
    if (!detail || !reply.trim()) return;
    setSavingDetail(true);
    try {
      await api.post(`/admin/support-tickets/${detail.id}/reply`, { message: reply });
      setReply('');
      const res = await api.get(`/admin/support-tickets/${detail.id}`);
      setDetail(res.data?.data || detail);
      toast.success('Reply added');
    } catch (err) {
      toast.error(extractError(err));
    } finally {
      setSavingDetail(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Support Ticket Management"
        subtitle="Review complaints and requests, assign owners, update status, and reply to users."
        action={<button type="button" onClick={() => setCreateOpen(true)} className="ls-btn-primary"><Plus className="h-4 w-4" /> New Ticket</button>}
      />

      <form onSubmit={applySearch} className="flex flex-col gap-3 2xl:flex-row 2xl:items-center">
        <SearchInput value={q} onChange={setQ} placeholder="Search tickets by subject, description or requester..." />
        <select value={status} onChange={(event) => { setStatus(event.target.value); setPage(0); load(0, { status: event.target.value }); }} className="ls-input w-40" aria-label="Filter by status">
          <option value="">All statuses</option>
          <option value="OPEN">Open</option>
          <option value="IN_PROGRESS">In progress</option>
          <option value="RESOLVED">Resolved</option>
          <option value="CLOSED">Closed</option>
        </select>
        <select value={priority} onChange={(event) => { setPriority(event.target.value); setPage(0); load(0, { priority: event.target.value }); }} className="ls-input w-40" aria-label="Filter by priority">
          <option value="">All priorities</option>
          <option value="LOW">Low</option>
          <option value="MEDIUM">Medium</option>
          <option value="HIGH">High</option>
          <option value="URGENT">Urgent</option>
        </select>
        <select value={assigneeId} onChange={(event) => { setAssigneeId(event.target.value); setPage(0); load(0, { assigneeId: event.target.value }); }} className="ls-input min-w-52" aria-label="Filter by assignee">
          <option value="">All assignees</option>
          {assignees.map((assignee) => (
            <option key={assignee.id} value={assignee.id}>{assignee.name}</option>
          ))}
        </select>
        <div className="flex gap-2">
          <button type="submit" className="ls-btn-primary">Search</button>
          <button type="button" className="ls-btn-secondary" onClick={resetFilters}>Reset</button>
        </div>
      </form>

      {loading ? (
        <LoadingSpinner label="Loading support tickets..." />
      ) : error ? (
        <ErrorState message={error} onRetry={() => load(page)} />
      ) : items.length === 0 ? (
        <EmptyState
          icon={LifeBuoy}
          title="No support tickets found"
          description={q || status || priority || assigneeId ? 'Try a different search or filter.' : 'Create a ticket to start tracking support requests.'}
          action={<button type="button" onClick={() => setCreateOpen(true)} className="ls-btn-primary"><Plus className="h-4 w-4" /> New Ticket</button>}
        />
      ) : (
        <div className="ls-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1050px] text-left text-sm">
              <thead className="border-b border-slate-100 bg-slate-50 text-xs uppercase tracking-wide text-slate-500 dark:border-slate-800 dark:bg-slate-900/50">
                <tr>
                  <th className="px-5 py-3">Ticket</th>
                  <th className="px-5 py-3">Requester</th>
                  <th className="px-5 py-3">Priority</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Assignee</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {items.map((ticket) => (
                  <tr key={ticket.id} className="transition hover:bg-slate-50 dark:hover:bg-slate-900/50">
                    <td className="px-5 py-3.5">
                      <div className="flex items-start gap-3">
                        <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-sky-50 text-sky-600 dark:bg-sky-500/15 dark:text-sky-400">
                          <LifeBuoy className="h-4 w-4" />
                        </div>
                        <div>
                          <p className="font-semibold text-slate-900 dark:text-white">{ticket.ticketNumber}</p>
                          <p className="mt-1 line-clamp-2 max-w-xl text-xs text-slate-500 dark:text-slate-400">{ticket.subject}</p>
                          <p className="text-xs text-slate-400">{ticket.category || 'General'} • {new Date(ticket.createdAt).toLocaleDateString()}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-slate-800 dark:text-slate-100">{ticket.userName}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{ticket.userEmail}</p>
                    </td>
                    <td className="px-5 py-3.5"><Badge tone={priorityTone(ticket.priority)}>{ticket.priority}</Badge></td>
                    <td className="px-5 py-3.5"><Badge tone={statusTone(ticket.status)}>{ticket.status.replaceAll('_', ' ')}</Badge></td>
                    <td className="px-5 py-3.5 text-sm text-slate-600 dark:text-slate-300">{ticket.assigneeName || <span className="text-slate-400">Unassigned</span>}</td>
                    <td className="px-5 py-3.5 text-right">
                      <button type="button" onClick={() => openDetail(ticket)} className="ls-btn-secondary px-3 py-1.5 text-xs">
                        <UserRound className="h-3.5 w-3.5" /> Open
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={page} pageSize={size} total={total} onPageChange={(next) => { setPage(next); load(next); }} />
        </div>
      )}

      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Create Support Ticket">
        <form onSubmit={create} className="space-y-3.5">
          <div>
            <label className="ls-label">Subject *</label>
            <input required value={createForm.subject} onChange={(e) => setCreateForm({ ...createForm, subject: e.target.value })} className="ls-input" placeholder="Short summary" />
          </div>
          <div>
            <label className="ls-label">Description *</label>
            <textarea required rows={4} value={createForm.description} onChange={(e) => setCreateForm({ ...createForm, description: e.target.value })} className="ls-input" placeholder="Describe the issue or request" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="ls-label">Category</label>
              <input value={createForm.category} onChange={(e) => setCreateForm({ ...createForm, category: e.target.value })} className="ls-input" placeholder="Academic, Technical, Billing" />
            </div>
            <div>
              <label className="ls-label">Priority</label>
              <select value={createForm.priority} onChange={(e) => setCreateForm({ ...createForm, priority: e.target.value })} className="ls-input">
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
                <option value="URGENT">Urgent</option>
              </select>
            </div>
          </div>
          <div>
            <label className="ls-label">Requester</label>
            <select value={createForm.userId} onChange={(e) => setCreateForm({ ...createForm, userId: e.target.value })} className="ls-input">
              <option value="">Current user</option>
              {users.map((user) => (
                <option key={user.id} value={user.id}>{user.fullName} — {user.email}</option>
              ))}
            </select>
          </div>
          <button type="submit" disabled={creating} className="ls-btn-primary w-full py-3">
            {creating ? 'Creating...' : 'Create Ticket'}
          </button>
        </form>
      </Modal>

      <Modal open={detailOpen} onClose={closeDetail} title={`Ticket ${detail?.ticketNumber || ''}`} maxWidth="max-w-2xl">
        {detailLoading ? (
          <LoadingSpinner label="Loading ticket..." />
        ) : detailError ? (
          <ErrorState message={detailError} onRetry={() => openDetail(detail)} />
        ) : detail ? (
          <div className="space-y-4">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone={priorityTone(detail.priority)}>{detail.priority}</Badge>
                <Badge tone={statusTone(detail.status)}>{detail.status.replaceAll('_', ' ')}</Badge>
              </div>
              <h3 className="mt-2 text-base font-bold text-slate-900 dark:text-white">{detail.subject}</h3>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {detail.userName} • {detail.userEmail} • {new Date(detail.createdAt).toLocaleString()}
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 p-4 text-sm leading-relaxed text-slate-700 dark:bg-slate-900 dark:text-slate-300">
              {detail.description}
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="ls-label">Status</label>
                <select value={statusValue} onChange={(e) => setStatusValue(e.target.value)} className="ls-input">
                  <option value="OPEN">Open</option>
                  <option value="IN_PROGRESS">In progress</option>
                  <option value="RESOLVED">Resolved</option>
                  <option value="CLOSED">Closed</option>
                </select>
              </div>
              <div>
                <label className="ls-label">Assignee</label>
                <select value={assigneeValue} onChange={(e) => setAssigneeValue(e.target.value)} className="ls-input">
                  <option value="">Unassigned</option>
                  {assignees.map((assignee) => (
                    <option key={assignee.id} value={assignee.id}>{assignee.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <button type="button" onClick={saveDetail} disabled={savingDetail} className="ls-btn-primary w-full py-2.5">
              {savingDetail ? 'Saving...' : 'Update Status & Assignee'}
            </button>

            <div className="border-t border-slate-100 pt-4 dark:border-slate-800">
              <h4 className="text-sm font-semibold text-slate-900 dark:text-white">Conversation</h4>
              <div className="mt-2 max-h-64 space-y-2 overflow-y-auto">
                {(detail.replies || []).length === 0 ? (
                  <p className="text-xs text-slate-500 dark:text-slate-400">No replies yet.</p>
                ) : (
                  detail.replies.map((replyItem) => (
                    <div key={replyItem.id} className="rounded-xl border border-slate-200 p-3 text-sm dark:border-slate-800">
                      <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                        {replyItem.authorName} <span className="font-normal text-slate-400">• {replyItem.authorRole}</span>
                      </p>
                      <p className="mt-1 whitespace-pre-wrap text-slate-600 dark:text-slate-300">{replyItem.message}</p>
                      <p className="mt-1 text-xs text-slate-400">{new Date(replyItem.createdAt).toLocaleString()}</p>
                    </div>
                  ))
                )}
              </div>
              <div className="mt-3 flex gap-2">
                <input
                  value={reply}
                  onChange={(event) => setReply(event.target.value)}
                  placeholder="Write a reply..."
                  className="ls-input flex-1"
                />
                <button type="button" onClick={submitReply} disabled={savingDetail || !reply.trim()} className="ls-btn-primary shrink-0">
                  <Send className="h-4 w-4" /> Reply
                </button>
              </div>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
