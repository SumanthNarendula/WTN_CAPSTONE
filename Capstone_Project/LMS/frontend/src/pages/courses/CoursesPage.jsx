import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, BookOpen, Clock, Users } from 'lucide-react';
import api, { extractError } from '../../services/api';
import { PageHeader, Badge, LoadingSpinner, EmptyState, ProgressBar } from '../../components/common/UI';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export default function CoursesPage() {
  const { user } = useAuth();
  const toast = useToast();
  const [courses, setCourses] = useState([]);
  const [enrolledIds, setEnrolledIds] = useState(new Set());
  const [enrollments, setEnrollments] = useState([]);
  const [view, setView] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const load = async (q = '') => {
    setLoading(true);
    try {
      const [cRes, myRes] = await Promise.all([
        api.get('/courses', { params: { q: q || undefined, size: 30 } }),
        user ? api.get('/courses/my-courses').catch(() => ({ data: { data: [] } })) : Promise.resolve({ data: { data: [] } }),
      ]);
      setCourses(cRes.data?.data?.items || []);
      const myCourses = myRes.data?.data || [];
      setEnrolledIds(new Set(myCourses.map((e) => e.courseId)));
      setEnrollments(myCourses);
    } catch (err) {
      toast.error(extractError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleEnroll = async (courseId) => {
    try {
      await api.post(`/courses/${courseId}/enroll`);
      toast.success('Enrolled successfully!');
      setEnrolledIds((prev) => new Set([...prev, courseId]));
    } catch (err) {
      toast.error(extractError(err));
    }
  };

  return (
    <div>
      <PageHeader
        title="Course Catalog"
        subtitle="Explore published courses, enroll in one click, and track lesson progress."
      />

      {user?.role === 'STUDENT' && (
        <div className="mb-6 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setView('all')}
            className={view === 'all' ? 'ls-btn-primary' : 'ls-btn-secondary'}
          >
            All Courses
          </button>
          <button
            type="button"
            onClick={() => setView('mine')}
            className={view === 'mine' ? 'ls-btn-primary' : 'ls-btn-secondary'}
          >
            My Courses ({enrollments.length})
          </button>
        </div>
      )}

      {view === 'mine' && user?.role === 'STUDENT' ? (
        enrollments.length === 0 ? (
          <EmptyState
            icon={BookOpen}
            title="No enrolled courses yet"
            description="Enroll in a published course to see your learning progress and lessons here."
            action={<button type="button" onClick={() => setView('all')} className="ls-btn-primary">Browse Courses</button>}
          />
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {enrollments.map((enrollment) => (
              <div key={enrollment.id || enrollment.courseId} className="ls-card flex flex-col p-5">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <Badge tone="brand">Enrolled</Badge>
                  <Badge tone={enrollment.status === 'COMPLETED' ? 'emerald' : 'amber'}>
                    {enrollment.status || 'ACTIVE'}
                  </Badge>
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">{enrollment.courseTitle}</h3>
                <div className="mt-4 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span>{enrollment.completedLessons || 0}/{enrollment.totalLessons || 0} lessons</span>
                  <span>{Math.round(enrollment.progressPercent || 0)}% complete</span>
                </div>
                <ProgressBar value={enrollment.progressPercent || 0} className="my-4" />
                <Link to={`/courses/${enrollment.courseId}`} className="ls-btn-primary w-full py-2">
                  Continue Course
                </Link>
              </div>
            ))}
          </div>
        )
      ) : (
      <>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          load(search);
        }}
        className="mb-6 flex gap-2"
      >
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search courses by title..."
            className="ls-input pl-10"
          />
        </div>
        <button type="submit" className="ls-btn-primary">Search</button>
      </form>

      {loading ? (
        <LoadingSpinner label="Loading courses..." />
      ) : courses.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No published courses found"
          description="Ask an instructor to create and publish a course, or try a different search term."
        />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {courses.map((course) => {
            const enrolled = enrolledIds.has(course.id);
            return (
              <div key={course.id} className="ls-card flex flex-col p-5 transition hover:shadow-card">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <Badge tone="brand">{course.category || 'General'}</Badge>
                  <Badge tone="slate">{course.level || 'BEGINNER'}</Badge>
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {course.title}
                </h3>
                <p className="mt-2 line-clamp-3 flex-1 text-sm text-slate-500 dark:text-slate-400">
                  {course.description || 'Structured course with lessons, resources, and assessments.'}
                </p>
                <div className="mt-4 flex items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
                  <span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> {course.estimatedHours || 10}h</span>
                  <span className="inline-flex items-center gap-1"><Users className="h-3.5 w-3.5" /> {course.enrolledCount || 0} enrolled</span>
                </div>
                <div className="mt-4 flex gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
                  <Link to={`/courses/${course.id}`} className="ls-btn-secondary flex-1 py-2">
                    View Details
                  </Link>
                  {user?.role === 'STUDENT' && !enrolled && (
                    <button onClick={() => handleEnroll(course.id)} className="ls-btn-primary flex-1 py-2">
                      Enroll
                    </button>
                  )}
                  {enrolled && (
                    <Link to={`/courses/${course.id}`} className="ls-btn-primary flex-1 py-2">
                      Continue
                    </Link>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
      </>
      )}
    </div>
  );
}
