import React, { useEffect, useState, useCallback, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Clock, Save, Send, Contrast, Type, ChevronLeft, ChevronRight, AlertTriangle, Maximize2 } from 'lucide-react';
import api, { extractError } from '../../services/api';
import { useTheme } from '../../context/ThemeContext';
import { useToast } from '../../context/ToastContext';
import { Badge, LoadingSpinner } from '../../components/common/UI';
import useProtectedExam from '../../hooks/useProtectedExam';
import ProtectedExamGate from './ProtectedExamGate';
import CameraPreview from '../../components/exams/CameraPreview';

export default function ExamAttemptPage() {
  const { attemptId } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { highContrast, toggleHighContrast, fontScale, setFontScale } = useTheme();

  const [attempt, setAttempt] = useState(null);
  const [answers, setAnswers] = useState({});
  const [currentIndex, setCurrentIndex] = useState(0);
  const [remainingSec, setRemainingSec] = useState(null);
  const [saving, setSaving] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const autoSubmittedRef = useRef(false);
  const { started, start, status, warnings, notice, isFullscreen, requestFullscreen,
        cameraStatus, cameraError, cameraStream, micStatus, micError, startCamera } = useProtectedExam(attemptId);

  useEffect(() => {
    api
      .get(`/attempts/${attemptId}`)
      .then((res) => {
        const a = res.data.data;
        setAttempt(a);
        const map = {};
        (a.savedAnswers || []).forEach((s) => {
          map[s.questionId] = {
            selectedOptions: s.selectedOptions || [],
            textAnswer: s.textAnswer || '',
            codeAnswer: s.codeAnswer || '',
          };
        });
        setAnswers(map);
        const diff = Math.max(0, Math.floor((new Date(a.deadlineAt).getTime() - Date.now()) / 1000));
        setRemainingSec(diff);
      })
      .catch((err) => {
        toast.error(extractError(err));
        navigate('/exams');
      })
      .finally(() => setLoading(false));
  }, [attemptId]);

  const submitExam = useCallback(async (isAuto = false) => {
    if (submitting || autoSubmittedRef.current) return;
    if (isAuto) autoSubmittedRef.current = true;
    setSubmitting(true);
    try {
      await api.post(`/attempts/${attemptId}/submit`);
      toast.success(isAuto ? 'Time expired — exam auto-submitted!' : 'Examination submitted successfully!');
      navigate('/exams');
    } catch (err) {
      toast.error(extractError(err));
    } finally {
      setSubmitting(false);
    }
  }, [attemptId, submitting, navigate, toast]);

  useEffect(() => {
    if (!started || remainingSec === null || !attempt || attempt.status !== 'IN_PROGRESS') return;
    if (remainingSec <= 0) {
      submitExam(true);
      return;
    }
    const timer = setInterval(() => {
      setRemainingSec((s) => (s !== null ? Math.max(0, s - 1) : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [started, remainingSec, attempt, submitExam]);

  const saveAnswer = async (questionId, payload) => {
    setSaving(true);
    try {
      await api.put(`/attempts/${attemptId}/answers`, { questionId, ...payload });
    } catch (err) {
      toast.error(extractError(err));
    } finally {
      setSaving(false);
    }
  };

  const updateOption = (q, opt) => {
    const prev = answers[q.questionId] || { selectedOptions: [], textAnswer: '', codeAnswer: '' };
    let nextOpts;
    if (q.type === 'MULTI_SELECT') {
      nextOpts = prev.selectedOptions.includes(opt)
        ? prev.selectedOptions.filter((o) => o !== opt)
        : [...prev.selectedOptions, opt];
    } else {
      nextOpts = [opt];
    }
    const updated = { ...prev, selectedOptions: nextOpts };
    setAnswers((m) => ({ ...m, [q.questionId]: updated }));
    saveAnswer(q.questionId, updated);
  };

  const updateText = (q, field, val) => {
    const prev = answers[q.questionId] || { selectedOptions: [], textAnswer: '', codeAnswer: '' };
    const updated = { ...prev, [field]: val };
    setAnswers((m) => ({ ...m, [q.questionId]: updated }));
  };

  if (loading || !attempt) return <LoadingSpinner label="Preparing examination environment..." />;

  if (!started) {
    return (
      <ProtectedExamGate
        attempt={attempt}
        status={status}
        notice={notice}
        onStart={() => start()}
        onFallback={() => start({ skipMedia: true })}
      />
    );
  }

  const questions = attempt.questions || [];
  const q = questions[currentIndex];
  const currAns = q ? answers[q.questionId] || { selectedOptions: [], textAnswer: '', codeAnswer: '' } : null;

  const mins = Math.floor((remainingSec ?? 0) / 60);
  const secs = (remainingSec ?? 0) % 60;
  const urgent = remainingSec !== null && remainingSec < 120;

  return (
    <div className="mx-auto max-w-5xl space-y-4">
      {(status === 'FALLBACK' || warnings > 0) && (
        <div className={`flex items-start gap-2 rounded-xl p-3 text-sm ${status === 'FALLBACK'
          ? 'bg-amber-50 text-amber-900 dark:bg-amber-950 dark:text-amber-200'
          : 'bg-rose-50 text-rose-900 dark:bg-rose-950 dark:text-rose-200'}`}>
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            {status === 'FALLBACK'
              ? 'Fallback mode: device monitoring was not started. Tab/visibility monitoring remains active. Contact your instructor if you need an accommodation.'
              : `Protected mode: ${warnings} policy event(s) recorded for instructor review. Do not leave the exam window.`}
          </span>
        </div>
      )}

      {started && !isFullscreen && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-amber-50 p-3 text-sm text-amber-900 dark:bg-amber-950 dark:text-amber-200">
          <div className="flex items-start gap-2">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <div>
              <p className="font-bold">Full-screen mode is not active.</p>
              <p>
                {notice && notice.type.startsWith('FULLSCREEN')
                  ? notice.details
                  : 'Your browser may have blocked full-screen. Click “Return to full-screen” or press F11. The exam timer, auto-save and auto-submit keep working; tab/visibility monitoring remains active.'}
              </p>
            </div>
          </div>
          <button onClick={requestFullscreen} className="ls-btn-secondary py-1.5 px-3 text-xs">
            <Maximize2 className="h-3.5 w-3.5" /> Return to full-screen
          </button>
        </div>
      )}

      <CameraPreview
        stream={cameraStream}
        status={cameraStatus}
        error={cameraError}
        micStatus={micStatus}
        micError={micError}
        onRetry={startCamera}
      />

      {/* Top Accessible Exam Control Bar */}
      <div className="ls-card sticky top-0 z-20 flex flex-wrap items-center justify-between gap-3 p-4">
        <div>
          <h1 className="text-lg font-bold text-slate-900 dark:text-white">{attempt.examTitle}</h1>
          <p className="text-xs text-slate-500">
            Question {currentIndex + 1} of {questions.length}
            {attempt.extraMinutesApplied > 0 ? ` • +${attempt.extraMinutesApplied} min accommodation applied` : ''}
            {saving ? ' • Saving...' : ' • Auto-saved'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setFontScale((s) => (s >= 130 ? 100 : s + 15))}
            aria-label="Adjust text size"
            className="ls-btn-secondary py-1.5 px-2.5 text-xs"
          >
            <Type className="h-3.5 w-3.5" /> {fontScale}%
          </button>
          <button
            onClick={toggleHighContrast}
            aria-label="Toggle high contrast mode"
            className={`ls-btn-secondary py-1.5 px-2.5 text-xs ${highContrast ? 'border-brand-500 text-brand-700' : ''}`}
          >
            <Contrast className="h-3.5 w-3.5" /> Contrast
          </button>
          <Badge tone={isFullscreen ? 'emerald' : 'amber'}>
            {isFullscreen ? 'Full-screen: On' : 'Full-screen: Off'}
          </Badge>
          <div
            role="timer"
            aria-live="polite"
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 font-mono text-sm font-bold ${
              urgent ? 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300' : 'bg-brand-50 text-brand-700 dark:bg-brand-950 dark:text-brand-300'
            }`}
          >
            <Clock className="h-4 w-4" />
            {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
          </div>
          <button onClick={() => submitExam(false)} disabled={submitting} className="ls-btn-primary py-2">
            <Send className="h-4 w-4" /> Submit
          </button>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-4">
        {/* Question Navigator */}
        <div className="ls-card p-4 lg:col-span-1">
          <p className="mb-3 text-xs font-bold uppercase tracking-wide text-slate-500">Questions</p>
          <div className="grid grid-cols-5 gap-2">
            {questions.map((item, idx) => {
              const answered = answers[item.questionId]?.selectedOptions?.length > 0
                || answers[item.questionId]?.textAnswer?.trim()
                || answers[item.questionId]?.codeAnswer?.trim();
              return (
                <button
                  key={item.questionId}
                  onClick={() => setCurrentIndex(idx)}
                  aria-label={`Go to question ${idx + 1}`}
                  className={`h-9 rounded-lg text-xs font-bold transition ${
                    idx === currentIndex
                      ? 'bg-brand-600 text-white'
                      : answered
                      ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Question */}
        <div className="ls-card p-6 lg:col-span-3">
          {q ? (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="brand">{q.type}</Badge>
                <Badge tone="slate">{q.topic}</Badge>
                <Badge tone={q.difficulty === 'HARD' ? 'rose' : q.difficulty === 'MEDIUM' ? 'amber' : 'emerald'}>
                  {q.difficulty}
                </Badge>
                <span className="ml-auto text-xs font-semibold text-slate-500">{q.marks} mark(s)</span>
              </div>

              <p className="text-base font-semibold leading-relaxed text-slate-900 dark:text-white">
                {currentIndex + 1}. {q.text}
              </p>

              {(q.type === 'MCQ' || q.type === 'MULTI_SELECT' || q.type === 'APTITUDE') && (
                <fieldset className="space-y-2.5">
                  <legend className="sr-only">Answer options</legend>
                  {(q.options || []).map((opt) => {
                    const checked = currAns.selectedOptions.includes(opt);
                    return (
                      <label
                        key={opt}
                        className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3.5 text-sm transition ${
                          checked
                            ? 'border-brand-500 bg-brand-50/70 dark:bg-brand-500/15'
                            : 'border-slate-200 hover:border-slate-300 dark:border-slate-700'
                        }`}
                      >
                        <input
                          type={q.type === 'MULTI_SELECT' ? 'checkbox' : 'radio'}
                          name={`q-${q.questionId}`}
                          checked={checked}
                          onChange={() => updateOption(q, opt)}
                          className="h-4 w-4 accent-brand-600"
                        />
                        <span>{opt}</span>
                      </label>
                    );
                  })}
                </fieldset>
              )}

              {q.type === 'DESCRIPTIVE' && (
                <div>
                  <textarea
                    rows={6}
                    value={currAns.textAnswer}
                    onChange={(e) => updateText(q, 'textAnswer', e.target.value)}
                    onBlur={() => saveAnswer(q.questionId, answers[q.questionId] || {})}
                    placeholder="Write your detailed answer here..."
                    className="ls-input"
                  />
                  <button
                    onClick={() => saveAnswer(q.questionId, currAns)}
                    className="ls-btn-secondary mt-2 py-1.5 text-xs"
                  >
                    <Save className="h-3.5 w-3.5" /> Save Answer
                  </button>
                </div>
              )}

              {q.type === 'CODING' && (
                <div>
                  <textarea
                    rows={10}
                    value={currAns.codeAnswer || q.starterCode || ''}
                    onChange={(e) => updateText(q, 'codeAnswer', e.target.value)}
                    onBlur={() => saveAnswer(q.questionId, answers[q.questionId] || {})}
                    className="ls-input font-mono text-xs"
                  />
                  <button
                    onClick={() => saveAnswer(q.questionId, currAns)}
                    className="ls-btn-secondary mt-2 py-1.5 text-xs"
                  >
                    <Save className="h-3.5 w-3.5" /> Save Code
                  </button>
                </div>
              )}

              <div className="flex justify-between border-t border-slate-100 pt-4 dark:border-slate-800">
                <button
                  disabled={currentIndex === 0}
                  onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
                  className="ls-btn-secondary"
                >
                  <ChevronLeft className="h-4 w-4" /> Previous
                </button>
                <button
                  disabled={currentIndex === questions.length - 1}
                  onClick={() => setCurrentIndex((i) => Math.min(questions.length - 1, i + 1))}
                  className="ls-btn-primary"
                >
                  Next <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          ) : (
            <p className="text-sm text-slate-500">No questions found in this exam snapshot.</p>
          )}
        </div>
      </div>
    </div>
  );
}
