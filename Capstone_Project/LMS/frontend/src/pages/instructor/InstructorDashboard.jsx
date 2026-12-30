import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Users, ClipboardCheck, TrendingUp } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import api, { extractError } from '../../services/api';
import { StatCard, PageHeader, Badge, LoadingSpinner } from '../../components/common/UI';

export default function InstructorDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/analytics/instructor')
      .then((res) => setData(res.data.data))
      .catch((err) => setError(extractError(err)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner label="Loading instructor analytics..." />;
  if (error) return <div className="ls-card p-6 text-rose-600">{error}</div>;

  const stats = data?.courseStats || [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Instructor Dashboard"
        subtitle="Monitor assigned courses, student completion, attendance sessions, and examinations."
        action={<Link to="/instructor/courses" className="ls-btn-primary">Manage Courses</Link>}
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="My Courses" value={data?.totalCourses ?? 0} icon={BookOpen} accent="brand" />
        <StatCard label="Total Enrollments" value={data?.totalEnrollments ?? 0} icon={Users} accent="emerald" />
        <StatCard label="Avg Completion" value={`${data?.averageCompletionPercent ?? 0}%`} icon={TrendingUp} accent="sky" />
        <StatCard label="Examinations" value={data?.totalExams ?? 0} icon={ClipboardCheck} accent="amber" />
      </div>

      <div className="ls-card p-5">
        <h2 className="mb-4 text-base font-bold">Course Enrollment & Completion</h2>
        {stats.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-500">Create your first course to view analytics here.</p>
        ) : (
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="title" tick={{ fontSize: 11 }} />
                  <YAxis domain={[0, 100]} />
                  <Tooltip />
                  <Bar dataKey="avgCompletion" name="Avg Completion %" fill="#4f46e5" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-2.5">
              {stats.map((c) => (
                <div key={c.courseId} className="flex items-center justify-between rounded-xl border border-slate-100 p-3 dark:border-slate-800">
                  <div>
                    <p className="text-sm font-semibold">{c.title}</p>
                    <p className="text-xs text-slate-500">{c.enrolledCount} students • {c.attendanceSessions} sessions</p>
                  </div>
                  <Badge tone={c.status === 'PUBLISHED' ? 'emerald' : 'amber'}>{c.status}</Badge>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
