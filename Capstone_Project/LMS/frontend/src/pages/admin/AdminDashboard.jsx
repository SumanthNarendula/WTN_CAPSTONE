import React, { useEffect, useState } from 'react';
import { Users, BookOpen, ClipboardCheck, ShieldAlert } from 'lucide-react';
import { Link } from 'react-router-dom';
import api, { extractError } from '../../services/api';
import { StatCard, PageHeader, LoadingSpinner } from '../../components/common/UI';

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/analytics/admin')
      .then((res) => setData(res.data.data))
      .catch((err) => setError(extractError(err)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner label="Loading platform analytics..." />;
  if (error) return <div className="ls-card p-6 text-rose-600">{error}</div>;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Administrator Overview"
        subtitle="Platform-wide statistics, user roles, moderation queue, and audit governance."
        action={<Link to="/admin/users" className="ls-btn-primary">Manage Users</Link>}
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Users" value={data?.totalUsers ?? 0} hint={`${data?.totalStudents ?? 0} students • ${data?.totalInstructors ?? 0} instructors`} icon={Users} accent="brand" />
        <StatCard label="Courses" value={data?.totalCourses ?? 0} hint={`${data?.publishedCourses ?? 0} published`} icon={BookOpen} accent="emerald" />
        <StatCard label="Examinations" value={data?.totalExams ?? 0} icon={ClipboardCheck} accent="sky" />
        <StatCard label="Open Reports" value={data?.openModerationReports ?? 0} icon={ShieldAlert} accent="rose" />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Link to="/admin/users" className="ls-card p-5 transition hover:border-brand-300">
          <h3 className="font-bold">User & Role Management</h3>
          <p className="mt-1 text-xs text-slate-500">Assign permitted roles and activate/deactivate accounts.</p>
        </Link>
        <Link to="/admin/moderation" className="ls-card p-5 transition hover:border-brand-300">
          <h3 className="font-bold">Moderation & Audit Logs</h3>
          <p className="mt-1 text-xs text-slate-500">Review flagged forum content and inspect administrative audit trails.</p>
        </Link>
        <Link to="/admin/settings" className="ls-card p-5 transition hover:border-brand-300">
          <h3 className="font-bold">Platform Settings</h3>
          <p className="mt-1 text-xs text-slate-500">Configure registration rules, AI toggles, upload limits, and banners.</p>
        </Link>
      </div>
    </div>
  );
}
