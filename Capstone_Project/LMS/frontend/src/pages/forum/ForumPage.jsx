import React, { useEffect, useState } from 'react';
import { MessageSquare, Plus, ThumbsUp, CheckCircle2, Flag, Search } from 'lucide-react';
import api, { extractError } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { PageHeader, Badge, Modal, LoadingSpinner } from '../../components/common/UI';

export default function ForumPage() {
  const { user } = useAuth();
  const toast = useToast();
  const [questions, setQuestions] = useState([]);
  const [search, setSearch] = useState('');
  const [openCreate, setOpenCreate] = useState(false);
  const [newQ, setNewQ] = useState({ title: '', body: '', tags: '' });
  const [active, setActive] = useState(null);
  const [answerText, setAnswerText] = useState('');
  const [loading, setLoading] = useState(true);

  const load = async (q = '') => {
    setLoading(true);
    try {
      const res = await api.get('/forum/questions', { params: { q: q || undefined } });
      setQuestions(res.data?.data?.items || []);
    } catch (err) {
      toast.error(extractError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const createQuestion = async (e) => {
    e.preventDefault();
    try {
      await api.post('/forum/questions', {
        title: newQ.title,
        body: newQ.body,
        tags: newQ.tags.split(',').map((t) => t.trim()).filter(Boolean),
      });
      setOpenCreate(false);
      setNewQ({ title: '', body: '', tags: '' });
      toast.success('Question posted!');
      load();
    } catch (err) {
      toast.error(extractError(err));
    }
  };

  const openThread = async (id) => {
    try {
      const res = await api.get(`/forum/questions/${id}`);
      setActive(res.data.data);
    } catch (err) {
      toast.error(extractError(err));
    }
  };

  const postAnswer = async (e) => {
    e.preventDefault();
    if (!active || !answerText.trim()) return;
    try {
      await api.post(`/forum/questions/${active.question.id}/answers`, { body: answerText });
      setAnswerText('');
      toast.success('Answer posted!');
      openThread(active.question.id);
    } catch (err) {
      toast.error(extractError(err));
    }
  };

  const vote = async (answerId, value) => {
    try {
      await api.post(`/forum/answers/${answerId}/vote`, { value });
      openThread(active.question.id);
    } catch (err) {
      toast.error(extractError(err));
    }
  };

  const accept = async (answerId) => {
    try {
      await api.post(`/forum/answers/${answerId}/accept`);
      toast.success('Answer marked accepted!');
      openThread(active.question.id);
    } catch (err) {
      toast.error(extractError(err));
    }
  };

  const report = async (questionId) => {
    const reason = window.prompt('Reason for reporting this question:');
    if (!reason) return;
    try {
      await api.post(`/forum/questions/${questionId}/report`, { reason });
      toast.success('Reported for moderator review.');
    } catch (err) {
      toast.error(extractError(err));
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Doubt Discussion Forum"
        subtitle="Ask academic or coding questions, vote helpful answers, and collaborate with peers and instructors."
        action={
          <button onClick={() => setOpenCreate(true)} className="ls-btn-primary">
            <Plus className="h-4 w-4" /> Ask Question
          </button>
        }
      />

      <form onSubmit={(e) => { e.preventDefault(); load(search); }} className="flex gap-2">
        <div className="relative max-w-md flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search discussions..." className="ls-input pl-10" />
        </div>
        <button type="submit" className="ls-btn-secondary">Search</button>
      </form>

      {loading ? (
        <LoadingSpinner label="Loading discussions..." />
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="space-y-3">
            {questions.length === 0 ? (
              <div className="ls-card p-8 text-center text-sm text-slate-500">
                <MessageSquare className="mx-auto mb-2 h-8 w-8 text-slate-300" />
                No questions yet. Start the conversation!
              </div>
            ) : (
              questions.map((q) => (
                <button
                  key={q.id}
                  onClick={() => openThread(q.id)}
                  className={`ls-card block w-full p-4 text-left transition hover:border-brand-300 ${
                    active?.question?.id === q.id ? 'border-brand-500' : ''
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">{q.title}</h3>
                    {q.acceptedAnswerId && <Badge tone="emerald">Solved</Badge>}
                  </div>
                  <p className="mt-1 line-clamp-2 text-xs text-slate-500">{q.body}</p>
                  <div className="mt-3 flex items-center justify-between text-xs text-slate-400">
                    <span>{q.authorName} ({q.authorRole})</span>
                    <span>{q.answerCount || 0} answer(s)</span>
                  </div>
                </button>
              ))
            )}
          </div>

          <div className="ls-card p-5">
            {!active ? (
              <div className="py-12 text-center text-sm text-slate-500">Select a question to view answers.</div>
            ) : (
              <div className="space-y-4">
                <div className="border-b border-slate-100 pb-4 dark:border-slate-800">
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="text-lg font-bold">{active.question.title}</h2>
                    <button onClick={() => report(active.question.id)} aria-label="Report question" className="text-slate-400 hover:text-rose-500">
                      <Flag className="h-4 w-4" />
                    </button>
                  </div>
                  <p className="mt-2 whitespace-pre-wrap text-sm text-slate-600 dark:text-slate-300">{active.question.body}</p>
                </div>

                <div className="space-y-3">
                  {(active.answers || []).map((a) => (
                    <div key={a.id} className={`rounded-xl border p-3.5 ${a.accepted ? 'border-emerald-300 bg-emerald-50/40 dark:border-emerald-900 dark:bg-emerald-950/20' : 'border-slate-100 dark:border-slate-800'}`}>
                      <p className="whitespace-pre-wrap text-sm">{a.body}</p>
                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                        <span>{a.authorName} ({a.authorRole})</span>
                        <div className="flex items-center gap-2">
                          <button onClick={() => vote(a.id, 1)} className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2 py-1 hover:bg-slate-200 dark:bg-slate-800">
                            <ThumbsUp className="h-3.5 w-3.5" /> {a.voteScore}
                          </button>
                          {!a.accepted && (active.question.authorId === user?.id || user?.role !== 'STUDENT') && (
                            <button onClick={() => accept(a.id)} className="inline-flex items-center gap-1 rounded-lg bg-emerald-100 px-2 py-1 text-emerald-700 hover:bg-emerald-200">
                              <CheckCircle2 className="h-3.5 w-3.5" /> Accept
                            </button>
                          )}
                          {a.accepted && <Badge tone="emerald">Accepted</Badge>}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <form onSubmit={postAnswer} className="space-y-2 border-t border-slate-100 pt-4 dark:border-slate-800">
                  <textarea
                    rows={3}
                    required
                    value={answerText}
                    onChange={(e) => setAnswerText(e.target.value)}
                    placeholder="Write a helpful answer..."
                    className="ls-input"
                  />
                  <button type="submit" className="ls-btn-primary">Post Answer</button>
                </form>
              </div>
            )}
          </div>
        </div>
      )}

      <Modal open={openCreate} onClose={() => setOpenCreate(false)} title="Ask a Doubt">
        <form onSubmit={createQuestion} className="space-y-4">
          <div>
            <label className="ls-label">Question Title</label>
            <input required value={newQ.title} onChange={(e) => setNewQ({ ...newQ, title: e.target.value })} className="ls-input" />
          </div>
          <div>
            <label className="ls-label">Details</label>
            <textarea required rows={4} value={newQ.body} onChange={(e) => setNewQ({ ...newQ, body: e.target.value })} className="ls-input" />
          </div>
          <div>
            <label className="ls-label">Tags (comma separated)</label>
            <input value={newQ.tags} onChange={(e) => setNewQ({ ...newQ, tags: e.target.value })} placeholder="java, mongodb, dsa" className="ls-input" />
          </div>
          <button type="submit" className="ls-btn-primary w-full">Post Question</button>
        </form>
      </Modal>
    </div>
  );
}
