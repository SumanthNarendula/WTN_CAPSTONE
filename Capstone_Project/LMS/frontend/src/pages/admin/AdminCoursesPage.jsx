import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Pencil, Plus, Send, BookOpen } from 'lucide-react';
import api, { extractError } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { PageHeader, Badge, Modal, LoadingSpinner, EmptyState } from '../../components/common/UI';

const emptyForm = {
  title: '',
  code: '',
  category: 'Computer Science',
  level: 'BEGINNER',
  description: '',
  estimatedHours: 10,
};

const statusTone = (status) => {
  if (status === 'PUBLISHED') return 'emerald';
  if (status === 'ARCHIVED') return 'slate';
  return 'amber';
};

export default function AdminCoursesPage() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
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

  useEffect(() => {
    load();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyForm);
    setOpen(true);
  };

  const openEdit = (course) => {
    setEditingId(course.id);
    setForm({
      title: course.title || '',
      code: course.code || '',
      category: course.category || 'Computer Science',
      level: course.level || 'BEGINNER',
      description: course.description || '',
      estimatedHours: course.estimatedHours || 10,
    });
    setOpen(true);
  };

  const save = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      if (editingId) {
        await api.put(`/courses/${editingId}`, form);
        toast.success('Course updated');
      } else {
        await api.post('/courses', form);
        toast.success('Course created as draft');
      }
      setOpen(false);
      setEditingId(null);
      setForm(emptyForm);
      load();
    } catch (err) {
      toast.error(extractError(err));
    } finally {
      setSaving(false);
    }
  };

  const publish = async (id) => {
    try {
      await api.post(`/courses/${id}/publish`);
      toast.success('Course published');
      load();
    } catch (err) {
      toast.error(extractError(err));
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Course Management"
        subtitle="Create, review, edit and publish courses. Students only see published courses."
        action={
          <button type="button" onClick={openCreate} className="ls-btn-primary">
            <Plus className="h-4 w-4" /> New Course
          </button>
        }
      />

      {loading ? (
        <LoadingSpinner label="Loading courses..." />
      ) : courses.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No courses yet"
          description="Create your first course, then publish it so students can enroll."
          action={<button type="button" onClick={openCreate} className="ls-btn-primary"><Plus className="h-4 w-4" /> New Course</button>}
        />
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {courses.map((course) => (
            <div key={course.id} className="ls-card flex flex-col p-5">
              <div className="mb-2 flex items-center justify-between gap-2">
                <Badge tone="brand">{course.code || 'NO CODE'}</Badge>
                <Badge tone={statusTone(course.status)}>{course.status || 'DRAFT'}</Badge>
              </div>
              <Link to={`/courses/${course.id}`} className="text-base font-bold text-slate-900 hover:underline dark:text-white">
                {course.title}
              </Link>
              <p className="mt-2 line-clamp-3 flex-1 text-sm text-slate-500 dark:text-slate-400">
                {course.description || 'No description provided.'}
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span>{course.instructorName || 'Unassigned'}</span>
                <span>•</span>
                <span>{course.estimatedHours || 0}h</span>
                <span>•</span>
                <span>{course.enrolledCount || 0} enrolled</span>
              </div>
              <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
                <Link to={`/courses/${course.id}`} className="ls-btn-secondary flex-1 py-2 text-center">
                  View
                </Link>
                <button type="button" onClick={() => openEdit(course)} className="ls-btn-secondary flex-1 py-2">
                  <Pencil className="h-4 w-4" /> Edit
                </button>
                {course.status !== 'PUBLISHED' && (
                  <button type="button" onClick={() => publish(course.id)} className="ls-btn-primary flex-1 py-2">
                    <Send className="h-4 w-4" /> Publish
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={editingId ? 'Edit Course' : 'Create New Course'}
      >
        <form onSubmit={save} className="space-y-3.5">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="ls-label">Title</label>
              <input
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="ls-input"
              />
            </div>
            <div>
              <label className="ls-label">Code</label>
              <input
                value={form.code}
                onChange={(e) => setForm({ ...form, code: e.target.value })}
                placeholder="CS101"
                className="ls-input"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="ls-label">Category</label>
              <input
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="ls-input"
              />
            </div>
            <div>
              <label className="ls-label">Level</label>
              <select
                value={form.level}
                onChange={(e) => setForm({ ...form, level: e.target.value })}
                className="ls-input"
              >
                <option value="BEGINNER">Beginner</option>
                <option value="INTERMEDIATE">Intermediate</option>
                <option value="ADVANCED">Advanced</option>
              </select>
            </div>
          </div>
          <div>
            <label className="ls-label">Description</label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="ls-input"
            />
          </div>
          <div>
            <label className="ls-label">Estimated Hours</label>
            <input
              type="number"
              min={1}
              value={form.estimatedHours}
              onChange={(e) => setForm({ ...form, estimatedHours: Number(e.target.value) })}
              className="ls-input"
            />
          </div>
          <button type="submit" disabled={saving} className="ls-btn-primary w-full py-3">
            {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Create Course'}
          </button>
        </form>
      </Modal>
    </div>
  );
}
