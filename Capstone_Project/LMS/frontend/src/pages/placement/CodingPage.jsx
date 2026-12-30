import React, { useEffect, useState } from 'react';
import { Code2, Send, ShieldAlert, History } from 'lucide-react';
import api, { extractError } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { PageHeader, Badge, LoadingSpinner } from '../../components/common/UI';

export default function CodingPage() {
  const { user } = useAuth();
  const toast = useToast();
  const [challenges, setChallenges] = useState([]);
  const [selected, setSelected] = useState(null);
  const [language, setLanguage] = useState('java');
  const [code, setCode] = useState('');
  const [submissions, setSubmissions] = useState([]);
  const [similarity, setSimilarity] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get('/challenges'), api.get('/submissions/me')])
      .then(([cRes, sRes]) => {
        const list = cRes.data.data || [];
        setChallenges(list);
        if (list.length > 0) {
          setSelected(list[0]);
          setCode(list[0].starterCode || '');
        }
        setSubmissions(sRes.data.data || []);
      })
      .catch((err) => toast.error(extractError(err)))
      .finally(() => setLoading(false));
  }, []);

  const selectChallenge = (c) => {
    setSelected(c);
    setCode(c.starterCode || '');
    if (user?.role !== 'STUDENT') {
      api.get(`/challenges/${c.id}/similarity-reports`).then((r) => setSimilarity(r.data.data || [])).catch(() => {});
    }
  };

  const handleSubmit = async () => {
    if (!selected || !code.trim()) return;
    setSubmitting(true);
    try {
      const res = await api.post(`/challenges/${selected.id}/submit`, { language, sourceCode: code });
      const sub = res.data.data;
      setSubmissions((prev) => [sub, ...prev]);
      toast.info(sub.outputMessage || `Submission status: ${sub.status}`);
    } catch (err) {
      toast.error(extractError(err));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading coding challenges..." />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Coding Practice & Similarity Review"
        subtitle="Untrusted code is never executed inside Spring Boot — submissions delegate to an isolated runner service."
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="ls-card p-4 space-y-2 lg:col-span-1">
          <h2 className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500">Challenges</h2>
          {challenges.map((c) => (
            <button
              key={c.id}
              onClick={() => selectChallenge(c)}
              className={`w-full rounded-xl border p-3 text-left transition ${
                selected?.id === c.id
                  ? 'border-brand-500 bg-brand-50/60 dark:bg-brand-500/15'
                  : 'border-slate-100 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/50'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold">{c.title}</span>
                <Badge tone={c.difficulty === 'HARD' ? 'rose' : c.difficulty === 'MEDIUM' ? 'amber' : 'emerald'}>
                  {c.difficulty}
                </Badge>
              </div>
              <p className="mt-1 text-xs text-slate-500">{c.topic}</p>
            </button>
          ))}
        </div>

        <div className="ls-card p-5 lg:col-span-2 space-y-4">
          {selected ? (
            <>
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-xl font-bold text-slate-900 dark:text-white">{selected.title}</h2>
                  <Badge tone="brand">{selected.topic}</Badge>
                </div>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{selected.description}</p>
                {selected.constraints && (
                  <p className="mt-2 text-xs text-slate-500">Constraints: {selected.constraints}</p>
                )}
              </div>

              {(selected.examples || []).map((ex, idx) => (
                <div key={idx} className="rounded-xl bg-slate-50 p-3 text-xs font-mono dark:bg-slate-800/60">
                  <div><strong>Input:</strong> {ex.input}</div>
                  <div><strong>Output:</strong> {ex.output}</div>
                  {ex.explanation && <div className="mt-1 font-sans text-slate-500">{ex.explanation}</div>}
                </div>
              ))}

              <div className="flex flex-wrap items-center justify-between gap-2">
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="ls-input w-36 py-2"
                >
                  {(selected.supportedLanguages || ['java', 'python', 'javascript', 'cpp']).map((l) => (
                    <option key={l} value={l}>{l.toUpperCase()}</option>
                  ))}
                </select>
                <button onClick={handleSubmit} disabled={submitting} className="ls-btn-primary">
                  <Send className="h-4 w-4" /> {submitting ? 'Submitting...' : 'Submit Solution'}
                </button>
              </div>

              <textarea
                rows={12}
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className="ls-input font-mono text-xs leading-relaxed"
                spellCheck={false}
              />
            </>
          ) : (
            <div className="py-12 text-center text-slate-500">
              <Code2 className="mx-auto mb-2 h-8 w-8 text-slate-300" />
              Select a coding challenge to begin.
            </div>
          )}
        </div>
      </div>

      <div className="ls-card p-5">
        <h2 className="mb-3 flex items-center gap-2 text-base font-bold"><History className="h-4 w-4" /> My Recent Submissions</h2>
        {submissions.length === 0 ? (
          <p className="text-sm text-slate-500">No submissions recorded yet.</p>
        ) : (
          <div className="space-y-2">
            {submissions.slice(0, 6).map((s) => (
              <div key={s.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-100 p-3 dark:border-slate-800">
                <div>
                  <p className="text-sm font-semibold">{s.challengeTitle} <span className="text-xs font-normal text-slate-500">({s.language})</span></p>
                  <p className="text-xs text-slate-500">{s.outputMessage}</p>
                </div>
                <Badge tone={s.status === 'ACCEPTED' ? 'emerald' : 'amber'}>{s.status}</Badge>
              </div>
            ))}
          </div>
        )}
      </div>

      {user?.role !== 'STUDENT' && similarity.length > 0 && (
        <div className="ls-card p-5">
          <h2 className="mb-2 flex items-center gap-2 text-base font-bold text-amber-700 dark:text-amber-400">
            <ShieldAlert className="h-4 w-4" /> Similarity Review Signals (Instructor Only)
          </h2>
          <p className="mb-3 text-xs text-slate-500">
            Review signals only — NOT automatic proof of misconduct or plagiarism.
          </p>
          <div className="space-y-2">
            {similarity.map((rep) => (
              <div key={rep.id} className="flex items-center justify-between rounded-xl border border-amber-200 bg-amber-50/40 p-3 text-sm dark:border-amber-900 dark:bg-amber-950/20">
                <span>Submission {rep.submissionId.slice(-6)} vs {rep.comparedSubmissionId.slice(-6)}</span>
                <Badge tone="amber">{rep.similarityScore}% • {rep.reviewLevel}</Badge>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
