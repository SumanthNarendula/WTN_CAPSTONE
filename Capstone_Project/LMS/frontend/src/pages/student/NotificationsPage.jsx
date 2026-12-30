import React, { useEffect, useState } from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import api, { extractError } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { PageHeader, Badge, LoadingSpinner } from '../../components/common/UI';

export default function NotificationsPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get('/notifications');
      setItems(res.data?.data?.items || []);
    } catch (err) {
      toast.error(extractError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const markAll = async () => {
    await api.post('/notifications/read-all');
    toast.success('All marked as read');
    load();
  };

  if (loading) return <LoadingSpinner label="Loading notifications..." />;

  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader
        title="Notifications"
        subtitle="Alerts about enrollments, examinations, results, and forum activity."
        action={
          items.length > 0 && (
            <button onClick={markAll} className="ls-btn-secondary">
              <CheckCheck className="h-4 w-4" /> Mark All Read
            </button>
          )
        }
      />

      <div className="space-y-2.5">
        {items.length === 0 ? (
          <div className="ls-card p-10 text-center text-sm text-slate-500">
            <Bell className="mx-auto mb-2 h-8 w-8 text-slate-300" />
            You're all caught up!
          </div>
        ) : (
          items.map((n) => (
            <div key={n.id} className={`ls-card p-4 ${n.read ? 'opacity-70' : 'border-brand-200 dark:border-brand-800'}`}>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-bold">{n.title}</p>
                  <p className="mt-0.5 text-xs text-slate-500">{n.message}</p>
                </div>
                <Badge tone={n.read ? 'slate' : 'brand'}>{n.type}</Badge>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
