import React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Navigate, Route, Routes } from 'react-router-dom';

import { AuthProvider } from '../context/AuthContext';
import { ToastProvider } from '../context/ToastContext';
import ProtectedRoute from '../routes/ProtectedRoute';
import RegisterPage from '../pages/auth/RegisterPage';
import StudentLoginPage from '../pages/auth/StudentLoginPage';
import StudentDashboard from '../pages/student/StudentDashboard';
import AdminDashboard from '../pages/admin/AdminDashboard';

const { apiMock } = vi.hoisted(() => ({
  apiMock: { get: vi.fn(), post: vi.fn(), put: vi.fn(), patch: vi.fn(), delete: vi.fn() },
}));

vi.mock('../services/api', () => ({
  default: apiMock,
  extractError: (err) =>
    err?.response?.data?.message || err?.message || 'Something went wrong. Please try again.',
}));

const student = {
  id: 'u-s1',
  fullName: 'Student One',
  email: 'student@example.com',
  role: 'STUDENT',
  status: 'ACTIVE',
  department: 'CSE',
};

const admin = { ...student, id: 'u-a1', email: 'admin@example.com', role: 'ADMIN' };

function authPayload(user) {
  return {
    data: {
      data: {
        accessToken: 'test-access-token',
        refreshToken: 'test-refresh-token',
        user,
      },
    },
  };
}

function renderApp(initialPath, routes) {
  return render(
    <ToastProvider>
      <AuthProvider>
        <MemoryRouter initialEntries={[initialPath]}>
          <Routes>{routes}</Routes>
        </MemoryRouter>
      </AuthProvider>
    </ToastProvider>
  );
}

const protectedRoutes = (extra = []) => [
  <Route key="login" path="/login" element={<Navigate to="/student-login" replace />} />,
  <Route key="student-login" path="/student-login" element={<StudentLoginPage />} />,
  <Route key="register" path="/register" element={<RegisterPage />} />,
  <Route key="student" path="/student" element={
    <ProtectedRoute roles={['STUDENT']}><StudentDashboard /></ProtectedRoute>
  } />,
  <Route key="admin" path="/admin" element={
    <ProtectedRoute roles={['ADMIN']}><AdminDashboard /></ProtectedRoute>
  } />,
  ...extra,
];

beforeEach(() => {
  localStorage.clear();
  apiMock.get.mockReset();
  apiMock.post.mockReset();
  apiMock.get.mockResolvedValue({ data: { data: {} } });
});

describe('registration workflow', () => {
  it('registers a student and lands on the student dashboard', async () => {
    apiMock.post.mockImplementation((url) => {
      if (url === '/auth/register') return Promise.resolve(authPayload(student));
      return Promise.resolve({ data: { data: {} } });
    });
    apiMock.get.mockResolvedValue({
      data: { data: { enrolledCoursesCount: 3, attendancePercentage: 80, upcomingExams: [] } },
    });

    renderApp('/register', protectedRoutes());

    fireEvent.change(screen.getByLabelText(/full name/i), { target: { value: 'New Student' } });
    fireEvent.change(screen.getByLabelText(/email address/i), { target: { value: 'new@student.test' } });
    fireEvent.change(screen.getByLabelText(/password/i), { target: { value: 'Password123!' } });
    fireEvent.click(screen.getByRole('button', { name: /create account/i }));

    expect(await screen.findByText('Student Dashboard')).toBeInTheDocument();
    expect(apiMock.post).toHaveBeenCalledWith('/auth/register', expect.objectContaining({
      email: 'new@student.test',
      role: 'STUDENT',
    }));
    expect(localStorage.getItem('ls_access_token')).toBe('test-access-token');
  });

  it('shows the registration error and stays on the form when the API rejects', async () => {
    apiMock.post.mockRejectedValue({
      response: { data: { message: 'Email is already registered' } },
    });

    renderApp('/register', protectedRoutes());

    fireEvent.change(screen.getByLabelText(/full name/i), { target: { value: 'Dup Student' } });
    fireEvent.change(screen.getByLabelText(/email address/i), { target: { value: 'dup@student.test' } });
    fireEvent.change(screen.getByLabelText(/password/i), { target: { value: 'Password123!' } });
    fireEvent.click(screen.getByRole('button', { name: /create account/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Email is already registered');
    expect(screen.queryByText('Student Dashboard')).not.toBeInTheDocument();
    expect(localStorage.getItem('ls_access_token')).toBeNull();
  });
});

describe('protected routes and role redirects', () => {
  it('sends an anonymous user to the student login', async () => {
    renderApp('/student', protectedRoutes());

    expect(await screen.findByRole('heading', { name: 'Student Login' })).toBeInTheDocument();
    expect(screen.queryByText('Student Dashboard')).not.toBeInTheDocument();
  });

  it('rejects a student who opens the admin area and redirects to the student dashboard', async () => {
    localStorage.setItem('ls_access_token', 'test-access-token');
    localStorage.setItem('ls_user', JSON.stringify(student));
    apiMock.get.mockImplementation((url) => {
      if (url === '/users/me') return Promise.resolve({ data: { data: student } });
      if (url === '/analytics/student') return Promise.resolve({ data: { data: { enrolledCoursesCount: 1 } } });
      return Promise.resolve({ data: { data: {} } });
    });

    renderApp('/admin', protectedRoutes());

    expect(await screen.findByText('Student Dashboard')).toBeInTheDocument();
    expect(screen.queryByText('Administrator Overview')).not.toBeInTheDocument();
  });

  it('rejects an admin who opens the student area and redirects to the admin dashboard', async () => {
    localStorage.setItem('ls_access_token', 'test-access-token');
    localStorage.setItem('ls_user', JSON.stringify(admin));
    apiMock.get.mockImplementation((url) => {
      if (url === '/users/me') return Promise.resolve({ data: { data: admin } });
      return Promise.resolve({ data: { data: {} } });
    });

    renderApp('/student', protectedRoutes());

    expect(await screen.findByText('Administrator Overview')).toBeInTheDocument();
    expect(screen.queryByText('Student Dashboard')).not.toBeInTheDocument();
  });
});

describe('dashboard API states', () => {
  it('shows a loading state while the dashboard data is requested', async () => {
    let resolveDashboard;
    apiMock.get.mockImplementation((url) => {
      if (url === '/users/me') return Promise.resolve({ data: { data: student } });
      if (url === '/analytics/student') return new Promise((resolve) => { resolveDashboard = resolve; });
      return Promise.resolve({ data: { data: {} } });
    });
    localStorage.setItem('ls_access_token', 'test-access-token');
    localStorage.setItem('ls_user', JSON.stringify(student));

    renderApp('/student', protectedRoutes());

    await waitFor(() => expect(screen.getByText(/loading your dashboard/i)).toBeInTheDocument());

    resolveDashboard({ data: { data: { enrolledCoursesCount: 4, attendancePercentage: 90 } } });
    await waitFor(() => expect(screen.getByText('Student Dashboard')).toBeInTheDocument());
    expect(screen.getByText('4')).toBeInTheDocument();
  });

  it('shows a friendly error when the dashboard API fails', async () => {
    apiMock.get.mockImplementation((url) => {
      if (url === '/users/me') return Promise.resolve({ data: { data: student } });
      if (url === '/analytics/student') {
        return Promise.reject({ response: { data: { message: 'Analytics temporarily unavailable' } } });
      }
      return Promise.resolve({ data: { data: {} } });
    });
    localStorage.setItem('ls_access_token', 'test-access-token');
    localStorage.setItem('ls_user', JSON.stringify(student));

    renderApp('/student', protectedRoutes());

    expect(await screen.findByText(/analytics temporarily unavailable/i)).toBeInTheDocument();
    expect(screen.queryByText('Student Dashboard')).not.toBeInTheDocument();
  });
});

describe('dashboard navigation', () => {
  it('navigates from the student dashboard to the AI assistant', async () => {
    apiMock.get.mockImplementation((url) => {
      if (url === '/users/me') return Promise.resolve({ data: { data: student } });
      if (url === '/analytics/student') return Promise.resolve({ data: { data: { enrolledCoursesCount: 0 } } });
      return Promise.resolve({ data: { data: {} } });
    });
    localStorage.setItem('ls_access_token', 'test-access-token');
    localStorage.setItem('ls_user', JSON.stringify(student));

    renderApp('/student', [
      ...protectedRoutes(),
      <Route key="ai" path="/ai-assistant" element={<div>AI Assistant Page</div>} />,
    ]);

    expect(await screen.findByText('Student Dashboard')).toBeInTheDocument();
    fireEvent.click(await screen.findByRole('link', { name: /ask ai assistant/i }));
    expect(await screen.findByText('AI Assistant Page')).toBeInTheDocument();
  });
});
