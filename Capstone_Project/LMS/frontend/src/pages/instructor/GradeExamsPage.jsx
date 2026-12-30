import React, { useEffect, useMemo, useState } from 'react';
import {
  ClipboardCheck,
  Lock,
  CheckCircle2,
  Save,
  Unlock,
} from 'lucide-react';
import api, { extractError } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { PageHeader, Badge, Modal, LoadingSpinner, EmptyState } from '../../components/common/UI';

const isManualAnswer = (answer) =>
  answer.type === 'DESCRIPTIVE' || answer.type === 'CODING';

const formatDate = (value) => {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '—' : date.toLocaleString();
};

const optionLabel = (index) => String.fromCharCode(65 + index);

export default function GradeExamsPage() {
  const [exams, setExams] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [selectedExamId, setSelectedExamId] = useState('');
  const [selected, setSelected] = useState(null);
  const [drafts, setDrafts] = useState({});
  const [loadingExams, setLoadingExams] = useState(true);
  const [loadingSubmissions, setLoadingSubmissions] = useState(false);
  const [saving, setSaving] = useState(false);
  const toast = useToast();

  const selectedExam = useMemo(
    () => exams.find((exam) => exam.id === selectedExamId) || null,
    [exams, selectedExamId],
  );

  const loadExams = async () => {
    setLoadingExams(true);
    try {
      const res = await api.get('/exams');
      const list = res.data?.data || [];
      setExams(list);
      if (!selectedExamId && list.length > 0) setSelectedExamId(list[0].id);
    } catch (err) {
      toast.error(extractError(err));
    } finally {
      setLoadingExams(false);
    }
  };

  const loadSubmissions = async (examId = selectedExamId) => {
    if (!examId) {
      setSubmissions([]);
      return;
    }
    setLoadingSubmissions(true);
    try {
      const res = await api.get(`/exams/${examId}/submissions`);
      setSubmissions(res.data?.data || []);
    } catch (err) {
      toast.error(extractError(err));
    } finally {
      setLoadingSubmissions(false);
    }
  };

  useEffect(() => {
    loadExams();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!selectedExamId) {
      setSubmissions([]);
      return;
    }
    loadSubmissions(selectedExamId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedExamId]);

  const openSubmission = async (submission) => {
    setSelected(null);
    try {
      const res = await api.get(`/attempts/${submission.attemptId}/submission`);
      const data = res.data?.data || submission;
      setSelected(data);
      setDrafts(
        Object.fromEntries(
          (data.answers || []).map((answer) => [
            answer.questionId,
            {
              text: answer.textAnswer || '',
              marks: answer.marksAwarded ?? '',
              feedback: answer.instructorFeedback || '',
            },
          ]),
        ),
      );
    } catch (err) {
      toast.error(extractError(err));
    }
  };

  const updateDraft = (questionId, patch) => {
    setDrafts((current) => ({
      ...current,
      [questionId]: { ...current[questionId], ...patch },
    }));
  };

  const saveGrade = async (answer) => {
    if (!selected) return;
    const draft = drafts[answer.questionId] || {};
    const marks = Number(draft.marks);
    if (!Number.isFinite(marks) || marks < 0) {
      toast.error('Enter a valid marks value for this answer.');
      return;
    }
    setSaving(true);
    try {
      const res = await api.post(`/attempts/${selected.attemptId}/grade`, {
        questionId: answer.questionId,
        marksAwarded: marks,
        feedback: draft.feedback || '',
      });
      const graded = res.data?.data;
      const targetQuestionId = answer.questionId;
      const applyGrade = (current) => current ? {
        ...current,
        answers: current.answers.map((item) => item.questionId === targetQuestionId
          ? {
              ...item,
              marksAwarded: marks,
              manuallyGraded: true,
              instructorFeedback: draft.feedback || '',
            }
          : item),
        obtainedMarks: graded?.obtainedMarks ?? current.obtainedMarks,
        percentage: graded?.percentage ?? current.percentage,
        grade: graded?.grade ?? current.grade,
        pendingManualReview: graded?.pendingManualReview ?? current.pendingManualReview,
      } : current;
      setSelected((current) => applyGrade(current));
      setSubmissions((current) => current.map((item) => item.attemptId === selected.attemptId ? applyGrade(item) : item));
      toast.success('Grade saved for this student.');
    } catch (err) {
      toast.error(extractError(err));
    } finally {
      setSaving(false);
    }
  };

  const releaseExam = async () => {
    if (!selectedExam) return;
    const nextReleased = !selectedExam.resultsReleased;
    try {
      await api.post(`/exams/${selectedExam.id}/release-results`, { released: nextReleased });
      setExams((current) => current.map((exam) => exam.id === selectedExam.id
        ? { ...exam, resultsReleased: nextReleased }
        : exam));
      toast.success(nextReleased ? 'Results released to students.' : 'Results hidden from students.');
      await loadSubmissions(selectedExam.id);
    } catch (err) {
      toast.error(extractError(err));
    }
  };

  if (loadingExams) return <LoadingSpinner label="Loading examinations..." />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Submissions / Grade Exams"
        subtitle="Review submitted answer sheets, auto-evaluate objective questions, manually grade descriptive answers, and release results to students."
      />

      <div className="ls-card p-4 space-y-3">
        <label className="block text-xs font-bold uppercase tracking-wide text-slate-500" htmlFor="grade-exam">
          Examination
        </label>
        <select
          id="grade-exam"
          value={selectedExamId}
          onChange={(e) => {
            setSelectedExamId(e.target.value);
            setSelected(null);
          }}
          className="ls-input max-w-md"
        >
          <option value="">Select an examination</option>
          {exams.map((exam) => (
            <option key={exam.id} value={exam.id}>
              {exam.title} — {exam.courseTitle || exam.courseId}
            </option>
          ))}
        </select>
      </div>

      {selectedExam && (
        <div className="ls-card p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone={selectedExam.resultsReleased ? 'sky' : 'rose'}>
              {selectedExam.resultsReleased ? 'Results released' : 'Results hidden from students'}
            </Badge>
            <Badge tone="slate">{submissions.length} submission(s)</Badge>
            <Badge tone="amber">{submissions.filter((s) => s.pendingManualReview).length} pending review</Badge>
          </div>
          <button
            onClick={releaseExam}
            className={selectedExam.resultsReleased ? 'ls-btn-secondary' : 'ls-btn-primary'}
          >
            {selectedExam.resultsReleased ? <Unlock className="h-4 w-4" /> : <Lock className="h-4 w-4" />}
            {selectedExam.resultsReleased ? 'Hide Results' : 'Release Results'}
          </button>
        </div>
      )}

      {!selectedExamId ? (
        <EmptyState
          title="Select an examination"
          description="Choose an exam above to see every student who submitted it."
        />
      ) : loadingSubmissions ? (
        <LoadingSpinner label="Loading submissions..." />
      ) : submissions.length === 0 ? (
        <EmptyState
          title="No submissions yet"
          description="Students will appear here once they submit an examination."
        />
      ) : (
        <div className="ls-card overflow-hidden">
          <div className="border-b border-slate-100 px-4 py-3 dark:border-slate-800">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">Submitted students</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500 dark:bg-slate-900/50">
                <tr>
                  <th className="px-4 py-2.5">Student</th>
                  <th className="px-4 py-2.5">Submitted</th>
                  <th className="px-4 py-2.5">Score</th>
                  <th className="px-4 py-2.5">Status</th>
                  <th className="px-4 py-2.5">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {submissions.map((submission) => (
                  <tr key={submission.attemptId} className="align-top">
                    <td className="px-4 py-3">
                      <div className="font-medium text-slate-900 dark:text-white">{submission.student?.name || 'Unknown student'}</div>
                      <div className="text-xs text-slate-500">{submission.student?.email || '—'}</div>
                    </td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{formatDate(submission.submittedAt)}</td>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-slate-900 dark:text-white">
                        {submission.obtainedMarks}/{submission.totalMarks}
                      </div>
                      <div className="text-xs text-slate-500">{submission.percentage}% • {submission.grade}</div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1">
                        <Badge tone={submission.pendingManualReview ? 'amber' : 'emerald'}>
                          {submission.pendingManualReview ? 'Needs review' : 'Graded'}
                        </Badge>
                        {submission.released && <Badge tone="sky">Released</Badge>}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => openSubmission(submission)}
                        className="ls-btn-secondary py-1 px-2 text-xs"
                      >
                        <ClipboardCheck className="h-3.5 w-3.5" /> Review answer sheet
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal
        open={!!selected}
        onClose={() => setSelected(null)}
        title={`Answer sheet — ${selected?.student?.name || 'Student'}`}
        maxWidth="max-w-4xl"
      >
        {selected && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="brand">{selected.obtainedMarks}/{selected.totalMarks}</Badge>
              <Badge>{selected.percentage}%</Badge>
              <Badge>{selected.grade}</Badge>
              <Badge tone={selected.pendingManualReview ? 'amber' : 'emerald'}>
                {selected.pendingManualReview ? 'Pending manual review' : 'Graded'}
              </Badge>
              <Badge tone={selected.released ? 'sky' : 'rose'}>
                {selected.released ? 'Released to student' : 'Hidden from student'}
              </Badge>
            </div>

            <div className="space-y-3">
              {selected.answers.map((answer, index) => {
                const draft = drafts[answer.questionId] || {};
                const manual = isManualAnswer(answer);
                return (
                  <div key={answer.questionId} className="rounded-xl border border-slate-200 p-4 text-sm dark:border-slate-800">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="font-bold text-slate-900 dark:text-white">
                          Q{index + 1}. {answer.text}
                        </div>
                        <div className="mt-1 text-xs text-slate-500">
                          {answer.topic} • {answer.type} • {answer.difficulty} • {answer.marks} marks
                        </div>
                      </div>
                      <Badge tone={manual ? 'amber' : 'slate'}>
                        {manual ? 'Manual review' : 'Auto-evaluated'}
                      </Badge>
                    </div>

                    {answer.options?.length > 0 && (
                      <div className="mt-3 grid gap-1 md:grid-cols-2">
                        {answer.options.map((option, optionIndex) => {
                          const label = optionLabel(optionIndex);
                          const isCorrect = (answer.correctAnswers || []).includes(label);
                          const isSelected = (answer.selectedOptions || []).includes(label);
                          return (
                            <div
                              key={`${label}-${option}`}
                              className={`rounded-lg px-3 py-2 text-xs ${
                                isCorrect
                                  ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-200'
                                  : isSelected
                                    ? 'bg-brand-50 text-slate-800 dark:bg-brand-900/30 dark:text-slate-100'
                                    : 'text-slate-600 dark:text-slate-300'
                              }`}
                            >
                              <span className="font-bold">{label}.</span> {option}
                              {isCorrect && <CheckCircle2 className="ml-1 inline h-3.5 w-3.5" />}
                              {isSelected && !isCorrect && <span className="ml-1 font-semibold">(selected)</span>}
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {answer.textAnswer && (
                      <div className="mt-3 rounded-lg bg-slate-50 p-3 dark:bg-slate-900/50">
                        <div className="mb-1 text-xs font-bold uppercase tracking-wide text-slate-500">Student answer</div>
                        <p className="whitespace-pre-wrap text-sm text-slate-800 dark:text-slate-100">{answer.textAnswer}</p>
                      </div>
                    )}

                    {manual ? (
                      <div className="mt-3 grid gap-3 md:grid-cols-[1fr_140px]">
                        <div>
                          <label className="ls-label" htmlFor={`feedback-${answer.questionId}`}>Instructor feedback</label>
                          <textarea
                            id={`feedback-${answer.questionId}`}
                            rows={3}
                            value={draft.feedback || ''}
                            onChange={(e) => updateDraft(answer.questionId, { feedback: e.target.value })}
                            className="ls-input"
                            placeholder="Feedback for the student"
                          />
                        </div>
                        <div className="flex flex-col gap-2">
                          <div>
                            <label className="ls-label" htmlFor={`marks-${answer.questionId}`}>Marks awarded</label>
                            <input
                              id={`marks-${answer.questionId}`}
                              type="number"
                              min={0}
                              step="0.5"
                              value={draft.marks ?? ''}
                              onChange={(e) => updateDraft(answer.questionId, { marks: e.target.value })}
                              className="ls-input"
                            />
                          </div>
                          <button
                            onClick={() => saveGrade(answer)}
                            disabled={saving}
                            className="ls-btn-primary justify-center"
                          >
                            <Save className="h-4 w-4" />
                            {saving ? 'Saving...' : 'Save grade'}
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="mt-3 rounded-lg bg-slate-50 p-3 text-xs text-slate-700 dark:bg-slate-900/50 dark:text-slate-200">
                        Selected: {(answer.selectedOptions || []).join(', ') || '—'} • Correct:{' '}
                        {(answer.correctAnswers || []).join(', ') || '—'} • Marks:{' '}
                        {answer.marksAwarded ?? '—'} • {answer.isCorrect ? 'Correct' : 'Incorrect'}
                      </div>
                    )}

                    {answer.instructorFeedback && (
                      <p className="mt-2 text-xs text-slate-500">
                        Previous feedback: {answer.instructorFeedback}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="flex flex-wrap justify-end gap-2">
              <button onClick={() => setSelected(null)} className="ls-btn-secondary">Close</button>
              <button onClick={releaseExam} className="ls-btn-primary">
                {selectedExam?.resultsReleased ? <Unlock className="h-4 w-4" /> : <Lock className="h-4 w-4" />}
                {selectedExam?.resultsReleased ? 'Hide Results' : 'Release Results'}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}