import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ClipboardCheck, Clock, Award, Play } from 'lucide-react';
import api, { extractError } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { PageHeader, Badge, LoadingSpinner, EmptyState, Modal } from '../../components/common/UI';

export default function ExamsPage() {
  const [exams, setExams] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedResult, setSelectedResult] = useState(null);
  const navigate = useNavigate();
  const toast = useToast();

  useEffect(() => {
    Promise.all([api.get('/exams'), api.get('/attempts/my-history')])
      .then(([eRes, hRes]) => {
        setExams(eRes.data.data || []);
        setHistory(hRes.data.data || []);
      })
      .catch((err) => toast.error(extractError(err)))
      .finally(() => setLoading(false));
  }, []);

  const handleStart = async (examId) => {
    try {
      const res = await api.post(`/exams/${examId}/start`);
      navigate(`/exams/attempt/${res.data.data.id}`);
    } catch (err) {
      toast.error(extractError(err));
    }
  };

  const viewResult = async (attemptId) => {
    try {
      const res = await api.get(`/attempts/${attemptId}/result`);
      setSelectedResult(res.data.data);
    } catch (err) {
      toast.error(extractError(err));
    }
  };

  if (loading) return <LoadingSpinner label="Loading examinations..." />;

  return (
    <div>
      <PageHeader
        title="Examinations"
        subtitle="Take timed assessments with auto-save, accessible controls, and authorized result release."
      />

      <h2 className="mb-3 text-base font-bold text-slate-900 dark:text-white">Available Examinations</h2>
      {exams.length === 0 ? (
        <EmptyState
          icon={ClipboardCheck}
          title="No examinations available"
          description="Published examinations from your enrolled courses will appear here."
        />
      ) : (
        <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {exams.map((ex) => (
            <div key={ex.id} className="ls-card flex flex-col p-5">
              <div className="mb-2 flex items-center justify-between">
                <Badge tone="brand">{ex.courseTitle || 'Course Exam'}</Badge>
                <Badge tone="emerald">{ex.status}</Badge>
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">{ex.title}</h3>
              <p className="mt-1.5 flex-1 text-xs text-slate-500 dark:text-slate-400">
                {ex.instructions || 'Read each question carefully. Answers auto-save during the timed attempt.'}
              </p>
              <div className="mt-4 flex items-center gap-4 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> {ex.durationMinutes} min</span>
                <span className="inline-flex items-center gap-1"><Award className="h-3.5 w-3.5" /> {ex.totalMarks} marks</span>
              </div>
              <button onClick={() => handleStart(ex.id)} className="ls-btn-primary mt-4 w-full">
                <Play className="h-4 w-4" /> Start / Resume Exam
              </button>
            </div>
          ))}
        </div>
      )}

      <h2 className="mb-3 text-base font-bold text-slate-900 dark:text-white">My Examination History</h2>
      <div className="ls-card overflow-x-auto">
        {history.length === 0 ? (
          <p className="p-8 text-center text-sm text-slate-500">You have not submitted any examinations yet.</p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-100 text-xs uppercase text-slate-500 dark:border-slate-800">
              <tr>
                <th className="px-5 py-3">Exam</th>
                <th className="px-5 py-3">Score</th>
                <th className="px-5 py-3">Percentage</th>
                <th className="px-5 py-3">Grade / Status</th>
                <th className="px-5 py-3 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {history.map((r) => (
                <tr key={r.id}>
                  <td className="px-5 py-3.5 font-semibold text-slate-900 dark:text-white">{r.examTitle}</td>
                  <td className="px-5 py-3.5">{r.released ? `${r.obtainedMarks} / ${r.totalMarks}` : 'Hidden until release'}</td>
                  <td className="px-5 py-3.5">{r.released ? `${r.percentage}%` : '—'}</td>
                  <td className="px-5 py-3.5">
                    <Badge tone={r.released ? 'emerald' : 'amber'}>{r.released ? r.grade : 'PENDING RELEASE'}</Badge>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <button onClick={() => viewResult(r.attemptId)} className="ls-btn-secondary py-1 px-3 text-xs">
                      View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <Modal open={!!selectedResult} onClose={() => setSelectedResult(null)} title="Examination Result" maxWidth="max-w-2xl">
        {selectedResult && !selectedResult.resultsReleased ? (
          <p className="text-sm text-slate-600 dark:text-slate-300">{selectedResult.message}</p>
        ) : selectedResult ? (
          <div className="space-y-4">
            <div className="rounded-xl bg-brand-50 p-4 dark:bg-brand-950/40">
              <p className="text-lg font-bold text-brand-700 dark:text-brand-300">
                Score: {selectedResult.result?.obtainedMarks} / {selectedResult.result?.totalMarks} ({selectedResult.result?.percentage}%)
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Grade: {selectedResult.result?.grade}
                {selectedResult.result?.pendingManualReview ? ' • Pending manual evaluation for descriptive/coding answers' : ''}
              </p>
            </div>
            {(selectedResult.questions || []).map((q, idx) => {
              const ans = (selectedResult.answers || []).find((a) => a.questionId === q.questionId);
              return (
                <div key={q.questionId} className="rounded-xl border border-slate-200 p-3.5 dark:border-slate-800">
                  <p className="text-sm font-semibold">Q{idx + 1}. {q.text}</p>
                  <p className="mt-1 text-xs text-slate-500">
                    Your answer: {ans?.selectedOptions?.join(', ') || ans?.textAnswer || ans?.codeAnswer || 'Unanswered'}
                  </p>
                  {q.correctAnswers?.length > 0 && (
                    <p className="mt-1 text-xs text-emerald-700 dark:text-emerald-400">
                      Correct: {q.correctAnswers.join(', ')}
                    </p>
                  )}
                  {q.explanation && (
                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">Explanation: {q.explanation}</p>
                  )}
                </div>
              );
            })}
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
