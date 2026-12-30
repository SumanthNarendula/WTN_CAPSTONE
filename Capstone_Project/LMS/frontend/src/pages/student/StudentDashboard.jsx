import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  ClipboardCheck,
  CalendarCheck,
  Briefcase,
  Sparkles,
  CheckCircle2,
  ArrowRight,
  Bell,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import api, { extractError } from '../../services/api';
import { StatCard, PageHeader, ProgressBar, Badge, LoadingSpinner, EmptyState } from '../../components/common/UI';

export default function StudentDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/analytics/student')
      .then((res) => setData(res.data.data))
      .catch((err) => setError(extractError(err)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner label="Loading your dashboard..." />;
  if (error) {
    return (
      <div className="ls-card p-6 text-center text-sm text-rose-600">
        {error}
      </div>
    );
  }

  const chartData = (data?.enrollments || []).map((e) => ({
    name: e.courseTitle?.length > 16 ? e.courseTitle.slice(0, 16) + '…' : e.courseTitle,
    progress: e.progressPercent || 0,
  }));

  return (
    <div>
      <PageHeader
        title="Student Dashboard"
        subtitle="Track your courses, upcoming assessments, daily revision tasks, and placement readiness."
        action={
          <Link to="/ai-assistant" className="ls-btn-primary">
            <Sparkles className="h-4 w-4" /> Ask AI Assistant
          </Link>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Enrolled Courses"
          value={data?.enrolledCoursesCount ?? 0}
          icon={BookOpen}
          hint={`${data?.averageCompletionPercent ?? 0}% avg completion`}
          accent="brand"
        />
        <StatCard
          label="Attendance"
          value={`${data?.attendancePercentage ?? 0}%`}
          icon={CalendarCheck}
          hint="Across enrolled sessions"
          accent="emerald"
        />
        <StatCard
          label="Upcoming Exams"
          value={data?.upcomingExams?.length ?? 0}
          icon={ClipboardCheck}
          hint={`${data?.recentResults?.length ?? 0} released result(s)`}
          accent="amber"
        />
        <StatCard
          label="Placement Match"
          value={`${data?.placementProgressPercent ?? 0}%`}
          icon={Briefcase}
          hint={`${data?.unreadNotifications ?? 0} unread alerts`}
          accent="violet"
        />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        {/* Progress Chart */}
        <div className="ls-card p-5 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Course Completion Progress
            </h2>
            <Link to="/courses" className="text-xs font-semibold text-brand-600 hover:underline dark:text-brand-400">
              Browse Courses →
            </Link>
          </div>
          {chartData.length > 0 ? (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="progress" fill="#4f46e5" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <EmptyState
              icon={BookOpen}
              title="No enrolled courses yet"
              description="Browse the course catalog and enroll to see your learning progress here."
              action={<Link to="/courses" className="ls-btn-primary">Explore Catalog</Link>}
            />
          )}
        </div>

        {/* Daily Revision Tasks */}
        <div className="ls-card p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Today's Revision</h2>
            <Link to="/smart-learning" className="text-xs font-semibold text-brand-600 hover:underline dark:text-brand-400">
              View Plan
            </Link>
          </div>
          {(data?.dailyRevisionTasks || []).length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-500 dark:text-slate-400">
              No pending revision tasks for today. Generate a study plan in Smart Revision!
            </p>
          ) : (
            <ul className="space-y-2.5">
              {data.dailyRevisionTasks.slice(0, 5).map((task) => (
                <li
                  key={task.id}
                  className="flex items-start gap-2.5 rounded-xl border border-slate-100 p-3 dark:border-slate-800"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-slate-300" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                      {task.title}
                    </p>
                    <p className="text-xs text-slate-500">{task.topic} • {task.estimatedMinutes} min</p>
                  </div>
                  <Badge tone={task.priority === 'HIGH' ? 'rose' : 'slate'}>{task.priority}</Badge>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        {/* Enrolled Courses */}
        <div className="ls-card p-5">
          <h2 className="mb-4 text-base font-bold text-slate-900 dark:text-white">My Active Courses</h2>
          {(data?.enrollments || []).length === 0 ? (
            <p className="text-sm text-slate-500">You haven't enrolled in any courses yet.</p>
          ) : (
            <div className="space-y-4">
              {data.enrollments.slice(0, 4).map((en) => (
                <Link
                  key={en.id}
                  to={`/courses/${en.courseId}`}
                  className="block rounded-xl border border-slate-100 p-3.5 transition hover:border-brand-200 dark:border-slate-800 dark:hover:border-brand-800"
                >
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <span className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                      {en.courseTitle}
                    </span>
                    <Badge tone={en.status === 'COMPLETED' ? 'emerald' : 'brand'}>{en.status}</Badge>
                  </div>
                  <ProgressBar
                    value={en.progressPercent}
                    label={`${en.completedLessons}/${en.totalLessons} lessons`}
                  />
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Upcoming Exams & Recent Results */}
        <div className="ls-card p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Exams & Recent Results
            </h2>
            <Link to="/exams" className="text-xs font-semibold text-brand-600 hover:underline dark:text-brand-400">
              All Exams <ArrowRight className="inline h-3 w-3" />
            </Link>
          </div>
          {(data?.upcomingExams || []).length === 0 && (data?.recentResults || []).length === 0 ? (
            <div className="flex items-center gap-2 py-6 text-sm text-slate-500">
              <Bell className="h-4 w-4" /> No upcoming examinations or released results right now.
            </div>
          ) : (
            <div className="space-y-3">
              {(data?.upcomingExams || []).slice(0, 3).map((ex) => (
                <div key={ex.id} className="flex items-center justify-between rounded-xl border border-slate-100 p-3 dark:border-slate-800">
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">{ex.title}</p>
                    <p className="text-xs text-slate-500">{ex.courseTitle} • {ex.durationMinutes} min • {ex.totalMarks} marks</p>
                  </div>
                  <Link to={`/exams`} className="ls-btn-secondary py-1.5 px-3 text-xs">Open</Link>
                </div>
              ))}
              {(data?.recentResults || []).slice(0, 3).map((res) => (
                <div key={res.id} className="flex items-center justify-between rounded-xl bg-emerald-50/60 p-3 dark:bg-emerald-950/30">
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">{res.examTitle}</p>
                    <p className="text-xs text-emerald-700 dark:text-emerald-300">
                      Score: {res.obtainedMarks}/{res.totalMarks} ({res.percentage}%)
                    </p>
                  </div>
                  <Badge tone="emerald">{res.grade}</Badge>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
