import React, { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import api, { extractError } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { PageHeader, Badge, LoadingSpinner } from '../../components/common/UI';

export default function QuestionBankPage() {
  const [courses, setCourses] = useState([]);
  const [courseId, setCourseId] = useState('');
  const [questions, setQuestions] = useState([]);
  const [form, setForm] = useState({
    topic: '',
    type: 'MCQ',
    difficulty: 'EASY',
    text: '',
    optionsText: '',
    correctText: '',
    marks: 2,
    explanation: '',
  });
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  useEffect(() => {
    api.get('/courses', { params: { mine: true, size: 50 } })
      .then((res) => {
        const list = res.data?.data?.items || [];
        setCourses(list);
        if (list.length > 0) setCourseId(list[0].id);
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!courseId) return;
    api.get(`/question-banks/courses/${courseId}/questions`)
      .then((res) => setQuestions(res.data.data || []))
      .catch(() => {});
  }, [courseId]);

  const addQuestion = async (e) => {
    e.preventDefault();
    if (!courseId) return;
    try {
      const res = await api.post('/question-banks/questions', {
        courseId,
        topic: form.topic,
        type: form.type,
        difficulty: form.difficulty,
        text: form.text,
        options: form.optionsText.split('\n').map((s) => s.trim()).filter(Boolean),
        correctAnswers: form.correctText.split(',').map((s) => s.trim()).filter(Boolean),
        marks: Number(form.marks),
        explanation: form.explanation,
      });
      setQuestions((prev) => [res.data.data, ...prev]);
      setForm({ ...form, text: '', optionsText: '', correctText: '', explanation: '' });
      toast.success('Question added to bank!');
    } catch (err) {
      toast.error(extractError(err));
    }
  };

  const remove = async (id) => {
    try {
      await api.delete(`/question-banks/questions/${id}`);
      setQuestions((prev) => prev.filter((q) => q.id !== id));
    } catch (err) {
      toast.error(extractError(err));
    }
  };

  if (loading) return <LoadingSpinner label="Loading question banks..." />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Question Bank"
        subtitle="Manage reusable questions used by the Dynamic Question Paper Generator."
      />

      <div className="max-w-xs">
        <label className="ls-label">Select Course</label>
        <select value={courseId} onChange={(e) => setCourseId(e.target.value)} className="ls-input">
          {courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
        </select>
      </div>

      <form onSubmit={addQuestion} className="ls-card p-5 space-y-4">
        <h2 className="text-base font-bold flex items-center gap-2"><Plus className="h-4 w-4" /> Add Question</h2>
        <div className="grid gap-3 sm:grid-cols-4">
          <input required placeholder="Topic (e.g. Arrays)" value={form.topic} onChange={(e) => setForm({ ...form, topic: e.target.value })} className="ls-input" />
          <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="ls-input">
            <option value="MCQ">MCQ</option>
            <option value="MULTI_SELECT">Multiple Select</option>
            <option value="APTITUDE">Aptitude</option>
            <option value="CODING">Coding</option>
            <option value="DESCRIPTIVE">Descriptive</option>
          </select>
          <select value={form.difficulty} onChange={(e) => setForm({ ...form, difficulty: e.target.value })} className="ls-input">
            <option value="EASY">Easy</option>
            <option value="MEDIUM">Medium</option>
            <option value="HARD">Hard</option>
          </select>
          <input type="number" min={1} step="0.5" value={form.marks} onChange={(e) => setForm({ ...form, marks: e.target.value })} placeholder="Marks" className="ls-input" />
        </div>
        <textarea required rows={2} placeholder="Question prompt..." value={form.text} onChange={(e) => setForm({ ...form, text: e.target.value })} className="ls-input" />
        {(form.type === 'MCQ' || form.type === 'MULTI_SELECT' || form.type === 'APTITUDE') && (
          <div className="grid gap-3 sm:grid-cols-2">
            <textarea rows={3} placeholder="Options (one per line)" value={form.optionsText} onChange={(e) => setForm({ ...form, optionsText: e.target.value })} className="ls-input" />
            <input placeholder="Correct answer(s), comma separated" value={form.correctText} onChange={(e) => setForm({ ...form, correctText: e.target.value })} className="ls-input" />
          </div>
        )}
        <input placeholder="Explanation (shown after result release)" value={form.explanation} onChange={(e) => setForm({ ...form, explanation: e.target.value })} className="ls-input" />
        <button type="submit" disabled={!courseId} className="ls-btn-primary">Add Question</button>
      </form>

      <div className="space-y-2.5">
        {questions.map((q) => (
          <div key={q.id} className="ls-card flex items-start justify-between gap-4 p-4">
            <div>
              <div className="mb-1 flex flex-wrap gap-1.5">
                <Badge tone="brand">{q.type}</Badge>
                <Badge tone={q.difficulty === 'HARD' ? 'rose' : q.difficulty === 'MEDIUM' ? 'amber' : 'emerald'}>{q.difficulty}</Badge>
                <Badge tone="slate">{q.topic}</Badge>
                <span className="text-xs text-slate-500">{q.marks} mark(s)</span>
              </div>
              <p className="text-sm font-medium">{q.text}</p>
            </div>
            <button onClick={() => remove(q.id)} aria-label="Delete question" className="text-slate-400 hover:text-rose-600">
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
