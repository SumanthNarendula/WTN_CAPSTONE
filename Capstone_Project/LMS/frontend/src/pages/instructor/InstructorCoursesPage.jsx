import React, { useEffect, useState } from 'react';
import { Plus, Send, BookOpen } from 'lucide-react';
import api, { extractError } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { PageHeader, Badge, Modal, LoadingSpinner } from '../../components/common/UI';

export default function InstructorCoursesPage() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openCourse, setOpenCourse] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const emptyForm = { title: '', code: '', category: 'Computer Science', level: 'BEGINNER', description: '', estimatedHours: 12 };
  const [courseForm, setCourseForm] = useState(emptyForm);
  const [lessonCourse, setLessonCourse] = useState(null);
  const [lessonForm, setLessonForm] = useState({ sectionTitle: 'Module 1', title: '', description: '', content: '', videoUrl: '', durationMinutes: 20 });
  const toast = useToast();

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get('/courses', { params: { mine: true, size: 50 } });
      setCourses(res.data?.data?.items || []);
    } catch (err) {
      toast.error(extractError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => {
    setEditingId(null);
    setCourseForm(emptyForm);
    setOpenCourse(true);
  };

  const editCourse = (course) => {
    setEditingId(course.id);
    setCourseForm({
      title: course.title || '',
      code: course.code || '',
      category: course.category || 'Computer Science',
      level: course.level || 'BEGINNER',
      description: course.description || '',
      estimatedHours: course.estimatedHours || 12,
    });
    setOpenCourse(true);
  };

  const saveCourse = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await api.put(`/courses/${editingId}`, courseForm);
        toast.success('Course updated!');
      } else {
        await api.post('/courses', courseForm);
        toast.success('Course created as draft!');
      }
      setOpenCourse(false);
      setEditingId(null);
      setCourseForm(emptyForm);
      load();
    } catch (err) {
      toast.error(extractError(err));
    }
  };

  const publishCourse = async (id) => {
    try {
      await api.post(`/courses/${id}/publish`);
      toast.success('Course published!');
      load();
    } catch (err) {
      toast.error(extractError(err));
    }
  };

  const addLesson = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/courses/${lessonCourse.id}/lessons`, lessonForm);
      setLessonForm({ sectionTitle: 'Module 1', title: '', description: '', content: '', videoUrl: '', durationMinutes: 20 });
      setLessonCourse(null);
      toast.success('Lesson added to course!');
    } catch (err) {
      toast.error(extractError(err));
    }
  };

  if (loading) return <LoadingSpinner label="Loading your courses..." />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Manage Courses"
        subtitle="Create courses, add structured lessons and video/PDF links, and publish to students."
        action={<button onClick={openCreate} className="ls-btn-primary"><Plus className="h-4 w-4" /> New Course</button>}
      />

      {courses.length === 0 ? (
        <div className="ls-card p-10 text-center text-sm text-slate-500">
          <BookOpen className="mx-auto mb-2 h-8 w-8 text-slate-300" />
          No courses created yet. Click "New Course" to get started.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {courses.map((c) => (
            <div key={c.id} className="ls-card flex flex-col p-5">
              <div className="mb-2 flex items-center justify-between">
                <Badge tone="brand">{c.category}</Badge>
                <Badge tone={c.status === 'PUBLISHED' ? 'emerald' : 'amber'}>{c.status}</Badge>
              </div>
              <h3 className="text-base font-bold">{c.title}</h3>
              <p className="mt-1 flex-1 text-xs text-slate-500 line-clamp-3">{c.description}</p>
              <p className="mt-3 text-xs text-slate-400">{c.enrolledCount || 0} student(s) enrolled</p>
              <div className="mt-4 flex gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
                <button onClick={() => editCourse(c)} className="ls-btn-secondary flex-1 py-1.5 text-xs">
                  Edit
                </button>
                <button onClick={() => setLessonCourse(c)} className="ls-btn-secondary flex-1 py-1.5 text-xs">
                  + Add Lesson
                </button>
                {c.status !== 'PUBLISHED' && (
                  <button onClick={() => publishCourse(c.id)} className="ls-btn-primary flex-1 py-1.5 text-xs">
                    <Send className="h-3.5 w-3.5" /> Publish
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={openCourse} onClose={() => setOpenCourse(false)} title={editingId ? 'Edit Course' : 'Create New Course'}>
        <form onSubmit={saveCourse} className="space-y-3.5">
          <div>
            <label className="ls-label">Course Title</label>
            <input required value={courseForm.title} onChange={(e) => setCourseForm({ ...courseForm, title: e.target.value })} className="ls-input" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="ls-label">Code</label>
              <input value={courseForm.code} onChange={(e) => setCourseForm({ ...courseForm, code: e.target.value })} placeholder="CS301" className="ls-input" />
            </div>
            <div>
              <label className="ls-label">Level</label>
              <select value={courseForm.level} onChange={(e) => setCourseForm({ ...courseForm, level: e.target.value })} className="ls-input">
                <option value="BEGINNER">Beginner</option>
                <option value="INTERMEDIATE">Intermediate</option>
                <option value="ADVANCED">Advanced</option>
              </select>
            </div>
          </div>
          <div>
            <label className="ls-label">Category</label>
            <input value={courseForm.category} onChange={(e) => setCourseForm({ ...courseForm, category: e.target.value })} className="ls-input" />
          </div>
          <div>
            <label className="ls-label">Description</label>
            <textarea rows={3} value={courseForm.description} onChange={(e) => setCourseForm({ ...courseForm, description: e.target.value })} className="ls-input" />
          </div>
          <button type="submit" className="ls-btn-primary w-full">{editingId ? 'Save Changes' : 'Create Course'}</button>
        </form>
      </Modal>

      <Modal open={!!lessonCourse} onClose={() => setLessonCourse(null)} title={`Add Lesson to ${lessonCourse?.title}`}>
        <form onSubmit={addLesson} className="space-y-3.5">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="ls-label">Section</label>
              <input value={lessonForm.sectionTitle} onChange={(e) => setLessonForm({ ...lessonForm, sectionTitle: e.target.value })} className="ls-input" />
            </div>
            <div>
              <label className="ls-label">Duration (min)</label>
              <input type="number" value={lessonForm.durationMinutes} onChange={(e) => setLessonForm({ ...lessonForm, durationMinutes: Number(e.target.value) })} className="ls-input" />
            </div>
          </div>
          <div>
            <label className="ls-label">Lesson Title</label>
            <input required value={lessonForm.title} onChange={(e) => setLessonForm({ ...lessonForm, title: e.target.value })} className="ls-input" />
          </div>
          <div>
            <label className="ls-label">Content / Notes</label>
            <textarea rows={4} value={lessonForm.content} onChange={(e) => setLessonForm({ ...lessonForm, content: e.target.value })} className="ls-input" />
          </div>
          <div>
            <label className="ls-label">Video URL (Optional)</label>
            <input value={lessonForm.videoUrl} onChange={(e) => setLessonForm({ ...lessonForm, videoUrl: e.target.value })} placeholder="https://..." className="ls-input" />
          </div>
          <button type="submit" className="ls-btn-primary w-full">Save Lesson</button>
        </form>
      </Modal>
    </div>
  );
}
