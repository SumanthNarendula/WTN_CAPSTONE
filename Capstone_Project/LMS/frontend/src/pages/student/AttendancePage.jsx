import React, { useEffect, useState } from 'react';
import { CalendarCheck, Plus, CheckCircle2, XCircle, Eye, Users } from 'lucide-react';
import api, { extractError } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { PageHeader, Badge, StatCard, LoadingSpinner, Modal } from '../../components/common/UI';

export default function AttendancePage() {
  const { user } = useAuth();
  const toast = useToast();
  const [sessions, setSessions] = useState([]);
  const [courses, setCourses] = useState([]);
  const [summary, setSummary] = useState(null);
  const [codes, setCodes] = useState({});
  const [newSession, setNewSession] = useState({ courseId: '', title: '', windowMinutes: 15 });
  const [courseFilter, setCourseFilter] = useState('');
  const [sessionFilter, setSessionFilter] = useState('');
  const [roster, setRoster] = useState(null);
  const [rosterSession, setRosterSession] = useState(null);
  const [rosterLoading, setRosterLoading] = useState(false);
  const [loading, setLoading] = useState(true);

  const load = async (courseId = courseFilter) => {
    setLoading(true);
    try {
      const sRes = courseId
        ? await api.get('/attendance/sessions', { params: { courseId } })
        : await api.get('/attendance/sessions');
      setSessions(sRes.data.data || []);
      if (user?.role === 'STUDENT') {
        const me = await api.get('/attendance/me');
        setSummary(me.data.data);
      } else {
        const cRes = await api.get('/courses', { params: { mine: true, size: 50 } });
        const list = cRes.data?.data?.items || [];
        setCourses(list);
        if (list.length && !newSession.courseId) {
          setNewSession((f) => ({ ...f, courseId: list[0].id }));
        }
      }
    } catch (err) {
      toast.error(extractError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const createSession = async (e) => {
    e.preventDefault();
    try {
      await api.post('/attendance/sessions', newSession);
      toast.success('Attendance session opened!');
      setNewSession((f) => ({ ...f, title: '' }));
      load();
    } catch (err) {
      toast.error(extractError(err));
    }
  };

  const markAttendance = async (sessionId) => {
    const sessionCode = (codes[sessionId] || '').trim();
    if (!sessionCode) return;
    try {
      await api.post(`/attendance/sessions/${sessionId}/mark`, { sessionCode });
      toast.success('Attendance recorded!');
      load(courseFilter);
    } catch (err) {
      toast.error(extractError(err));
    }
  };

  const closeSession = async (id) => {
    try {
      await api.post(`/attendance/sessions/${id}/close`);
      toast.success('Session closed');
      load(courseFilter);
    } catch (err) {
      toast.error(extractError(err));
    }
  };

  if (loading) return <LoadingSpinner label="Loading attendance..." />;

  const visibleSessions = user?.role === 'STUDENT'
    ? sessions
    : sessions.filter((s) => !sessionFilter || s.id === sessionFilter);

  const viewRoster = async (session) => {
    setRosterSession(session);
    setRoster(null);
    setRosterLoading(true);
    try {
      const res = await api.get(`/attendance/sessions/${session.id}/roster`);
      setRoster(res.data.data);
    } catch (err) {
      toast.error(extractError(err));
    } finally {
      setRosterLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Attendance & Participation"
        subtitle="Time-limited session codes with duplicate-attendance prevention and audit trails."
      />

      {user?.role === 'STUDENT' && summary && (
        <div className="grid gap-4 sm:grid-cols-3">
          <StatCard label="Attendance Rate" value={`${summary.attendancePercentage}%`} icon={CalendarCheck} accent="emerald" />
          <StatCard label="Sessions Attended" value={summary.attendedSessions} icon={CheckCircle2} accent="brand" />
          <StatCard label="Total Sessions" value={summary.totalSessions} icon={CalendarCheck} accent="sky" />
        </div>
      )}

      {user?.role !== 'STUDENT' && (
        <form onSubmit={createSession} className="ls-card p-5 grid gap-3 sm:grid-cols-4 items-end">
          <div>
            <label className="ls-label">Course</label>
            <select
              required
              value={newSession.courseId}
              onChange={(e) => setNewSession({ ...newSession, courseId: e.target.value })}
              className="ls-input"
            >
              {courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
            </select>
          </div>
          <div>
            <label className="ls-label">Session Title</label>
            <input
              required
              value={newSession.title}
              onChange={(e) => setNewSession({ ...newSession, title: e.target.value })}
              placeholder="e.g. Week 5 Lecture"
              className="ls-input"
            />
          </div>
          <div>
            <label className="ls-label">Window (min)</label>
            <input
              type="number"
              min={1}
              max={180}
              value={newSession.windowMinutes}
              onChange={(e) => setNewSession({ ...newSession, windowMinutes: Number(e.target.value) })}
              className="ls-input"
            />
          </div>
          <button type="submit" className="ls-btn-primary">
            <Plus className="h-4 w-4" /> Open Session
          </button>
        </form>
      )}

      {user?.role !== 'STUDENT' && (
        <div className="ls-card grid gap-3 p-4 sm:grid-cols-2">
          <div>
            <label className="ls-label">Filter by course</label>
            <select
              value={courseFilter}
              onChange={(e) => {
                setCourseFilter(e.target.value);
                setSessionFilter('');
                load(e.target.value);
              }}
              className="ls-input"
            >
              <option value="">All courses</option>
              {courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
            </select>
          </div>
          <div>
            <label className="ls-label">Filter by session</label>
            <select
              value={sessionFilter}
              onChange={(e) => setSessionFilter(e.target.value)}
              className="ls-input"
            >
              <option value="">All sessions</option>
              {sessions.map((s) => <option key={s.id} value={s.id}>{s.title} — {s.courseTitle}</option>)}
            </select>
          </div>
        </div>
      )}

      <div className="ls-card p-5">
        <h2 className="mb-4 text-base font-bold">Class Sessions</h2>
        {visibleSessions.length === 0 ? (
          <p className="text-sm text-slate-500">No attendance sessions available yet.</p>
        ) : (
          <div className="space-y-3">
            {sessions.map((s) => (
              <div key={s.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-100 p-4 dark:border-slate-800">
                <div>
                  <p className="font-semibold text-slate-900 dark:text-white">{s.title}</p>
                  <p className="text-xs text-slate-500">
                    {s.courseTitle} • Expires: {s.expiresAt ? new Date(s.expiresAt).toLocaleString() : '—'}
                  </p>
                  {s.sessionCode && (
                    <p className="mt-1 font-mono text-sm font-bold text-brand-600 dark:text-brand-400">
                      Active Code: {s.sessionCode}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <Badge tone={s.active ? 'emerald' : 'slate'}>{s.active ? 'OPEN' : 'CLOSED'}</Badge>
                  {user?.role === 'STUDENT' && s.active && (
                    <>
                      <input
                        placeholder="6-digit code"
                        value={codes[s.id] || ''}
                        onChange={(e) => setCodes((c) => ({ ...c, [s.id]: e.target.value }))}
                        className="ls-input w-32 py-1.5 font-mono text-xs"
                      />
                      <button onClick={() => markAttendance(s.id)} className="ls-btn-primary py-1.5 px-3 text-xs">
                        Mark Present
                      </button>
                    </>
                  )}
                  {user?.role !== 'STUDENT' && (
                    <button onClick={() => viewRoster(s)} className="ls-btn-secondary py-1.5 px-3 text-xs">
                      <Eye className="h-3.5 w-3.5" /> View Attendance
                    </button>
                  )}
                  {user?.role !== 'STUDENT' && s.active && (
                    <button onClick={() => closeSession(s.id)} className="ls-btn-secondary py-1.5 px-3 text-xs">
                      <XCircle className="h-3.5 w-3.5" /> Close
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Modal
        open={!!rosterSession}
        onClose={() => { setRosterSession(null); setRoster(null); }}
        title={`Attendance — ${rosterSession?.title || 'Session'}`}
        maxWidth="max-w-5xl"
      >
        {rosterLoading ? (
          <LoadingSpinner label="Loading students..." />
        ) : roster && (
          <div className="space-y-4">
            <p className="text-sm text-slate-500">
              {roster.courseTitle} • {roster.title} • Session: {roster.startsAt ? new Date(roster.startsAt).toLocaleString() : '—'}
            </p>
            <div className="grid gap-4 sm:grid-cols-4">
              <StatCard label="Total Students" value={roster.totals.total} icon={Users} accent="sky" />
              <StatCard label="Present" value={roster.totals.present} icon={CheckCircle2} accent="emerald" />
              <StatCard label="Absent" value={roster.totals.absent} icon={XCircle} accent="rose" />
              <StatCard label="Attendance %" value={`${roster.totals.percentage}%`} icon={CalendarCheck} accent="brand" />
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-xs uppercase tracking-wide text-slate-500 dark:border-slate-800">
                    <th className="py-2 pr-3">Student</th>
                    <th className="py-2 pr-3">Email</th>
                    <th className="py-2 pr-3">Status</th>
                    <th className="py-2">Marked / session</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {roster.students.map((student) => (
                    <tr key={student.id}>
                      <td className="py-3 pr-3 font-medium text-slate-900 dark:text-white">{student.name}</td>
                      <td className="py-3 pr-3 text-slate-600 dark:text-slate-300">{student.email}</td>
                      <td className="py-3 pr-3">
                        <Badge tone={student.status === 'PRESENT' ? 'emerald' : 'rose'}>{student.status}</Badge>
                      </td>
                      <td className="py-3 text-slate-600 dark:text-slate-300">
                        {student.markedAt
                          ? new Date(student.markedAt).toLocaleString()
                          : (roster.startsAt ? new Date(roster.startsAt).toLocaleString() + ' (session)' : '—')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-xs text-slate-500">
              Students with no attendance record are counted as absent. Percentage is present ÷ total enrolled students.
            </p>
          </div>
        )}
      </Modal>
    </div>
  );
}
