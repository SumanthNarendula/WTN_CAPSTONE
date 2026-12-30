import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Circle, FileText, Video, ExternalLink, BookOpen } from 'lucide-react';
import api, { extractError } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { Badge, ProgressBar, LoadingSpinner } from '../../components/common/UI';

export default function CourseDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const toast = useToast();
  const [course, setCourse] = useState(null);
  const [lessons, setLessons] = useState([]);
  const [progress, setProgress] = useState({ enrolled: false, progressPercent: 0, completedLessonIds: [] });
  const [activeLesson, setActiveLesson] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const [cRes, lRes, pRes] = await Promise.all([
        api.get(`/courses/${id}`),
        api.get(`/courses/${id}/lessons`),
        api.get(`/courses/${id}/progress`).catch(() => ({ data: { data: { enrolled: false, progressPercent: 0, completedLessonIds: [] } } })),
      ]);
      setCourse(cRes.data.data);
      const lessonList = lRes.data.data || [];
      setLessons(lessonList);
      setActiveLesson((prev) => prev || lessonList[0] || null);
      setProgress(pRes.data.data);
    } catch (err) {
      toast.error(extractError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [id]);

  const handleEnroll = async () => {
    try {
      await api.post(`/courses/${id}/enroll`);
      toast.success('Enrolled in course!');
      load();
    } catch (err) {
      toast.error(extractError(err));
    }
  };

  const handleComplete = async (lessonId) => {
    try {
      const res = await api.post(`/lessons/${lessonId}/complete`);
      toast.success('Lesson marked complete!');
      setProgress((prev) => ({
        ...prev,
        progressPercent: res.data.data.progressPercent,
        completedLessons: res.data.data.completedLessons,
        totalLessons: res.data.data.totalLessons,
        completedLessonIds: Array.from(new Set([...(prev.completedLessonIds || []), lessonId])),
      }));
    } catch (err) {
      toast.error(extractError(err));
    }
  };

  if (loading) return <LoadingSpinner label="Loading course..." />;
  if (!course) return <div className="ls-card p-6 text-center">Course not found.</div>;

  const doneSet = new Set(progress.completedLessonIds || []);

  return (
    <div>
      <Link to="/courses" className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-900 dark:hover:text-white">
        <ArrowLeft className="h-4 w-4" /> Back to Courses
      </Link>

      <div className="ls-card mb-6 p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="mb-2 flex items-center gap-2">
              <Badge tone="brand">{course.category}</Badge>
              <Badge tone="slate">{course.level}</Badge>
              <Badge tone={course.status === 'PUBLISHED' ? 'emerald' : 'amber'}>{course.status}</Badge>
            </div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{course.title}</h1>
            <p className="mt-2 max-w-3xl text-sm text-slate-600 dark:text-slate-400">{course.description}</p>
            <p className="mt-2 text-xs text-slate-500">Instructor: {course.instructorName || 'Assigned Faculty'}</p>
          </div>
          {user?.role === 'STUDENT' && !progress.enrolled && (
            <button onClick={handleEnroll} className="ls-btn-primary shrink-0">Enroll Now</button>
          )}
        </div>
        {progress.enrolled && (
          <div className="mt-5 max-w-md">
            <ProgressBar
              value={progress.progressPercent}
              label={`Your Progress (${progress.completedLessons || doneSet.size}/${lessons.length} lessons)`}
            />
          </div>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="ls-card p-4 lg:col-span-1">
          <h2 className="mb-3 text-sm font-bold uppercase tracking-wide text-slate-500">Course Lessons</h2>
          {lessons.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-500">No lessons added yet.</p>
          ) : (
            <ul className="space-y-1.5">
              {lessons.map((l) => {
                const isDone = doneSet.has(l.id);
                const isActive = activeLesson?.id === l.id;
                return (
                  <li key={l.id}>
                    <button
                      onClick={() => setActiveLesson(l)}
                      className={`flex w-full items-start gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm transition ${
                        isActive
                          ? 'bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800'
                      }`}
                    >
                      {isDone ? (
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                      ) : (
                        <Circle className="mt-0.5 h-4 w-4 shrink-0 text-slate-300" />
                      )}
                      <div className="min-w-0">
                        <p className="truncate font-semibold">{l.title}</p>
                        <p className="text-xs text-slate-500">{l.sectionTitle} • {l.durationMinutes} min</p>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="ls-card p-6 lg:col-span-2">
          {!activeLesson ? (
            <div className="py-12 text-center text-slate-500">
              <BookOpen className="mx-auto mb-2 h-8 w-8 text-slate-300" />
              Select a lesson to start learning.
            </div>
          ) : (
            <div>
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4 dark:border-slate-800">
                <div>
                  <span className="text-xs font-semibold uppercase text-brand-600">{activeLesson.sectionTitle}</span>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-white">{activeLesson.title}</h2>
                </div>
                {progress.enrolled && !doneSet.has(activeLesson.id) && (
                  <button onClick={() => handleComplete(activeLesson.id)} className="ls-btn-primary">
                    <CheckCircle2 className="h-4 w-4" /> Mark Complete
                  </button>
                )}
                {doneSet.has(activeLesson.id) && <Badge tone="emerald">Completed</Badge>}
              </div>

              {activeLesson.description && (
                <p className="mb-4 text-sm text-slate-600 dark:text-slate-400">{activeLesson.description}</p>
              )}

              {activeLesson.content && (
                <div className="prose dark:prose-invert max-w-none whitespace-pre-wrap rounded-xl bg-slate-50 p-4 text-sm leading-relaxed dark:bg-slate-800/50">
                  {activeLesson.content}
                </div>
              )}

              <div className="mt-5 flex flex-wrap gap-3">
                {activeLesson.videoUrl && (
                  <a href={activeLesson.videoUrl} target="_blank" rel="noreferrer" className="ls-btn-secondary">
                    <Video className="h-4 w-4" /> Watch Video <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
                {activeLesson.resourceUrl && (
                  <a href={activeLesson.resourceUrl} target="_blank" rel="noreferrer" className="ls-btn-secondary">
                    <FileText className="h-4 w-4" /> Open Resource <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
