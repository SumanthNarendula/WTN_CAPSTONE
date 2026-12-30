import React, { useState, useEffect } from 'react';
import { NavLink, Outlet, useNavigate, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  BookOpen,
  ClipboardCheck,
  Sparkles,
  FileText,
  Brain,
  Code2,
  Briefcase,
  CalendarCheck,
  MessageSquare,
  Bell,
  Users,
  Shield,
  Settings,
  LogOut,
  Menu,
  X,
  Sun,
  Moon,
  GraduationCap,
  FileSpreadsheet,
  Building2,
  Layers,
  BadgeCheck,
  Megaphone,
  LifeBuoy,
  BarChart3,
  UserCircle,
  Contrast,
  Eye,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import api from '../services/api';

const navByRole = {
  STUDENT: [
    { to: '/student', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/courses', icon: BookOpen, label: 'Courses' },
    { to: '/exams', icon: ClipboardCheck, label: 'Examinations' },
    { to: '/smart-learning', icon: Brain, label: 'Smart Revision' },
    { to: '/ai-assistant', icon: Sparkles, label: 'AI Assistant' },
    { to: '/notes-summarizer', icon: FileText, label: 'Notes Summarizer' },
    { to: '/coding', icon: Code2, label: 'Coding Practice' },
    { to: '/placement', icon: Briefcase, label: 'Placement Center' },
    { to: '/attendance', icon: CalendarCheck, label: 'Attendance' },
    { to: '/forum', icon: MessageSquare, label: 'Forum' },
  ],
  INSTRUCTOR: [
    { to: '/instructor', icon: LayoutDashboard, label: 'Instructor Home' },
    { to: '/instructor/courses', icon: BookOpen, label: 'My Courses' },
    { to: '/instructor/question-bank', icon: FileSpreadsheet, label: 'Question Bank' },
    { to: '/instructor/exams', icon: ClipboardCheck, label: 'Exams & Papers' },
    { to: '/instructor/exam-monitoring', icon: Eye, label: 'Exam Monitoring' },
    { to: '/instructor/grade-exams', icon: GraduationCap, label: 'Grade Exams' },
    { to: '/attendance', icon: CalendarCheck, label: 'Attendance' },
    { to: '/coding', icon: Code2, label: 'Coding & Reviews' },
    { to: '/forum', icon: MessageSquare, label: 'Discussion Forum' },
    { to: '/ai-assistant', icon: Sparkles, label: 'AI Assistant' },
  ],
  ADMIN: [
    { to: '/admin', icon: LayoutDashboard, label: 'Admin Overview' },
    { to: '/admin/analytics', icon: BarChart3, label: 'Analytics and Reports' },
    { to: '/admin/users', icon: Users, label: 'User Management' },
    { to: '/admin/courses', icon: BookOpen, label: 'Course Management' },
    { to: '/admin/departments', icon: Building2, label: 'Departments' },
    { to: '/admin/batches', icon: Layers, label: 'Batches' },
    { to: '/admin/exams', icon: ClipboardCheck, label: 'Examination Management' },
    { to: '/admin/certificates', icon: BadgeCheck, label: 'Certificates' },
    { to: '/admin/announcements', icon: Megaphone, label: 'Announcements' },
    { to: '/admin/support-tickets', icon: LifeBuoy, label: 'Support Tickets' },
    { to: '/admin/moderation', icon: Shield, label: 'Moderation & Audits' },
    { to: '/admin/settings', icon: Settings, label: 'Platform Settings' },
    { to: '/forum', icon: MessageSquare, label: 'Forum' },
  ],
};

export default function AppLayout() {
  const { user, logout } = useAuth();
  const { dark, toggleDark, highContrast, toggleHighContrast } = useTheme();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [unread, setUnread] = useState(0);
  const navigate = useNavigate();

  const items = navByRole[user?.role] || navByRole.STUDENT;

  useEffect(() => {
    api
      .get('/notifications/unread-count')
      .then((res) => setUnread(res.data?.data?.count || 0))
      .catch(() => {});
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const renderSidebarContent = () => (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center gap-2.5 border-b border-slate-200/80 px-5 dark:border-slate-800">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-600 to-indigo-500 text-white shadow-sm">
          <GraduationCap className="h-5 w-5" />
        </div>
        <div className="leading-tight">
          <span className="text-base font-extrabold tracking-tight text-slate-900 dark:text-white">
            LearnSphere
          </span>
          <p className="text-[10px] font-semibold uppercase tracking-wider text-brand-600 dark:text-brand-400">
            {user?.role || 'PORTAL'}
          </p>
        </div>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4" aria-label="Main navigation">
        {items.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={['/student', '/instructor', '/admin'].includes(item.to)}
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                isActive
                  ? 'bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/70 dark:hover:text-slate-100'
              }`
            }
          >
            <item.icon className="h-4.5 w-4.5 shrink-0" />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-slate-200/80 p-3 dark:border-slate-800">
        <NavLink
          to="/profile"
          onClick={() => setSidebarOpen(false)}
          className="mb-1 flex items-center gap-3 rounded-xl px-3 py-2 text-sm text-slate-600 transition hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          <UserCircle className="h-5 w-5 text-slate-400" />
          <div className="min-w-0 flex-1">
            <p className="truncate font-semibold text-slate-900 dark:text-white">{user?.fullName}</p>
            <p className="truncate text-xs text-slate-500">{user?.email}</p>
          </div>
        </NavLink>
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2 text-sm font-medium text-rose-600 transition hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40"
        >
          <LogOut className="h-4 w-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-slate-50 dark:bg-slate-950">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-slate-200/80 bg-white dark:border-slate-800 dark:bg-slate-900 lg:block sticky top-0 h-screen">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-slate-950/50" onClick={() => setSidebarOpen(false)} />
          <aside className="relative z-10 w-64 bg-white dark:bg-slate-900 shadow-xl">
            <button
              onClick={() => setSidebarOpen(false)}
              aria-label="Close navigation menu"
              className="absolute right-3 top-4 rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <X className="h-5 w-5" />
            </button>
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-200/80 bg-white/85 px-4 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/85 lg:px-8">
          <button
            onClick={() => setSidebarOpen(true)}
            aria-label="Open navigation menu"
            className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="hidden sm:block text-sm font-medium text-slate-500 dark:text-slate-400">
            Welcome back,{' '}
            <span className="font-semibold text-slate-900 dark:text-white">
              {user?.fullName?.split(' ')[0]}
            </span>
          </div>

          <div className="ml-auto flex items-center gap-1.5">
            <button
              onClick={toggleHighContrast}
              title="Toggle high-contrast mode"
              aria-label="Toggle high-contrast mode"
              className={`rounded-xl p-2 transition ${
                highContrast
                  ? 'bg-brand-100 text-brand-700 dark:bg-brand-500/20 dark:text-brand-300'
                  : 'text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'
              }`}
            >
              <Contrast className="h-4.5 w-4.5" />
            </button>
            <button
              onClick={toggleDark}
              title="Toggle dark mode"
              aria-label="Toggle dark mode"
              className="rounded-xl p-2 text-slate-500 transition hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
            >
              {dark ? <Sun className="h-4.5 w-4.5" /> : <Moon className="h-4.5 w-4.5" />}
            </button>
            <Link
              to="/notifications"
              aria-label="Notifications"
              className="relative rounded-xl p-2 text-slate-500 transition hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
            >
              <Bell className="h-4.5 w-4.5" />
              {unread > 0 && (
                <span className="absolute right-1.5 top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
                  {unread > 9 ? '9+' : unread}
                </span>
              )}
            </Link>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
