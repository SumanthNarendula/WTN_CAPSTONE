import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import ProtectedRoute from './routes/ProtectedRoute';
import AppLayout from './layout/AppLayout';

import LandingPage from './pages/auth/LandingPage';
import LoginPage from './pages/auth/LoginPage';
import StudentLoginPage from './pages/auth/StudentLoginPage';
import InstructorLoginPage from './pages/auth/InstructorLoginPage';
import AdminLoginPage from './pages/auth/AdminLoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage';
import ResetPasswordPage from './pages/auth/ResetPasswordPage';

import StudentDashboard from './pages/student/StudentDashboard';
import SmartLearningPage from './pages/student/SmartLearningPage';
import AiAssistantPage from './pages/student/AiAssistantPage';
import NotesSummarizerPage from './pages/student/NotesSummarizerPage';
import AttendancePage from './pages/student/AttendancePage';
import NotificationsPage from './pages/student/NotificationsPage';
import ProfilePage from './pages/student/ProfilePage';

import CoursesPage from './pages/courses/CoursesPage';
import CourseDetailPage from './pages/courses/CourseDetailPage';

import ExamsPage from './pages/exams/ExamsPage';
import ExamAttemptPage from './pages/exams/ExamAttemptPage';

import CodingPage from './pages/placement/CodingPage';
import PlacementPage from './pages/placement/PlacementPage';
import ForumPage from './pages/forum/ForumPage';

import InstructorDashboard from './pages/instructor/InstructorDashboard';
import InstructorCoursesPage from './pages/instructor/InstructorCoursesPage';
import QuestionBankPage from './pages/instructor/QuestionBankPage';
import InstructorExamsPage from './pages/instructor/InstructorExamsPage';
import ExamMonitoringPage from './pages/instructor/ExamMonitoringPage';
import GradeExamsPage from './pages/instructor/GradeExamsPage';

import AdminDashboard from './pages/admin/AdminDashboard';
import AdminCoursesPage from './pages/admin/AdminCoursesPage';
import AdminUsersPage from './pages/admin/AdminUsersPage';
import AdminModerationPage from './pages/admin/AdminModerationPage';
import AdminSettingsPage from './pages/admin/AdminSettingsPage';
import AdminAnalyticsPage from './pages/admin/AdminAnalyticsPage';
import AdminDepartmentsPage from './pages/admin/AdminDepartmentsPage';
import AdminBatchesPage from './pages/admin/AdminBatchesPage';
import AdminExamsPage from './pages/admin/AdminExamsPage';
import AdminCertificatesPage from './pages/admin/AdminCertificatesPage';
import AdminAnnouncementsPage from './pages/admin/AdminAnnouncementsPage';
import AdminSupportTicketsPage from './pages/admin/AdminSupportTicketsPage';

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              {/* Public */}
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/student-login" element={<StudentLoginPage />} />
              <Route path="/instructor-login" element={<InstructorLoginPage />} />
              <Route path="/admin-login" element={<AdminLoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/reset-password" element={<ResetPasswordPage />} />

              {/* Authenticated Shell */}
              <Route
                element={
                  <ProtectedRoute>
                    <AppLayout />
                  </ProtectedRoute>
                }
              >
                {/* Shared */}
                <Route path="/courses" element={<CoursesPage />} />
                <Route path="/courses/:id" element={<CourseDetailPage />} />
                <Route path="/ai-assistant" element={<AiAssistantPage />} />
                <Route path="/notes-summarizer" element={<NotesSummarizerPage />} />
                <Route path="/coding" element={<CodingPage />} />
                <Route path="/placement" element={<PlacementPage />} />
                <Route path="/attendance" element={<AttendancePage />} />
                <Route path="/forum" element={<ForumPage />} />
                <Route path="/notifications" element={<NotificationsPage />} />
                <Route path="/profile" element={<ProfilePage />} />

                {/* Student */}
                <Route path="/student" element={<ProtectedRoute roles={['STUDENT']}><StudentDashboard /></ProtectedRoute>} />
                <Route path="/dashboard" element={<Navigate to="/student" replace />} />
                <Route path="/exams" element={<ProtectedRoute roles={['STUDENT']}><ExamsPage /></ProtectedRoute>} />
                <Route path="/smart-learning" element={<ProtectedRoute roles={['STUDENT']}><SmartLearningPage /></ProtectedRoute>} />

                {/* Instructor */}
                <Route path="/instructor" element={<ProtectedRoute roles={['INSTRUCTOR', 'ADMIN']}><InstructorDashboard /></ProtectedRoute>} />
                <Route path="/instructor/courses" element={<ProtectedRoute roles={['INSTRUCTOR', 'ADMIN']}><InstructorCoursesPage /></ProtectedRoute>} />
                <Route path="/instructor/question-bank" element={<ProtectedRoute roles={['INSTRUCTOR', 'ADMIN']}><QuestionBankPage /></ProtectedRoute>} />
                <Route path="/instructor/exams" element={<ProtectedRoute roles={['INSTRUCTOR', 'ADMIN']}><InstructorExamsPage /></ProtectedRoute>} />
                <Route path="/instructor/exam-monitoring" element={<ProtectedRoute roles={['INSTRUCTOR', 'ADMIN']}><ExamMonitoringPage /></ProtectedRoute>} />
                <Route path="/instructor/grade-exams" element={<ProtectedRoute roles={['INSTRUCTOR', 'ADMIN']}><GradeExamsPage /></ProtectedRoute>} />

                {/* Admin */}
                <Route path="/admin" element={<ProtectedRoute roles={['ADMIN']}><AdminDashboard /></ProtectedRoute>} />
                <Route path="/admin/courses" element={<ProtectedRoute roles={['ADMIN']}><AdminCoursesPage /></ProtectedRoute>} />
                <Route path="/admin/users" element={<ProtectedRoute roles={['ADMIN']}><AdminUsersPage /></ProtectedRoute>} />
                <Route path="/admin/moderation" element={<ProtectedRoute roles={['ADMIN']}><AdminModerationPage /></ProtectedRoute>} />
                <Route path="/admin/settings" element={<ProtectedRoute roles={['ADMIN']}><AdminSettingsPage /></ProtectedRoute>} />
                <Route path="/admin/analytics" element={<ProtectedRoute roles={['ADMIN']}><AdminAnalyticsPage /></ProtectedRoute>} />
                <Route path="/admin/departments" element={<ProtectedRoute roles={['ADMIN']}><AdminDepartmentsPage /></ProtectedRoute>} />
                <Route path="/admin/batches" element={<ProtectedRoute roles={['ADMIN']}><AdminBatchesPage /></ProtectedRoute>} />
                <Route path="/admin/exams" element={<ProtectedRoute roles={['ADMIN']}><AdminExamsPage /></ProtectedRoute>} />
                <Route path="/admin/certificates" element={<ProtectedRoute roles={['ADMIN']}><AdminCertificatesPage /></ProtectedRoute>} />
                <Route path="/admin/announcements" element={<ProtectedRoute roles={['ADMIN']}><AdminAnnouncementsPage /></ProtectedRoute>} />
                <Route path="/admin/support-tickets" element={<ProtectedRoute roles={['ADMIN']}><AdminSupportTicketsPage /></ProtectedRoute>} />
              </Route>

              {/* Exam attempt renders without the app shell/sidebar so the full screen and
                  exam controls are unobstructed. */}
              <Route path="/exams/attempt/:attemptId" element={<ProtectedRoute roles={['STUDENT']}><ExamAttemptPage /></ProtectedRoute>} />

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}
