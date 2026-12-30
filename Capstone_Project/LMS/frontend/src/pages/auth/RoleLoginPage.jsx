import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, GraduationCap, LogIn, BookOpen, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { extractError } from '../../services/api';

const ROLE_CONFIG = {
  STUDENT: {
    title: 'Student Login',
    heading: 'Student portal',
    description:
      'Courses, exams, the AI assistant, revision planning and placement preparation — all in one place.',
    icon: GraduationCap,
    accent: 'bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400',
    signUp: { to: '/register', label: 'Create a free student account' },
  },
  INSTRUCTOR: {
    title: 'Instructor Login',
    heading: 'Instructor portal',
    description:
      'Build courses, curate the question bank, run exams and track student performance.',
    icon: BookOpen,
    accent: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400',
    signUp: null,
    note: 'Instructor accounts are created and assigned by your administrator.',
  },
  ADMIN: {
    title: 'Admin Login',
    heading: 'Administrator portal',
    description:
      'Oversee users, moderation, platform settings and audit trails.',
    icon: ShieldCheck,
    accent: 'bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400',
    signUp: null,
    note: 'Administrator accounts are issued by your administrator.',
  },
};

const ROLE_LABELS = {
  STUDENT: 'Student',
  INSTRUCTOR: 'Instructor',
  ADMIN: 'Admin',
};

const withArticle = (word) => (word ? `${/^[AEIOUx]/i.test(word) ? 'an' : 'a'} ${word}` : word);

const DESTINATIONS = {
  STUDENT: '/student',
  INSTRUCTOR: '/instructor',
  ADMIN: '/admin',
};

export default function RoleLoginPage({ role }) {
  const config = ROLE_CONFIG[role] || ROLE_CONFIG.STUDENT;
  const Icon = config.icon;
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const user = await login(email, password, role);
      const destination = DESTINATIONS[user.role];
      if (!destination) {
        setError('Your account role is not recognized. Please contact your administrator.');
        return;
      }
      navigate(destination, { replace: true });
    } catch (err) {
      if (err?.code === 'ROLE_MISMATCH') {
        const actualLabel = ROLE_LABELS[err.actualRole] ?? err.actualRole;
        const expectedLabel = ROLE_LABELS[role] ?? role;
        setError(
          `These credentials belong to ${withArticle(actualLabel)} account. Please use the ${expectedLabel} login.`
        );
      } else {
        setError(extractError(err));
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 p-4 dark:bg-slate-950">
      <div className="w-full max-w-md">
        <div className="mb-6 text-center">
          <Link to="/" className="inline-flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand-600 to-indigo-500 text-white">
              <GraduationCap className="h-5 w-5" />
            </div>
            <span className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              LearnSphere
            </span>
          </Link>
          <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
            <Icon className="h-3.5 w-3.5" />
            {config.heading}
          </div>
          <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            {config.title}
          </h1>
          <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-slate-500 dark:text-slate-400">
            {config.description}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="ls-card space-y-4 p-6 sm:p-8">
          {error && (
            <div
              role="alert"
              className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-300"
            >
              {error}
            </div>
          )}

          <div>
            <label htmlFor="email" className="ls-label">
              Email Address
            </label>
            <input
              id="email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@university.edu"
              className="ls-input"
            />
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label htmlFor="password" className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                Password
              </label>
              <Link to="/forgot-password" className="text-xs font-medium text-brand-600 hover:underline dark:text-brand-400">
                Forgot password?
              </Link>
            </div>
            <input
              id="password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="ls-input"
            />
          </div>

          <button type="submit" disabled={submitting} className="ls-btn-primary w-full py-3">
            <LogIn className="h-4 w-4" />
            {submitting ? 'Signing in...' : 'Sign In'}
          </button>

          {config.signUp ? (
            <p className="pt-1 text-center text-sm text-slate-500 dark:text-slate-400">
              <Link
                to={config.signUp.to}
                className="font-semibold text-brand-600 hover:underline dark:text-brand-400"
              >
                {config.signUp.label}
              </Link>
            </p>
          ) : (
            <p className="pt-1 text-center text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              {config.note}
            </p>
          )}
        </form>

        <p className="mt-4 text-center text-sm">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 font-medium text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to home
          </Link>
        </p>
      </div>
    </div>
  );
}
