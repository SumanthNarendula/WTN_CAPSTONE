import React, { useEffect, useState } from 'react';
import { Brain, RefreshCw, Calendar, CheckCircle2, Plus } from 'lucide-react';
import api, { extractError } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { PageHeader, Badge, LoadingSpinner } from '../../components/common/UI';

export default function SmartLearningPage() {
  const [gaps, setGaps] = useState([]);
  const [paths, setPaths] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newTask, setNewTask] = useState({ title: '', topic: '', priority: 'MEDIUM' });
  const toast = useToast();

  const load = async () => {
    setLoading(true);
    try {
      const [g, p, t] = await Promise.all([
        api.get('/knowledge-gaps/me'),
        api.get('/learning-paths/me'),
        api.get('/revision-tasks'),
      ]);
      setGaps(g.data.data || []);
      setPaths(p.data.data || []);
      setTasks(t.data.data || []);
    } catch (err) {
      toast.error(extractError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const analyzeGaps = async () => {
    try {
      const res = await api.post('/knowledge-gaps/analyze');
      setGaps(res.data.data || []);
      toast.success('Knowledge gaps analyzed from your assessment results!');
    } catch (err) {
      toast.error(extractError(err));
    }
  };

  const generatePath = async () => {
    try {
      await api.post('/learning-paths/generate', { title: 'Personalized Study Roadmap' });
      toast.success('Learning path generated!');
      load();
    } catch (err) {
      toast.error(extractError(err));
    }
  };

  const generatePlan = async () => {
    try {
      await api.post('/study-plans/generate', { title: '7-Day Focused Revision Plan', days: 7, dailyMinutes: 60 });
      toast.success('7-day revision plan created!');
      load();
    } catch (err) {
      toast.error(extractError(err));
    }
  };

  const updateTaskStatus = async (id, status) => {
    try {
      await api.patch(`/revision-tasks/${id}`, { status });
      setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, status } : t)));
    } catch (err) {
      toast.error(extractError(err));
    }
  };

  const addTask = async (e) => {
    e.preventDefault();
    if (!newTask.title.trim()) return;
    try {
      const res = await api.post('/revision-tasks', newTask);
      setTasks((prev) => [...prev, res.data.data]);
      setNewTask({ title: '', topic: '', priority: 'MEDIUM' });
      toast.success('Revision task added');
    } catch (err) {
      toast.error(extractError(err));
    }
  };

  if (loading) return <LoadingSpinner label="Loading smart learning insights..." />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Smart Learning & Revision Scheduler"
        subtitle="Identify weak topics from assessment history and follow structured daily revision tasks. Recommendations are guidance, not guaranteed predictions."
        action={
          <div className="flex flex-wrap gap-2">
            <button onClick={analyzeGaps} className="ls-btn-secondary">
              <RefreshCw className="h-4 w-4" /> Analyze Gaps
            </button>
            <button onClick={generatePath} className="ls-btn-secondary">
              <Brain className="h-4 w-4" /> Learning Path
            </button>
            <button onClick={generatePlan} className="ls-btn-primary">
              <Calendar className="h-4 w-4" /> Generate 7-Day Plan
            </button>
          </div>
        }
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="ls-card p-5">
          <h2 className="mb-3 text-base font-bold text-slate-900 dark:text-white">Knowledge Gaps</h2>
          {gaps.length === 0 ? (
            <p className="text-sm text-slate-500">Complete an examination and click "Analyze Gaps" to identify focus topics.</p>
          ) : (
            <div className="space-y-3">
              {gaps.map((g) => (
                <div key={g.id} className="rounded-xl border border-slate-100 p-3.5 dark:border-slate-800">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-900 dark:text-white">{g.topic}</span>
                    <Badge tone={g.severity === 'HIGH' ? 'rose' : g.severity === 'MEDIUM' ? 'amber' : 'emerald'}>
                      {g.accuracyPercent}% • {g.severity}
                    </Badge>
                  </div>
                  <p className="mt-1 text-xs text-slate-500">{g.recommendedAction}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="ls-card p-5">
          <h2 className="mb-3 text-base font-bold text-slate-900 dark:text-white">Recommended Learning Path</h2>
          {paths.length === 0 ? (
            <p className="text-sm text-slate-500">Click "Learning Path" to generate an ordered study roadmap.</p>
          ) : (
            <ol className="space-y-2.5">
              {(paths[0].steps || []).map((step) => (
                <li key={step.order} className="flex items-start gap-3 rounded-xl border border-slate-100 p-3 dark:border-slate-800">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-100 text-xs font-bold text-brand-700">
                    {step.order}
                  </span>
                  <div>
                    <p className="text-sm font-semibold">{step.title}</p>
                    <p className="text-xs text-slate-500">{step.reason}</p>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </div>
      </div>

      <div className="ls-card p-5">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">Revision Tasks</h2>
          <form onSubmit={addTask} className="flex flex-wrap gap-2">
            <input
              value={newTask.title}
              onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
              placeholder="Add task..."
              className="ls-input w-48 py-1.5"
            />
            <input
              value={newTask.topic}
              onChange={(e) => setNewTask({ ...newTask, topic: e.target.value })}
              placeholder="Topic"
              className="ls-input w-32 py-1.5"
            />
            <button type="submit" className="ls-btn-primary py-1.5 px-3 text-xs">
              <Plus className="h-3.5 w-3.5" /> Add
            </button>
          </form>
        </div>
        {tasks.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-500">No revision tasks scheduled yet.</p>
        ) : (
          <div className="space-y-2">
            {tasks.map((task) => (
              <div key={task.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-100 p-3 dark:border-slate-800">
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => updateTaskStatus(task.id, task.status === 'COMPLETED' ? 'PENDING' : 'COMPLETED')}
                    aria-label="Toggle task completion"
                  >
                    <CheckCircle2 className={`h-5 w-5 ${task.status === 'COMPLETED' ? 'text-emerald-500' : 'text-slate-300'}`} />
                  </button>
                  <div>
                    <p className={`text-sm font-semibold ${task.status === 'COMPLETED' ? 'line-through text-slate-400' : ''}`}>
                      {task.title}
                    </p>
                    <p className="text-xs text-slate-500">{task.topic} • Due: {task.dueDate}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge tone={task.status === 'COMPLETED' ? 'emerald' : 'slate'}>{task.status}</Badge>
                  {task.status === 'PENDING' && (
                    <button onClick={() => updateTaskStatus(task.id, 'POSTPONED')} className="ls-btn-ghost py-1 px-2 text-xs">
                      Postpone
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
