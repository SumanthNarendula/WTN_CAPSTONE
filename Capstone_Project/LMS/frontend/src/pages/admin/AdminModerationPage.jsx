import React, { useEffect, useState } from 'react';
import api, { extractError } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { PageHeader, Badge, LoadingSpinner } from '../../components/common/UI';

export default function AdminModerationPage() {
  const [reports, setReports] = useState([]);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  const load = async () => {
    setLoading(true);
    try {
      const [rRes, lRes] = await Promise.all([
        api.get('/forum/reports'),
        api.get('/admin/audit-logs'),
      ]);
      setReports(rRes.data.data || []);
      setLogs(lRes.data?.data?.items || []);
    } catch (err) {
      toast.error(extractError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const act = async (id, status) => {
    try {
      await api.patch(`/forum/reports/${id}`, { status });
      toast.success('Report moderated');
      load();
    } catch (err) {
      toast.error(extractError(err));
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <PageHeader title="Moderation & Audit Logs" subtitle="Review reported forum content and track critical administrative actions." />

      <div className="ls-card p-5 space-y-3">
        <h2 className="text-base font-bold">Forum Reports</h2>
        {reports.length === 0 ? (
          <p className="text-sm text-slate-500">No reports submitted.</p>
        ) : (
          reports.map((r) => (
            <div key={r.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-100 p-3.5 dark:border-slate-800">
              <div>
                <p className="text-sm font-semibold">{r.reason}</p>
                <p className="text-xs text-slate-500">{r.targetType} • Target: {r.targetId}</p>
              </div>
              <div className="flex items-center gap-2">
                <Badge tone={r.status === 'OPEN' ? 'rose' : 'emerald'}>{r.status}</Badge>
                {r.status === 'OPEN' && (
                  <>
                    <button onClick={() => act(r.id, 'RESOLVED_HIDDEN')} className="ls-btn-primary py-1 px-2.5 text-xs">Hide Content</button>
                    <button onClick={() => act(r.id, 'DISMISSED')} className="ls-btn-secondary py-1 px-2.5 text-xs">Dismiss</button>
                  </>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      <div className="ls-card overflow-x-auto">
        <div className="border-b border-slate-100 p-5 dark:border-slate-800">
          <h2 className="text-base font-bold">Recent Audit Logs</h2>
        </div>
        <table className="w-full text-left text-xs">
          <thead className="border-b border-slate-100 uppercase text-slate-500 dark:border-slate-800">
            <tr>
              <th className="px-5 py-3">Action</th>
              <th className="px-5 py-3">Actor</th>
              <th className="px-5 py-3">Summary</th>
              <th className="px-5 py-3">Time</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {logs.map((l) => (
              <tr key={l.id}>
                <td className="px-5 py-3 font-mono font-semibold">{l.action}</td>
                <td className="px-5 py-3">{l.actorEmail} ({l.actorRole})</td>
                <td className="px-5 py-3">{l.summary}</td>
                <td className="px-5 py-3 text-slate-500">{l.createdAt ? new Date(l.createdAt).toLocaleString() : '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
