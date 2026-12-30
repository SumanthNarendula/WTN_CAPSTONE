import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BadgeCheck,
  BookOpen,
  Brain,
  Briefcase,
  CalendarCheck,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  ChevronDown,
  Clock,
  Code2,
  FileText,
  GraduationCap,
  HelpCircle,
  Menu,
  MessageSquare,
  Moon,
  ShieldCheck,
  Sparkles,
  Sun,
  Target,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { Badge } from '../../components/common/UI';

const features = [
  {
    icon: BookOpen,
    title: 'Online Courses and Learning Materials',
    desc: 'Explore structured courses, lessons, resources and assignments in one consistent learning space.',
    to: '/courses',
    accent: 'bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400',
  },
  {
    icon: Brain,
    title: 'AI Learning Assistant',
    desc: 'Ask questions about courses, exams and study topics, with answers grounded in authorized material.',
    to: '/ai-assistant',
    accent: 'bg-violet-50 text-violet-600 dark:bg-violet-500/15 dark:text-violet-400',
  },
  {
    icon: FileText,
    title: 'AI Notes Summarizer',
    desc: 'Upload PDF or text notes to generate summaries, key points and practice questions.',
    to: '/notes-summarizer',
    accent: 'bg-sky-50 text-sky-600 dark:bg-sky-500/15 dark:text-sky-400',
  },
  {
    icon: ClipboardCheck,
    title: 'Online Examinations',
    desc: 'Take timed exams with auto-save, auto-submit, full-screen focus and clear camera/mic handling.',
    studentTo: '/exams',
    instructorTo: '/instructor/exams',
    adminTo: '/instructor/exams',
    accent: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400',
  },
  {
    icon: CalendarDays,
    title: 'Smart Revision Scheduler',
    desc: 'Focus on weak topics with a practical revision plan and study sessions that fit your schedule.',
    studentTo: '/smart-learning',
    instructorTo: '/instructor',
    adminTo: '/admin',
    accent: 'bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400',
  },
  {
    icon: Code2,
    title: 'Coding Practice',
    desc: 'Solve programming challenges, submit your work and use feedback to improve your problem-solving.',
    to: '/coding',
    accent: 'bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400',
  },
  {
    icon: Briefcase,
    title: 'Placement Preparation',
    desc: 'Prepare with aptitude, technical resources, mock interviews and practical job-readiness work.',
    to: '/placement',
    accent: 'bg-cyan-50 text-cyan-600 dark:bg-cyan-500/15 dark:text-cyan-400',
  },
  {
    icon: BadgeCheck,
    title: 'Resume Analyzer',
    desc: 'Upload a resume, compare it with a target role and review possible skill gaps for self-improvement.',
    to: '/placement',
    accent: 'bg-fuchsia-50 text-fuchsia-600 dark:bg-fuchsia-500/15 dark:text-fuchsia-400',
  },
  {
    icon: CalendarCheck,
    title: 'Attendance Tracking',
    desc: 'Keep track of sessions and attendance so you stay on top of your academic schedule.',
    to: '/attendance',
    accent: 'bg-lime-50 text-lime-700 dark:bg-lime-500/15 dark:text-lime-400',
  },
  {
    icon: MessageSquare,
    title: 'Student Discussion Forum',
    desc: 'Ask questions, share insights and collaborate with classmates on course topics.',
    to: '/forum',
    accent: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400',
  },
];

const quickLinks = [
  { icon: BookOpen, label: 'Browse Courses', to: '/courses', desc: 'Find and enroll in published courses' },
  { icon: GraduationCap, label: 'Student Login', to: '/student-login', desc: 'Student dashboard and exams' },
  { icon: Briefcase, label: 'Instructor Login', to: '/instructor-login', desc: 'Courses, exams and grading' },
  { icon: ShieldCheck, label: 'Admin Login', to: '/admin-login', desc: 'Users, courses and settings' },
  { icon: Target, label: 'Placement Preparation', to: '/placement', desc: 'Resume, aptitude and interview prep' },
  { icon: Code2, label: 'Coding Practice', to: '/coding', desc: 'Solve and review programming challenges' },
  { icon: Sparkles, label: 'AI Assistant', to: '/ai-assistant', desc: 'Ask about learning and the platform' },
  { icon: HelpCircle, label: 'Help and Support', href: '#ask', desc: 'Ask a question or read FAQs' },
];

const roleCards = [
  {
    to: '/student-login',
    label: 'Student',
    title: 'Student Login',
    desc: 'Courses, exams, AI study tools, revision planning and placement preparation.',
    icon: GraduationCap,
    accent: 'bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400',
    signUp: { to: '/register', label: 'Create a free account' },
  },
  {
    to: '/instructor-login',
    label: 'Instructor',
    title: 'Instructor Login',
    desc: 'Create courses, maintain a question bank, build exams and track student performance.',
    icon: BookOpen,
    accent: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400',
    note: 'Accounts are created by your administrator.',
  },
  {
    to: '/admin-login',
    label: 'Admin',
    title: 'Admin Login',
    desc: 'Manage users, courses, moderation, platform settings and audit activity.',
    icon: ShieldCheck,
    accent: 'bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400',
    note: 'Accounts are issued by your administrator.',
  },
];

const faqItems = [
  {
    question: 'What is LearnSphere?',
    answer:
      'LearnSphere is an integrated learning platform where students can explore courses, study with AI-assisted tools, take secure exams, practice coding, plan revision, track attendance and prepare for placements. Instructors and administrators get their own workflows to create, manage and assess learning.',
    keywords: ['what is', 'learnsph', 'platform', 'about'],
  },
  {
    question: 'How do I create a student account?',
    answer:
      'Choose Create a free account on this page, complete the registration form with your name, email and password, and you will get a student account. Instructor and administrator accounts are issued by your administrator; use the matching login portal.',
    keywords: ['create', 'registration', 'register', 'sign up', 'account', 'student account'],
    link: { label: 'Create a student account', to: '/register' },
  },
  {
    question: 'How can I enroll in a course?',
    answer:
      'Browse the course catalog, open a published course and choose Enroll. Once enrolled, you can open lessons, materials and assessments. If the course is already in My Courses, use Continue to pick up where you left off.',
    keywords: ['enroll', 'enrol', 'course', 'catalog', 'my courses'],
    link: { label: 'Browse courses', to: '/courses' },
  },
  {
    question: 'Can I access courses for free?',
    answer:
      'Access depends on the course and your enrollment. The catalog lists published courses; some may be free or open, while others may require enrollment or an instructor assignment. Check the course details and follow the enrollment prompt.',
    keywords: ['free', 'access', 'cost', 'price', 'enroll'],
    link: { label: 'View the course catalog', to: '/courses' },
  },
  {
    question: 'How do online examinations work?',
    answer:
      'Open Examinations, choose an exam and start it from the Start Exam action. The exam opens in full screen with a timer, auto-save and auto-submit. Camera and microphone access are requested; if they are unavailable, the exam continues with a clear message and a retry action. Submit before the deadline; your instructor releases results after grading.',
    keywords: ['exam', 'examination', 'test', 'fullscreen', 'full-screen', 'camera', 'submit'],
    link: { label: 'View student examinations', to: '/exams' },
  },
  {
    question: 'Can I track my learning progress?',
    answer:
      'Your dashboard, course progress, revision recommendations, assessment results and attendance give you a view of your progress. Use Smart Revision to focus on weak topics and plan study sessions across the week.',
    keywords: ['progress', 'track', 'revision', 'study plan', 'schedule', 'dashboard'],
    link: { label: 'Open Smart Revision', to: '/smart-learning' },
  },
  {
    question: 'How does the AI Learning Assistant work?',
    answer:
      'The AI Learning Assistant can answer questions about courses, exams, registration and study topics using authorized course material and platform information. The AI Notes Summarizer can turn uploaded notes into summaries and practice questions. Verify important details against your course material; availability depends on your account and the configured AI or local fallback mode.',
    keywords: ['ai', 'assistant', 'chat', 'notes', 'summar', 'study'],
    link: { label: 'Open the AI Learning Assistant', to: '/ai-assistant' },
  },
  {
    question: 'How can I prepare for placements?',
    answer:
      'Use the Placement Preparation Center for resume skill-gap analysis, aptitude and technical resources, coding practice and mock interviews. Build a resume, choose a target role, review suggested gaps and practice before interview day.',
    keywords: ['placement', 'resume', 'coding', 'interview', 'job', 'aptitude'],
    link: { label: 'Open Placement Preparation', to: '/placement' },
  },
  {
    question: 'How do I reset my password?',
    answer:
      'Go to Forgot password, enter your registered email and submit. If the account exists, you will receive a reset link; the link opens a page to enter and confirm a new password. Reset tokens expire in 30 minutes and are single-use. If you do not receive an email, check spam and contact your administrator.',
    keywords: ['reset', 'password', 'forgot', 'recover', 'login'],
    link: { label: 'Reset my password', to: '/forgot-password' },
  },
  {
    question: 'Can instructors create courses and examinations?',
    answer:
      'Yes. Instructors can create and manage courses, maintain a question bank, build and publish exams or papers, monitor attempts and grade/release results. Administrators manage users, courses, moderation and settings. Instructor and administrator accounts are issued by your administrator.',
    keywords: ['instructor', 'teacher', 'create course', 'create exam', 'course creation', 'exam creation'],
    link: { label: 'Open instructor portal', to: '/instructor' },
  },
];

const findAnswer = (question) => {
  const normalized = question.toLowerCase();
  const instructor = faqItems.find((item) => item.question.startsWith('Can instructors create'));
  if (instructor && /instructor|teacher|create (a |an )?(course|exam)/.test(normalized)) {
    return { answer: instructor.answer, links: instructor.link ? [instructor.link] : [] };
  }
  const match = faqItems.find((item) => item.keywords.some((keyword) => normalized.includes(keyword)));
  if (!match) return null;
  return {
    answer: match.answer,
    links: match.link ? [match.link] : [],
  };
};

const dashboardPath = (user) => {
  if (!user) return '/student';
  if (user.role === 'INSTRUCTOR') return '/instructor';
  if (user.role === 'ADMIN') return '/admin';
  return '/student';
};

const featureHref = (feature, user) => {
  if (!user) return feature.studentTo || feature.to || '/student';
  if (user.role === 'STUDENT') return feature.studentTo || feature.to || '/student';
  if (user.role === 'INSTRUCTOR' && feature.instructorTo) return feature.instructorTo;
  if (user.role === 'ADMIN' && feature.adminTo) return feature.adminTo;
  return feature.to || feature.studentTo || '/student';
};

export default function LandingPage() {
  const { user } = useAuth();
  const { dark, toggleDark } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);
  const [askInput, setAskInput] = useState('');
  const [askResult, setAskResult] = useState(null);
  const [askAsked, setAskAsked] = useState('');

  const ask = (value) => {
    const trimmed = value.trim();
    if (!trimmed) return;
    const result = findAnswer(trimmed);
    setAskAsked(trimmed);
    setAskResult(result || { answer: '', links: [] });
  };

  const submitAsk = (event) => {
    event.preventDefault();
    ask(askInput);
  };

  return (
    <div id="top" className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/85 backdrop-blur-xl dark:border-slate-800 dark:bg-slate-950/85">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-2.5" aria-label="LearnSphere home">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-600 to-indigo-500 text-white shadow-sm">
              <GraduationCap className="h-5 w-5" />
            </span>
            <span className="text-lg font-extrabold tracking-tight">LearnSphere</span>
          </Link>

          <nav className="hidden items-center gap-1 lg:flex" aria-label="Main navigation">
            <Link to="/courses" className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white">
              Courses
            </Link>
            <a href="#features" className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white">
              Features
            </a>
            <a href="#quick-links" className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white">
              Quick Links
            </a>
            <a href="#faq" className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white">
              FAQ
            </a>
            <a href="#ask" className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white">
              Ask LearnSphere
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleDark}
              aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
              className="rounded-xl border border-slate-200 bg-white p-2 text-slate-500 transition hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400 dark:hover:bg-slate-800"
            >
              {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            {user ? (
              <Link to={dashboardPath(user)} className="hidden rounded-xl px-3 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 sm:inline-flex dark:text-slate-300 dark:hover:bg-slate-800">
                Dashboard
              </Link>
            ) : (
              <Link to="/student-login" className="hidden rounded-xl px-3 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 sm:inline-flex dark:text-slate-300 dark:hover:bg-slate-800">
                Sign in
              </Link>
            )}
            <Link
              to={user ? dashboardPath(user) : '/register'}
              className="ls-btn-primary hidden px-4 py-2 sm:inline-flex"
            >
              {user ? 'Go to Dashboard' : 'Get Started'}
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen((open) => !open)}
              aria-expanded={mobileOpen}
              aria-controls="mobile-menu"
              aria-label="Toggle navigation menu"
              className="rounded-xl border border-slate-200 bg-white p-2 text-slate-600 lg:hidden dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div id="mobile-menu" className="border-t border-slate-200 bg-white px-4 py-4 lg:hidden dark:border-slate-800 dark:bg-slate-950">
            <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
              <Link to="/courses" onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800">
                Courses
              </Link>
              <a href="#features" onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800">
                Features
              </a>
              <a href="#quick-links" onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800">
                Quick Links
              </a>
              <a href="#faq" onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800">
                FAQ
              </a>
              <a href="#ask" onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800">
                Ask LearnSphere
              </a>
              <div className="mt-3 grid gap-2 sm:grid-cols-3">
                <Link to="/student-login" onClick={() => setMobileOpen(false)} className="ls-btn-secondary justify-center px-3 py-2">
                  Student Login
                </Link>
                <Link to="/instructor-login" onClick={() => setMobileOpen(false)} className="ls-btn-secondary justify-center px-3 py-2">
                  Instructor Login
                </Link>
                <Link to="/admin-login" onClick={() => setMobileOpen(false)} className="ls-btn-secondary justify-center px-3 py-2">
                  Admin Login
                </Link>
              </div>
            </nav>
          </div>
        )}
      </header>

      <main>
        <section className="relative overflow-hidden">
          <div className="pointer-events-none absolute inset-0 -z-10">
            <div className="absolute -top-32 left-1/2 h-[34rem] w-[34rem] -translate-x-1/2 rounded-full bg-brand-200/40 blur-3xl dark:bg-brand-900/25" />
            <div className="absolute -right-24 top-24 h-80 w-80 rounded-full bg-indigo-300/25 blur-3xl dark:bg-indigo-800/20" />
            <div className="absolute -left-24 bottom-0 h-72 w-72 rounded-full bg-emerald-300/20 blur-3xl dark:bg-emerald-900/20" />
          </div>

          <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
            <div className="grid items-center gap-12 lg:grid-cols-2">
              <div className="max-w-2xl ls-rise">
                <span className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-brand-50 px-3.5 py-1.5 text-xs font-semibold text-brand-700 dark:border-brand-800 dark:bg-brand-950/50 dark:text-brand-300">
                  <Sparkles className="h-3.5 w-3.5" />
                  One platform for learning, exams and placement preparation
                </span>
                <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-5xl lg:text-6xl">
                  Learn, prepare and perform —{' '}
                  <span className="bg-gradient-to-r from-brand-600 via-indigo-500 to-sky-500 bg-clip-text text-transparent">
                    all in one place.
                  </span>
                </h1>
                <p className="mt-6 max-w-xl text-base leading-relaxed text-slate-600 dark:text-slate-400 sm:text-lg">
                  LearnSphere brings courses, AI-assisted study, secure exams, coding practice, revision planning and placement preparation together. Students get a clear path forward; instructors get the tools to create, deliver and assess learning.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <Link to="/courses" className="ls-btn-primary px-5 py-3">
                    Explore Courses <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link to="/student-login" className="ls-btn-secondary px-5 py-3">
                    Student Login
                  </Link>
                  <Link to={user ? dashboardPath(user) : '/register'} className="ls-btn-ghost px-4 py-3 text-base">
                    {user ? 'Go to Dashboard' : 'Get Started'}
                  </Link>
                </div>

                <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                  <span className="inline-flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4 text-emerald-500" /> For students</span>
                  <span className="inline-flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4 text-emerald-500" /> For instructors</span>
                  <span className="inline-flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4 text-emerald-500" /> For administrators</span>
                </div>
              </div>

              <div className="relative mx-auto w-full max-w-xl lg:max-w-none ls-rise" style={{ animationDelay: '0.12s' }}>
                <div className="absolute -inset-6 rounded-[2rem] bg-gradient-to-br from-brand-200/50 via-indigo-200/30 to-emerald-200/40 blur-2xl dark:from-brand-900/30 dark:via-indigo-900/20 dark:to-emerald-900/20" aria-hidden="true" />
                <div className="relative rounded-3xl border border-slate-200 bg-white/90 p-4 shadow-2xl shadow-slate-900/10 backdrop-blur dark:border-slate-800 dark:bg-slate-900/90 sm:p-5">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand-600 to-indigo-500 text-white">
                        <GraduationCap className="h-5 w-5" />
                      </span>
                      <div>
                        <p className="text-sm font-bold text-slate-900 dark:text-white">Your learning dashboard</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">Continue where you left off</p>
                      </div>
                    </div>
                    <Badge tone="brand">Student</Badge>
                  </div>

                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    <div className="rounded-2xl bg-brand-50 p-4 dark:bg-brand-950/30">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-[11px] font-bold uppercase tracking-wide text-brand-700 dark:text-brand-300">Continue course</p>
                        <BookOpen className="h-4 w-4 text-brand-600 dark:text-brand-400" />
                      </div>
                      <p className="mt-2 text-sm font-bold text-slate-900 dark:text-white">Database Systems</p>
                      <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/70 dark:bg-slate-800">
                        <div className="h-full w-2/3 rounded-full bg-gradient-to-r from-brand-500 to-indigo-400" />
                      </div>
                      <p className="mt-2 text-[11px] text-slate-600 dark:text-slate-400">68% complete · 2 lessons left</p>
                    </div>

                    <div className="rounded-2xl border border-slate-200 p-4 dark:border-slate-800">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">Upcoming exam</p>
                        <ClipboardCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                      </div>
                      <p className="mt-2 text-sm font-bold text-slate-900 dark:text-white">Data Structures</p>
                      <p className="text-[11px] text-slate-600 dark:text-slate-400">45 minutes · 20 questions</p>
                      <Link to="/exams" className="mt-3 inline-flex items-center gap-1 text-[11px] font-semibold text-brand-600 hover:underline dark:text-brand-400">
                        Review exam <ArrowRight className="h-3 w-3" />
                      </Link>
                    </div>

                    <div className="rounded-2xl border border-slate-200 p-4 dark:border-slate-800">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">AI study help</p>
                        <Sparkles className="h-4 w-4 text-violet-500" />
                      </div>
                      <p className="mt-2 text-sm font-medium text-slate-800 dark:text-slate-200">“Explain database indexes.”</p>
                      <div className="mt-3 flex items-center gap-2 rounded-xl bg-slate-100 px-3 py-2 text-[11px] text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                        <Sparkles className="h-3.5 w-3.5" /> Ask LearnSphere
                      </div>
                    </div>

                    <div className="rounded-2xl border border-slate-200 p-4 dark:border-slate-800">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">Placement prep</p>
                        <Briefcase className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                      </div>
                      <p className="mt-2 text-sm font-medium text-slate-800 dark:text-slate-200">Skills practice & resume review</p>
                      <div className="mt-3 flex items-center gap-2">
                        <BadgeCheck className="h-4 w-4 text-emerald-500" />
                        <span className="text-[11px] text-slate-600 dark:text-slate-400">On track</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="ls-float absolute -left-4 top-10 hidden items-center gap-2 rounded-2xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-card dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 sm:flex">
                  <Clock className="h-4 w-4 text-brand-600 dark:text-brand-400" /> 45 min left
                </div>
                <div className="ls-float absolute -right-3 bottom-10 hidden items-center gap-2 rounded-2xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-card dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 sm:flex" style={{ animationDelay: '1.2s' }}>
                  <Sparkles className="h-4 w-4 text-violet-500" /> AI notes ready
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 pb-8 sm:px-6 lg:px-8">
          <div className="ls-card p-6 sm:p-8">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl">Sign in with your role</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                Each account has its own portal. Choose the login that matches your role.
              </p>
            </div>
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {roleCards.map((card) => (
                <div key={card.to} className="flex flex-col rounded-xl border border-slate-200/80 bg-slate-50/70 p-5 transition hover:border-brand-200 hover:shadow-card dark:border-slate-800 dark:bg-slate-950/40 dark:hover:border-brand-800">
                  <div className={`inline-flex h-10 w-10 items-center justify-center rounded-xl ${card.accent}`}>
                    <card.icon className="h-5 w-5" />
                  </div>
                  <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">{card.label}</p>
                  <h3 className="mt-1 text-base font-bold text-slate-900 dark:text-white">{card.title}</h3>
                  <p className="mt-1.5 flex-1 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{card.desc}</p>
                  <Link to={card.to} className="ls-btn-primary mt-4 w-full">
                    {card.title}
                  </Link>
                  {card.signUp ? (
                    <Link to={card.signUp.to} className="mt-3 block text-center text-xs font-medium text-brand-600 hover:underline dark:text-brand-400">
                      {card.signUp.label}
                    </Link>
                  ) : (
                    <p className="mt-3 text-center text-xs leading-relaxed text-slate-500 dark:text-slate-400">{card.note}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="features" className="mx-auto max-w-7xl scroll-mt-24 px-4 py-16 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-600 dark:text-brand-400">Features</p>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
              Everything you need to learn and prepare
            </h2>
            <p className="mt-3 text-base leading-relaxed text-slate-600 dark:text-slate-400">
              A focused set of tools for studying, practicing, assessing and getting ready for what comes next.
            </p>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <Link
                  key={feature.title}
                  to={featureHref(feature, user)}
                  className="group ls-card relative overflow-hidden p-6 transition duration-300 hover:-translate-y-1 hover:shadow-card"
                >
                  <div className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full bg-brand-100/60 blur-2xl transition group-hover:bg-brand-200/70 dark:bg-brand-500/10" aria-hidden="true" />
                  <div className={`inline-flex rounded-xl p-3 ${feature.accent}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-bold text-slate-900 dark:text-white">{feature.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{feature.desc}</p>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-brand-600 dark:text-brand-400">
                    Explore <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </Link>
              );
            })}
          </div>
        </section>

        <section id="quick-links" className="scroll-mt-24 bg-white py-16 dark:bg-slate-900/50">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-600 dark:text-brand-400">Quick Links</p>
              <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">Find your way quickly</h2>
              <p className="mt-3 text-base leading-relaxed text-slate-600 dark:text-slate-400">
                Courses, logins, placement practice, coding help and support — all within reach.
              </p>
            </div>

            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {quickLinks.map((item) => {
                const Icon = item.icon;
                const content = (
                  <>
                    <span className="inline-flex rounded-xl bg-brand-50 p-3 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="mt-3 block text-sm font-bold text-slate-900 dark:text-white">{item.label}</span>
                    <span className="mt-1 block text-xs leading-relaxed text-slate-500 dark:text-slate-400">{item.desc}</span>
                  </>
                );
                return item.to ? (
                  <Link key={item.label} to={item.to} className="group ls-card p-5 transition duration-300 hover:-translate-y-1 hover:border-brand-200 hover:shadow-card dark:hover:border-brand-800">
                    {content}
                    <ArrowRight className="mt-3 h-4 w-4 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-brand-600 dark:group-hover:text-brand-400" />
                  </Link>
                ) : (
                  <a key={item.label} href={item.href} className="group ls-card p-5 transition duration-300 hover:-translate-y-1 hover:border-brand-200 hover:shadow-card dark:hover:border-brand-800">
                    {content}
                    <ArrowRight className="mt-3 h-4 w-4 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-brand-600 dark:group-hover:text-brand-400" />
                  </a>
                );
              })}
            </div>

            <p className="mt-6 text-center text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              New students can create a free account. Instructor and administrator accounts are issued by your administrator.
            </p>
          </div>
        </section>

        <section id="faq" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-16 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-600 dark:text-brand-400">FAQ</p>
              <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">Frequently asked questions</h2>
              <p className="mt-3 text-base leading-relaxed text-slate-600 dark:text-slate-400">
                Everything you need to know before you start learning, taking exams or preparing for placements.
              </p>
              <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                <HelpCircle className="h-5 w-5 text-brand-600 dark:text-brand-400" />
                <p className="mt-3 text-sm font-semibold text-slate-900 dark:text-white">Still have a question?</p>
                <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  Ask LearnSphere about courses, exams, registration or platform features. Guided answers come from the same FAQ content below.
                </p>
                <a href="#ask" className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600 hover:underline dark:text-brand-400">
                  Ask LearnSphere <ArrowRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>

            <div className="space-y-3">
              {faqItems.map((item, index) => {
                const open = openFaq === index;
                return (
                  <div key={item.question} className="ls-card overflow-hidden">
                    <h3>
                      <button
                        type="button"
                        id={`faq-question-${index}`}
                        aria-expanded={open}
                        aria-controls={`faq-answer-${index}`}
                        onClick={() => setOpenFaq(open ? -1 : index)}
                        className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-slate-900 transition hover:bg-slate-50 sm:text-base dark:text-white dark:hover:bg-slate-800/60"
                      >
                        <span>{item.question}</span>
                        <ChevronDown className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`} />
                      </button>
                    </h3>
                    {open && (
                      <div
                        id={`faq-answer-${index}`}
                        role="region"
                        aria-labelledby={`faq-question-${index}`}
                        className="border-t border-slate-100 px-5 py-4 text-sm leading-relaxed text-slate-600 dark:border-slate-800 dark:text-slate-400 ls-rise"
                      >
                        <p>{item.answer}</p>
                        {item.link && (
                          <Link to={item.link.to} className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-brand-600 hover:underline dark:text-brand-400">
                            {item.link.label} <ArrowRight className="h-3.5 w-3.5" />
                          </Link>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section id="ask" className="scroll-mt-24 px-4 pb-16 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-6xl">
            <div className="overflow-hidden rounded-3xl border border-brand-100 bg-gradient-to-br from-brand-50 via-white to-indigo-50 p-6 shadow-card dark:border-brand-900 dark:from-brand-950/40 dark:via-slate-900 dark:to-indigo-950/40 sm:p-8 lg:p-10">
              <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
                <div>
                  <span className="inline-flex items-center gap-2 rounded-full bg-white/70 px-3 py-1 text-xs font-semibold text-brand-700 ring-1 ring-brand-100 dark:bg-slate-900/70 dark:text-brand-300 dark:ring-brand-800">
                    <HelpCircle className="h-3.5 w-3.5" /> Ask LearnSphere
                  </span>
                  <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
                    Ask about courses, exams or getting started
                  </h2>
                  <p className="mt-3 max-w-lg text-base leading-relaxed text-slate-600 dark:text-slate-400">
                    Type a question about how LearnSphere works. Guided answers come from the platform FAQ and are useful for registration, courses, exams, study tools and placement preparation.
                  </p>

                  <div className="mt-5 flex flex-wrap gap-2">
                    {[
                      'How do I enroll in a course?',
                      'How do online exams work?',
                      'How do I reset my password?',
                      'How does the AI assistant work?',
                      'How can I prepare for placements?',
                    ].map((suggestion) => (
                      <button
                        key={suggestion}
                        type="button"
                        onClick={() => ask(suggestion)}
                        className="rounded-full border border-brand-200 bg-white/70 px-3 py-1.5 text-xs font-medium text-brand-700 transition hover:bg-brand-100 dark:border-brand-800 dark:bg-slate-900/70 dark:text-brand-300 dark:hover:bg-brand-950"
                      >
                        {suggestion}
                      </button>
                    ))}
                  </div>

                  <div className="mt-5 rounded-2xl bg-white/70 p-4 text-xs leading-relaxed text-slate-600 dark:bg-slate-900/70 dark:text-slate-400">
                    <p className="font-semibold text-slate-800 dark:text-slate-200">Guided answers, not a substitute for academic advice.</p>
                    <p className="mt-1">
                      For personalized or account-specific help, sign in and use the AI Learning Assistant. This panel uses curated LearnSphere answers, so you will never receive a fabricated response.
                    </p>
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-950/50 sm:p-5">
                  <form onSubmit={submitAsk} className="flex flex-col gap-3 sm:flex-row">
                    <label htmlFor="ask-input" className="sr-only">
                      Ask LearnSphere a question
                    </label>
                    <input
                      id="ask-input"
                      value={askInput}
                      onChange={(event) => setAskInput(event.target.value)}
                      placeholder="Ask about courses, exams, registration or features..."
                      className="ls-input flex-1"
                    />
                    <button type="submit" className="ls-btn-primary px-5 py-2.5">
                      Ask <ArrowRight className="h-4 w-4" />
                    </button>
                  </form>

                  <div aria-live="polite" className="mt-4 min-h-[210px] rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900/60">
                    {!askResult ? (
                      <div className="flex h-full min-h-[180px] flex-col items-center justify-center text-center">
                        <HelpCircle className="h-8 w-8 text-slate-300 dark:text-slate-600" />
                        <p className="mt-3 text-sm font-semibold text-slate-700 dark:text-slate-300">Ask a question to get started</p>
                        <p className="mt-1 max-w-sm text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                          Try “How do I reset my password?” or “How do online exams work?”
                        </p>
                      </div>
                    ) : (
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge tone="brand">Guided answer</Badge>
                          <span className="text-[11px] text-slate-500 dark:text-slate-400">For: “{askAsked}”</span>
                        </div>
                        {askResult.answer ? (
                          <>
                            <p className="mt-3 text-sm leading-relaxed text-slate-700 dark:text-slate-300">{askResult.answer}</p>
                            {askResult.links.length > 0 && (
                              <div className="mt-4 flex flex-wrap gap-2">
                                {askResult.links.map((link) => (
                                  <Link key={link.to} to={link.to} className="inline-flex items-center gap-1.5 rounded-lg bg-brand-50 px-3 py-1.5 text-xs font-semibold text-brand-700 transition hover:bg-brand-100 dark:bg-brand-500/15 dark:text-brand-300 dark:hover:bg-brand-500/25">
                                    {link.label} <ArrowRight className="h-3.5 w-3.5" />
                                  </Link>
                                ))}
                              </div>
                            )}
                          </>
                        ) : (
                          <>
                            <p className="mt-3 text-sm font-semibold text-slate-900 dark:text-white">I don’t have a specific answer for that yet.</p>
                            <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                              Try asking about courses, exams, registration, password reset, AI study tools, coding, placement, attendance or the forum. You can also browse the FAQ.
                            </p>
                            <div className="mt-4 flex flex-wrap gap-2">
                              <a href="#faq" className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
                                Browse FAQ
                              </a>
                              <Link to="/ai-assistant" className="inline-flex items-center gap-1.5 rounded-lg bg-brand-50 px-3 py-1.5 text-xs font-semibold text-brand-700 transition hover:bg-brand-100 dark:bg-brand-500/15 dark:text-brand-300 dark:hover:bg-brand-500/25">
                                Open AI Assistant <ArrowRight className="h-3.5 w-3.5" />
                              </Link>
                            </div>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer id="contact" className="border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-5">
            <div className="lg:col-span-2">
              <Link to="/" className="flex items-center gap-2.5" aria-label="LearnSphere home">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-600 to-indigo-500 text-white">
                  <GraduationCap className="h-5 w-5" />
                </span>
                <span className="text-lg font-extrabold tracking-tight">LearnSphere</span>
              </Link>
              <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                LearnSphere brings courses, examinations, AI study support and placement preparation into one focused student experience.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Badge tone="brand">Students</Badge>
                <Badge tone="emerald">Instructors</Badge>
                <Badge tone="amber">Administrators</Badge>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Explore Courses</h3>
              <ul className="mt-3 space-y-2 text-sm">
                {[
                  { label: 'Course Catalog', to: '/courses' },
                  { label: 'Student Examinations', to: '/exams' },
                  { label: 'Placement Preparation', to: '/placement' },
                  { label: 'Coding Practice', to: '/coding' },
                  { label: 'AI Learning Assistant', to: '/ai-assistant' },
                ].map((link) => (
                  <li key={link.to}>
                    <Link to={link.to} className="text-slate-600 transition hover:text-brand-600 dark:text-slate-400 dark:hover:text-brand-400">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Resources</h3>
              <ul className="mt-3 space-y-2 text-sm">
                {[
                  { label: 'Features', href: '#features' },
                  { label: 'Frequently Asked Questions', href: '#faq' },
                  { label: 'Ask LearnSphere', href: '#ask' },
                  { label: 'Help and Support', href: '#ask' },
                ].map((link) => (
                  <li key={link.label}>
                    <a href={link.href} className="text-slate-600 transition hover:text-brand-600 dark:text-slate-400 dark:hover:text-brand-400">
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Account</h3>
              <ul className="mt-3 space-y-2 text-sm">
                {[
                  { label: 'Student Login', to: '/student-login' },
                  { label: 'Instructor Login', to: '/instructor-login' },
                  { label: 'Admin Login', to: '/admin-login' },
                  { label: 'Create a free account', to: '/register' },
                ].map((link) => (
                  <li key={link.label}>
                    <Link to={link.to} className="text-slate-600 transition hover:text-brand-600 dark:text-slate-400 dark:hover:text-brand-400">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Contact / Support</h3>
              <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                Questions about courses, exams or your account? Use Ask LearnSphere or contact your institution’s support channel.
              </p>
              <a href="#ask" className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600 hover:underline dark:text-brand-400">
                Ask LearnSphere <ArrowRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>

          <div className="mt-10 flex flex-col gap-3 border-t border-slate-200 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800 dark:text-slate-400">
            <p>© {new Date().getFullYear()} LearnSphere. All rights reserved.</p>
            <a href="#top" className="inline-flex items-center gap-1.5 font-medium text-slate-600 transition hover:text-brand-600 dark:text-slate-300 dark:hover:text-brand-400">
              Back to top <ArrowRight className="h-3.5 w-3.5 -rotate-90" />
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}