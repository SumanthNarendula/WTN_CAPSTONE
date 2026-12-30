import React, { useEffect, useState } from 'react';
import api, { extractError } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { PageHeader, Badge, LoadingSpinner, EmptyState } from '../../components/common/UI';

const eventTone = (type) => {
  const t = (type || '').toUpperCase();
  if (t.includes('DENIED') || t.includes('EXIT') || t.includes('BLUR') || t.includes('SWITCH')) return 'rose';
  if (t.includes('DEVICE') || t.includes('UNAVAILABLE')) return 'amber';
  return 'slate';
};

export default function ExamMonitoringPage() {
  const [exams, setExams] = useState([]);
  const [attempts, setAttempts] = useState([]);
  const [selectedExam, setSelectedExam] = useState('');
  const [selectedAttempt, setSelectedAttempt] = useState(null);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingEvents, setLoadingEvents] = useState(false);
  const toast = useToast();

  useEffect(() => {
    api.get('/exams')
      .then((res) => setExams(res.data.data || []))
      .catch((err) => toast.error(extractError(err)))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!selectedExam) {
      setAttempts([]);
      return;
    }
    setAttempts([]);
    api.get(`/exams/${selectedExam}/attempts`)
      .then((res) => setAttempts(res.data.data || []))
      .catch((err) => toast.error(extractError(err)));
  }, [selectedExam]);

  const showEvents = async (attempt) => {
    setSelectedAttempt(attempt);
    setEvents([]);
    setLoadingEvents(true);
    try {
      const res = await api.get(`/attempts/${attempt.id}/events`);
      setEvents(res.data.data || []);
    } catch (err) {
      toast.error(extractError(err));
    } finally {
      setLoadingEvents(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading examinations..." />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Exam Monitoring"
        subtitle="Review attempts and privacy/security event metadata recorded during protected examinations."
      />

      <div className="ls-card p-4 space-y-3">
        <label className="block text-xs font-bold uppercase tracking-wide text-slate-500">Examination</label>
        <select
          value={selectedExam}
          onChange={(e) => { setSelectedExam(e.target.value); setSelectedAttempt(null); setEvents([]); }}
          className="ls-input max-w-md"
        >
          <option value="">Select an examination</option>
          {exams.map((exam) => (
            <option key={exam.id} value={exam.id}>{exam.title} — {exam.courseTitle || exam.courseId}</option>
          ))}
        </select>
      </div>

      {selectedExam && (
        <div className="ls-card overflow-hidden">
          <div className="border-b border-slate-100 px-4 py-3 dark:border-slate-800">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">Attempts</h2>
          </div>
          {attempts.length === 0 ? (
            <EmptyState title="No attempts yet" description="Students will appear here once they start an examination." />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500 dark:bg-slate-900/50">
                  <tr>
                    <th className="px-4 py-2.5">Student</th>
                    <th className="px-4 py-2.5">Status</th>
                    <th className="px-4 py-2.5">Started</th>
                    <th className="px-4 py-2.5">Deadline</th>
                    <th className="px-4 py-2.5">Events</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {attempts.map((attempt) => (
                    <tr key={attempt.id} className="align-top">
                      <td className="px-4 py-3 font-medium text-slate-900 dark:text-white">{attempt.studentId}</td>
                      <td className="px-4 py-3"><Badge tone={attempt.status === 'IN_PROGRESS' ? 'amber' : 'emerald'}>{attempt.status}</Badge></td>
                      <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{attempt.startedAt ? new Date(attempt.startedAt).toLocaleString() : '—'}</td>
                      <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{attempt.deadlineAt ? new Date(attempt.deadlineAt).toLocaleString() : '—'}</td>
                      <td className="px-4 py-3">
                        <button onClick={() => showEvents(attempt)} className="ls-btn-secondary py-1 text-xs">
                          {selectedAttempt?.id === attempt.id ? 'Hide events' : 'View events'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {selectedAttempt && (
        <div className="ls-card p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">Event log — {selectedAttempt.studentId}</h2>
              <p className="text-xs text-slate-500">Metadata only; no audio or video is stored.</p>
            </div>
            <Badge tone={events.filter((e) => /DENIED|EXIT|BLUR|SWITCH/i.test(e.eventType || '')).length ? 'rose' : 'slate'}>
              {events.length} event{events.length === 1 ? '' : 's'}
            </Badge>
          </div>
          {loadingEvents ? (
            <LoadingSpinner label="Loading events..." />
          ) : events.length === 0 ? (
            <EmptyState title="No events recorded" description="The student remained in the exam window or no policy events were triggered." />
          ) : (
            <ul className="divide-y divide-slate-100 text-sm dark:divide-slate-800">
              {events.map((event) => (
                <li key={event.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                  <div className="flex items-center gap-2">
                    <Badge tone={eventTone(event.eventType)}>{event.eventType}</Badge>
                    <span className="text-slate-600 dark:text-slate-300">{event.details || '—'}</span>
                  </div>
                  <span className="text-xs text-slate-400">{event.createdAt ? new Date(event.createdAt).toLocaleString() : '—'}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
