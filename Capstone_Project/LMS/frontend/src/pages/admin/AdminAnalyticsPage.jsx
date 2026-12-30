import React, { useEffect, useState } from 'react';
import {
  Users, BookOpen, ClipboardCheck, Award, LifeBuoy, TrendingUp,
} from 'lucide-react';
import {
  ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  BarChart, Bar,
} from 'recharts';
import api, { extractError } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { PageHeader, StatCard, LoadingSpinner, Badge, EmptyState } from '../../components/common/UI';

const downloadCsv = (blob, filename) => {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
};

export default function AdminAnalyticsPage() {
  const [data, setData] = useState(null);
  const [months, setMonths] = useState(12);
  const [exportType, setExportType] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [exporting, setExporting] = useState(false);
  const toast = useToast();

  const load = async (nextMonths = months) => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/analytics/dashboard', { params: { months: nextMonths } });
      setData(res.data?.data || null);
    } catch (err) {
      setError(extractError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const changeMonths = (next) => {
    setMonths(next);
    load(next);
  };

  const exportReports = async () => {
    setExporting(true);
    try {
      const res = await api.get('/analytics/export', {
        params: { type: exportType },
        responseType: 'blob',
      });
      const type = exportType === 'all' ? 'all-reports' : exportType;
      downloadCsv(new Blob([res.data], { type: 'text/csv' }), `learnsphere-${type}-${new Date().toISOString().slice(0, 10)}.csv`);
    } catch (err) {
      toast.error(extractError(err));
    } finally {
      setExporting(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading analytics..." />;
  if (error) {
    return (
      <div className="space-y-6">
        <PageHeader title="Analytics and Reports" subtitle="Platform statistics, growth, enrollment and examination performance." />
        <div className="ls-card flex flex-col items-center px-6 py-12 text-center">
          <p className="text-sm font-semibold text-slate-900 dark:text-white">Could not load analytics</p>
          <p className="mt-1 max-w-sm text-xs text-slate-500 dark:text-slate-400">{error}</p>
          <button type="button" className="ls-btn-secondary mt-4" onClick={() => load(months)}>Try again</button>
        </div>
      </div>
    );
  }

  const summary = data?.summary || {};
  const growth = data?.growth || [];
  const courses = data?.courseEnrollment || [];
  const exams = data?.examPerformance || [];
  const topCourses = courses.slice(0, 8);
  const topExams = exams.slice(0, 8);
  const hasGrowth = growth.some((point) => point.newStudents || point.newEnrollments || point.newExams);
  const hasCourses = topCourses.some((course) => course.enrolled);
  const hasExams = topExams.some((exam) => exam.results);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Analytics and Reports"
        subtitle="Real platform statistics for students, courses, examinations and certificates."
        action={
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <select value={exportType} onChange={(event) => setExportType(event.target.value)} className="ls-input w-44" aria-label="Export report type">
              <option value="all">All reports</option>
              <option value="summary">Summary</option>
              <option value="growth">Growth</option>
              <option value="enrollment">Enrollment</option>
              <option value="exams">Exam performance</option>
            </select>
            <button type="button" className="ls-btn-secondary" onClick={exportReports} disabled={exporting}>
              {exporting ? 'Preparing...' : 'Export CSV'}
            </button>
          </div>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <StatCard label="Students" value={summary.totalStudents ?? 0} icon={Users} accent="brand" />
        <StatCard label="Courses" value={summary.totalCourses ?? 0} hint={`${summary.publishedCourses ?? 0} published`} icon={BookOpen} accent="emerald" />
        <StatCard label="Exams" value={summary.totalExams ?? 0} hint={`${summary.publishedExams ?? 0} published`} icon={ClipboardCheck} accent="sky" />
        <StatCard label="Enrollments" value={summary.totalEnrollments ?? 0} hint={`${summary.completedEnrollments ?? 0} completed`} icon={TrendingUp} accent="violet" />
        <StatCard label="Certificates" value={summary.totalCertificates ?? 0} hint={`${summary.verifiedCertificates ?? 0} verified`} icon={Award} accent="amber" />
        <StatCard label="Open tickets" value={summary.openTickets ?? 0} hint={`${summary.inProgressTickets ?? 0} in progress`} icon={LifeBuoy} accent="rose" />
      </div>

      <div className="ls-card p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Student and activity growth</h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">New students, enrollments and examinations per month.</p>
          </div>
          <select value={months} onChange={(event) => changeMonths(Number(event.target.value))} className="ls-input w-32" aria-label="Growth months">
            <option value={6}>Last 6 months</option>
            <option value={12}>Last 12 months</option>
            <option value={24}>Last 24 months</option>
          </select>
        </div>
        {hasGrowth ? (
          <div className="mt-4 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={growth} margin={{ top: 8, right: 12, bottom: 0, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} stroke="#94a3b8" />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} stroke="#94a3b8" />
                <Tooltip />
                <Line type="monotone" dataKey="newStudents" name="New students" stroke="#4f46e5" strokeWidth={2} />
                <Line type="monotone" dataKey="newEnrollments" name="New enrollments" stroke="#10b981" strokeWidth={2} />
                <Line type="monotone" dataKey="newExams" name="New exams" stroke="#f59e0b" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <EmptyState title="No growth data yet" description="Student, enrollment and exam activity will appear here as the platform grows." />
        )}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="ls-card p-5">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">Course enrollment</h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Top courses by enrolled students and completed enrollments.</p>
          {hasCourses ? (
            <div className="mt-4 h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={topCourses} margin={{ top: 8, right: 12, bottom: 0, left: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="courseTitle" tick={{ fontSize: 10 }} interval={0} stroke="#94a3b8" />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} stroke="#94a3b8" />
                  <Tooltip />
                  <Bar dataKey="enrolled" name="Enrolled" fill="#4f46e5" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="completed" name="Completed" fill="#10b981" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <EmptyState title="No enrollment data" description="Enrollments will appear here once students join courses." />
          )}
        </div>

        <div className="ls-card p-5">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">Examination performance</h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Top examinations by results, average percentage and pass rate.</p>
          {hasExams ? (
            <div className="mt-4 h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={topExams} margin={{ top: 8, right: 12, bottom: 0, left: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="examTitle" tick={{ fontSize: 10 }} interval={0} stroke="#94a3b8" />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} stroke="#94a3b8" />
                  <Tooltip />
                  <Bar dataKey="averagePercentage" name="Average %" fill="#0ea5e9" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="passRate" name="Pass rate %" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <EmptyState title="No examination results" description="Exam results will appear here after students complete examinations." />
          )}
        </div>
      </div>

      <div className="ls-card overflow-hidden">
        <div className="border-b border-slate-100 px-5 py-4 dark:border-slate-800">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">Examination performance detail</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">Every examination with results in the platform.</p>
        </div>
        {exams.length === 0 ? (
          <EmptyState title="No examination results" description="Results will appear here after students complete examinations." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[800px] text-left text-sm">
              <thead className="border-b border-slate-100 bg-slate-50 text-xs uppercase tracking-wide text-slate-500 dark:border-slate-800">
                <tr>
                  <th className="px-5 py-3">Exam</th>
                  <th className="px-5 py-3">Course</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Results</th>
                  <th className="px-5 py-3 text-right">Average</th>
                  <th className="px-5 py-3 text-right">Pass rate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {exams.map((exam) => (
                  <tr key={exam.examId}>
                    <td className="px-5 py-3 font-medium text-slate-900 dark:text-white">{exam.examTitle}</td>
                    <td className="px-5 py-3 text-slate-600 dark:text-slate-300">{exam.courseTitle || '—'}</td>
                    <td className="px-5 py-3"><Badge tone={exam.status === 'PUBLISHED' ? 'emerald' : 'slate'}>{exam.status}</Badge></td>
                    <td className="px-5 py-3 text-right">{exam.results}</td>
                    <td className="px-5 py-3 text-right">{exam.averagePercentage?.toFixed(1)}%</td>
                    <td className="px-5 py-3 text-right">{exam.passRate?.toFixed(1)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
