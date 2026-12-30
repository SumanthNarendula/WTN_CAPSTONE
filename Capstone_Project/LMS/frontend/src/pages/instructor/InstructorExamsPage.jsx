import React, { useEffect, useState } from 'react';
import { Plus, Wand2, CheckCircle2, Send, Eye, Pencil } from 'lucide-react';
import api, { extractError } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { PageHeader, Badge, Modal, LoadingSpinner } from '../../components/common/UI';

export default function InstructorExamsPage() {
  const [courses, setCourses] = useState([]);
  const [exams, setExams] = useState([]);
  const [examForm, setExamForm] = useState({ courseId: '', title: '', instructions: '', durationMinutes: 45, maxAttempts: 1 });
  const [genTarget, setGenTarget] = useState(null);
  const [genForm, setGenForm] = useState({ questionCount: 5, easyCount: 2, mediumCount: 2, hardCount: 1, totalMarks: 20, durationMinutes: 45 });
  const [preview, setPreview] = useState(null);
  const [editing, setEditing] = useState(null);
  const [editForm, setEditForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  const load = async () => {
    setLoading(true);
    try {
      const [cRes, eRes] = await Promise.all([
        api.get('/courses', { params: { mine: true, size: 50 } }),
        api.get('/exams'),
      ]);
      const cList = cRes.data?.data?.items || [];
      setCourses(cList);
      if (cList.length && !examForm.courseId) setExamForm((f) => ({ ...f, courseId: cList[0].id }));
      setExams(eRes.data.data || []);
    } catch (err) {
      toast.error(extractError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const createExam = async (e) => {
    e.preventDefault();
    try {
      await api.post('/exams', examForm);
      setExamForm((f) => ({ ...f, title: '', instructions: '' }));
      toast.success('Exam draft created!');
      load();
    } catch (err) {
      toast.error(extractError(err));
    }
  };

  const generatePaper = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post(`/exams/${genTarget.id}/generate-paper`, {
        ...genForm,
        durationMinutes: Number(genForm.durationMinutes),
      });
      setPreview({ examId: genTarget.id, paper: res.data.data });
      toast.success('Balanced paper generated! Preview, edit, then approve before publishing.');
      load();
    } catch (err) {
      toast.error(extractError(err));
    }
  };

  const startEdit = (question) => {
    setEditing(question);
    setEditForm({
      text: question.text || '',
      type: question.type,
      difficulty: question.difficulty,
      marks: question.marks,
      explanation: question.explanation || '',
      optionsText: (question.options || []).join('\n'),
      correctText: (question.correctAnswers || []).join(', '),
    });
  };

  const saveQuestion = async (e) => {
    e.preventDefault();
    if (!editing || !editForm) return;
    const exam = exams.find((x) => x.id === preview?.examId);
    if (!exam) return;
    const descriptive = editForm.type === 'DESCRIPTIVE';
    const options = descriptive ? [] : editForm.optionsText.split('\n').map((s) => s.trim()).filter(Boolean);
    const correctAnswers = descriptive ? [] : editForm.correctText.split(',').map((s) => s.trim()).filter(Boolean);
    try {
      await api.put(`/question-banks/questions/${editing.questionId}`, {
        bankId: null,
        courseId: exam.courseId,
        topic: editing.topic || 'General',
        type: editForm.type,
        difficulty: editForm.difficulty,
        text: editForm.text,
        options,
        correctAnswers,
        marks: Number(editForm.marks),
        explanation: editForm.explanation,
      });
      const res = await api.put(`/exams/${preview.examId}`, {
        courseId: exam.courseId,
        title: exam.title,
        durationMinutes: exam.durationMinutes,
        questionIds: preview.paper.snapshots.map((s) => s.questionId),
      });
      const updated = res.data.data;
      setPreview((current) => current ? {
        examId: current.examId,
        paper: {
          ...current.paper,
          snapshots: updated.paperSnapshot || current.paper.snapshots,
          totalMarks: updated.totalMarks ?? current.paper.totalMarks,
        },
      } : current);
      setEditing(null);
      setEditForm(null);
      toast.success('Question saved and paper refreshed.');
      load();
    } catch (err) {
      toast.error(extractError(err));
    }
  };

  const approvePaper = async (id) => {
    try {
      await api.post(`/exams/${id}/approve-paper`);
      toast.success('Paper approved!');
      load();
    } catch (err) {
      toast.error(extractError(err));
    }
  };

  const publishExam = async (id) => {
    try {
      await api.post(`/exams/${id}/publish`);
      toast.success('Exam published to enrolled students!');
      load();
    } catch (err) {
      toast.error(extractError(err));
    }
  };

  const toggleRelease = async (exam) => {
    try {
      await api.post(`/exams/${exam.id}/release-results`, { released: !exam.resultsReleased });
      toast.success(`Results ${!exam.resultsReleased ? 'released' : 'hidden'}!`);
      load();
    } catch (err) {
      toast.error(extractError(err));
    }
  };

  if (loading) return <LoadingSpinner label="Loading exams..." />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Exams & Dynamic Paper Generator"
        subtitle="Create exams, generate balanced papers from the question bank, preview, approve, and publish."
      />

      <form onSubmit={createExam} className="ls-card p-5 grid gap-3 sm:grid-cols-4 items-end">
        <div>
          <label className="ls-label">Course</label>
          <select value={examForm.courseId} onChange={(e) => setExamForm({ ...examForm, courseId: e.target.value })} className="ls-input">
            {courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
          </select>
        </div>
        <div>
          <label className="ls-label">Exam Title</label>
          <input required value={examForm.title} onChange={(e) => setExamForm({ ...examForm, title: e.target.value })} placeholder="Mid-Term Assessment" className="ls-input" />
        </div>
        <div>
          <label className="ls-label">Duration (min)</label>
          <input type="number" min={5} value={examForm.durationMinutes} onChange={(e) => setExamForm({ ...examForm, durationMinutes: Number(e.target.value) })} className="ls-input" />
        </div>
        <button type="submit" disabled={!examForm.courseId} className="ls-btn-primary">
          <Plus className="h-4 w-4" /> Create Exam
        </button>
      </form>

      <div className="space-y-3">
        {exams.map((ex) => (
          <div key={ex.id} className="ls-card flex flex-wrap items-center justify-between gap-4 p-5">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold">{ex.title}</h3>
                <Badge tone={ex.status === 'PUBLISHED' ? 'emerald' : 'amber'}>{ex.status}</Badge>
                {ex.resultsReleased && <Badge tone="sky">Results Released</Badge>}
              </div>
              <p className="mt-1 text-xs text-slate-500">
                {ex.courseTitle} • {ex.durationMinutes} min • {ex.totalMarks} marks • {ex.paperSnapshot?.length || 0} question(s)
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button onClick={() => setGenTarget(ex)} className="ls-btn-secondary py-1.5 px-3 text-xs">
                <Wand2 className="h-3.5 w-3.5" /> Generate Paper
              </button>
              {ex.status === 'PENDING_APPROVAL' && !ex.paperApproved && (
                <button onClick={() => approvePaper(ex.id)} className="ls-btn-secondary py-1.5 px-3 text-xs">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Approve
                </button>
              )}
              {ex.status !== 'PUBLISHED' && (
                <button onClick={() => publishExam(ex.id)} className="ls-btn-primary py-1.5 px-3 text-xs">
                  <Send className="h-3.5 w-3.5" /> Publish
                </button>
              )}
              {ex.status === 'PUBLISHED' && (
                <button onClick={() => toggleRelease(ex)} className="ls-btn-secondary py-1.5 px-3 text-xs">
                  <Eye className="h-3.5 w-3.5" /> {ex.resultsReleased ? 'Hide Results' : 'Release Results'}
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      <Modal open={!!genTarget} onClose={() => setGenTarget(null)} title={`Generate Balanced Paper — ${genTarget?.title}`}>
        <form onSubmit={generatePaper} className="space-y-4">
          <p className="text-xs text-slate-500">
            Course: {genTarget?.courseTitle} • Questions are drawn only from this course’s bank.
          </p>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="ls-label">Total Questions</label>
              <input type="number" min={1} value={genForm.questionCount} onChange={(e) => setGenForm({ ...genForm, questionCount: Number(e.target.value) })} className="ls-input" />
            </div>
            <div>
              <label className="ls-label">Target Total Marks</label>
              <input type="number" min={1} value={genForm.totalMarks} onChange={(e) => setGenForm({ ...genForm, totalMarks: Number(e.target.value) })} className="ls-input" />
            </div>
          </div>
          <div>
            <label className="ls-label">Duration (min)</label>
            <input type="number" min={5} value={genForm.durationMinutes} onChange={(e) => setGenForm({ ...genForm, durationMinutes: Number(e.target.value) })} className="ls-input" />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="ls-label">Easy</label>
              <input type="number" min={0} value={genForm.easyCount} onChange={(e) => setGenForm({ ...genForm, easyCount: Number(e.target.value) })} className="ls-input" />
            </div>
            <div>
              <label className="ls-label">Medium</label>
              <input type="number" min={0} value={genForm.mediumCount} onChange={(e) => setGenForm({ ...genForm, mediumCount: Number(e.target.value) })} className="ls-input" />
            </div>
            <div>
              <label className="ls-label">Hard</label>
              <input type="number" min={0} value={genForm.hardCount} onChange={(e) => setGenForm({ ...genForm, hardCount: Number(e.target.value) })} className="ls-input" />
            </div>
          </div>
          <button type="submit" className="ls-btn-primary w-full"><Wand2 className="h-4 w-4" /> Generate & Preview</button>
        </form>
      </Modal>

      <Modal open={!!preview} onClose={() => setPreview(null)} title="Generated Paper Preview" maxWidth="max-w-2xl">
        {preview && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <Badge tone="brand">Total Marks: {preview.paper.totalMarks}</Badge>
              {Object.entries(preview.paper.difficultyBreakdown || {}).map(([k, v]) => (
                <Badge key={k} tone="slate">{k}: {v}</Badge>
              ))}
            </div>
            <div className="space-y-2">
              {(preview.paper.snapshots || []).map((q, idx) => (
                <div key={q.questionId} className="rounded-xl border border-slate-200 p-3 text-sm dark:border-slate-800">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="font-bold">Q{idx + 1}. {q.text}</div>
                      <div className="mt-1 text-xs text-slate-500">
                        {q.topic} • {q.type} • {q.difficulty} • {q.marks}m
                      </div>
                      {q.options?.length > 0 && (
                        <div className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                          {q.options.map((option, i) => `${String.fromCharCode(65 + i)}. ${option}`).join('  ')}
                        </div>
                      )}
                    </div>
                    <button type="button" onClick={() => startEdit(q)} className="ls-btn-secondary shrink-0 py-1 px-2 text-xs">
                      <Pencil className="h-3.5 w-3.5" /> Edit
                    </button>
                  </div>
                </div>
              ))}
            </div>
            <div className="flex justify-end gap-2">
              <button onClick={() => setPreview(null)} className="ls-btn-secondary">Close</button>
              <button onClick={() => { approvePaper(preview.examId); setPreview(null); }} className="ls-btn-primary">
                Approve Paper
              </button>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        open={!!editing}
        onClose={() => { setEditing(null); setEditForm(null); }}
        title={`Edit Question ${editing?.questionId || ''}`}
        maxWidth="max-w-2xl"
      >
        {editForm && (
          <form onSubmit={saveQuestion} className="space-y-3">
            <div>
              <label className="ls-label">Question</label>
              <textarea required rows={4} value={editForm.text} onChange={(e) => setEditForm({ ...editForm, text: e.target.value })} className="ls-input" />
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="ls-label">Type</label>
                <select value={editForm.type} onChange={(e) => setEditForm({ ...editForm, type: e.target.value })} className="ls-input">
                  <option value="MCQ">MCQ</option>
                  <option value="MULTI_SELECT">Multiple Select</option>
                  <option value="APTITUDE">Aptitude</option>
                  <option value="DESCRIPTIVE">Descriptive</option>
                </select>
              </div>
              <div>
                <label className="ls-label">Difficulty</label>
                <select value={editForm.difficulty} onChange={(e) => setEditForm({ ...editForm, difficulty: e.target.value })} className="ls-input">
                  <option value="EASY">Easy</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="HARD">Hard</option>
                </select>
              </div>
              <div>
                <label className="ls-label">Marks</label>
                <input type="number" min={0.5} step="0.5" value={editForm.marks} onChange={(e) => setEditForm({ ...editForm, marks: Number(e.target.value) })} className="ls-input" />
              </div>
            </div>
            {editForm.type !== 'DESCRIPTIVE' && (
              <>
                <div>
                  <label className="ls-label">Options (one per line)</label>
                  <textarea rows={4} value={editForm.optionsText} onChange={(e) => setEditForm({ ...editForm, optionsText: e.target.value })} className="ls-input" />
                </div>
                <div>
                  <label className="ls-label">Correct answers (comma-separated)</label>
                  <input value={editForm.correctText} onChange={(e) => setEditForm({ ...editForm, correctText: e.target.value })} className="ls-input" />
                </div>
              </>
            )}
            <div>
              <label className="ls-label">Explanation / key points</label>
              <textarea rows={3} value={editForm.explanation} onChange={(e) => setEditForm({ ...editForm, explanation: e.target.value })} className="ls-input" />
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => { setEditing(null); setEditForm(null); }} className="ls-btn-secondary">Cancel</button>
              <button type="submit" className="ls-btn-primary">Save & Refresh Paper</button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
