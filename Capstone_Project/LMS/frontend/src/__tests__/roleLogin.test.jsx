import React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Navigate, Route, Routes } from 'react-router-dom';

import { AuthProvider } from '../context/AuthContext';
import { ThemeProvider } from '../context/ThemeContext';
import { ToastProvider } from '../context/ToastContext';
import ProtectedRoute from '../routes/ProtectedRoute';
import StudentLoginPage from '../pages/auth/StudentLoginPage';
import InstructorLoginPage from '../pages/auth/InstructorLoginPage';
import AdminLoginPage from '../pages/auth/AdminLoginPage';
import LandingPage from '../pages/auth/LandingPage';

const { apiMock } = vi.hoisted(() => ({
  apiMock: { get: vi.fn(), post: vi.fn(), put: vi.fn(), patch: vi.fn(), delete: vi.fn() },
}));

vi.mock('../services/api', () => ({
  default: apiMock,
  extractError: (err) =>
    err?.response?.data?.message || err?.message || 'Something went wrong. Please try again.',
}));

function authResponse(role) {
  return {
    data: {
      data: {
        accessToken: 'test-access-token',
        refreshToken: 'test-refresh-token',
        expiresInMs: 3600000,
        user: {
          id: 'user-1',
          fullName: 'Test User',
          email: 'user@example.com',
          role,
          status: 'ACTIVE',
          department: '',
        },
      },
    },
  };
}

function renderApp(initialPath) {
  return render(
    <ToastProvider>
      <AuthProvider>
        <MemoryRouter initialEntries={[initialPath]}>
          <Routes>
            <Route path="/login" element={<Navigate to="/student-login" replace />} />
            <Route path="/student-login" element={<StudentLoginPage />} />
            <Route path="/instructor-login" element={<InstructorLoginPage />} />
            <Route path="/admin-login" element={<AdminLoginPage />} />
            <Route path="/student" element={
              <ProtectedRoute roles={['STUDENT']}><div>Student Dashboard</div></ProtectedRoute>
            } />
            <Route path="/instructor" element={
              <ProtectedRoute roles={['INSTRUCTOR']}><div>Instructor Dashboard</div></ProtectedRoute>
            } />
            <Route path="/admin" element={
              <ProtectedRoute roles={['ADMIN']}><div>Admin Dashboard</div></ProtectedRoute>
            } />
            <Route path="/dashboard" element={<Navigate to="/student" replace />} />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    </ToastProvider>
  );
}

function mockLoginRole(role) {
  apiMock.post.mockImplementation((url) => {
    if (url === '/auth/login') return Promise.resolve(authResponse(role));
    if (url === '/auth/logout') return Promise.resolve({ data: { data: null } });
    return Promise.resolve({ data: { data: null } });
  });
}

function submitLogin() {
  fireEvent.change(screen.getByLabelText(/email address/i), { target: { value: 'user@example.com' } });
  fireEvent.change(screen.getByLabelText(/^password/i), { target: { value: 'password123' } });
  fireEvent.click(screen.getByRole('button', { name: /sign in/i }));
}

beforeEach(() => {
  localStorage.clear();
  apiMock.post.mockReset();
  apiMock.get.mockReset();
});

describe('landing page role entry points', () => {
  it('offers student, instructor and admin login cards', () => {
    render(
      <ThemeProvider>
        <AuthProvider>
          <MemoryRouter initialEntries={['/']}>
            <LandingPage />
          </MemoryRouter>
        </AuthProvider>
      </ThemeProvider>
    );
    const expected = [
      ['Student Login', '/student-login'],
      ['Instructor Login', '/instructor-login'],
      ['Admin Login', '/admin-login'],
    ];
    for (const [label, href] of expected) {
      const links = screen.getAllByRole('link', { name: label });
      expect(links.some((link) => link.getAttribute('href') === href)).toBe(true);
    }
  });

  it('links students to registration but not instructors or admins', () => {
    render(
      <ThemeProvider>
        <AuthProvider>
          <MemoryRouter initialEntries={['/']}>
            <LandingPage />
          </MemoryRouter>
        </AuthProvider>
      </ThemeProvider>
    );
    expect(screen.getAllByRole('link', { name: /create a free account/i }).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/accounts are created by your administrator/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/accounts are issued by your administrator/i).length).toBeGreaterThan(0);
  });
});

describe('role-specific login', () => {
  it('shows a student portal with public student registration', () => {
    renderApp('/student-login');
    expect(screen.getByRole('heading', { name: 'Student Login' })).toBeInTheDocument();
    expect(screen.getByText(/courses, exams, the ai assistant/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /create a free student account/i })).toHaveAttribute('href', '/register');
  });

  it('does not offer public registration on the instructor portal', () => {
    renderApp('/instructor-login');
    expect(screen.getByRole('heading', { name: 'Instructor Login' })).toBeInTheDocument();
    expect(screen.getByText(/created and assigned by your administrator/i)).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /create an account|create a free/i })).not.toBeInTheDocument();
  });

  it('does not offer public registration on the admin portal', () => {
    renderApp('/admin-login');
    expect(screen.getByRole('heading', { name: 'Admin Login' })).toBeInTheDocument();
    expect(screen.getByText(/issued by your administrator/i)).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /create an account|create a free/i })).not.toBeInTheDocument();
  });

  it('redirects /login to the student portal', () => {
    renderApp('/login');
    expect(screen.getByRole('heading', { name: 'Student Login' })).toBeInTheDocument();
  });

  it('sends a student to /student after a successful login', async () => {
    mockLoginRole('STUDENT');
    renderApp('/student-login');

    submitLogin();

    expect(await screen.findByText('Student Dashboard')).toBeInTheDocument();
    expect(localStorage.getItem('ls_access_token')).toBe('test-access-token');
    expect(localStorage.getItem('ls_user')).toContain('"STUDENT"');
  });

  it('sends an instructor to /instructor after a successful login', async () => {
    mockLoginRole('INSTRUCTOR');
    renderApp('/instructor-login');

    submitLogin();

    expect(await screen.findByText('Instructor Dashboard')).toBeInTheDocument();
    expect(localStorage.getItem('ls_access_token')).toBe('test-access-token');
  });

  it('sends an admin to /admin after a successful login', async () => {
    mockLoginRole('ADMIN');
    renderApp('/admin-login');

    submitLogin();

    expect(await screen.findByText('Admin Dashboard')).toBeInTheDocument();
    expect(localStorage.getItem('ls_access_token')).toBe('test-access-token');
  });

  it('rejects a student account used on the admin portal and clears the session', async () => {
    mockLoginRole('STUDENT');
    renderApp('/admin-login');

    submitLogin();

    expect(await screen.findByText(/belong to a Student account/i)).toBeInTheDocument();
    expect(screen.getByText(/Please use the Admin login/i)).toBeInTheDocument();
    expect(screen.queryByText('Admin Dashboard')).not.toBeInTheDocument();
    expect(localStorage.getItem('ls_access_token')).toBeNull();
    expect(localStorage.getItem('ls_refresh_token')).toBeNull();
    expect(localStorage.getItem('ls_user')).toBeNull();
    expect(apiMock.post).toHaveBeenCalledWith('/auth/logout', { refreshToken: 'test-refresh-token' });
  });

  it('rejects an instructor account used on the student portal', async () => {
    mockLoginRole('INSTRUCTOR');
    renderApp('/student-login');

    submitLogin();

    expect(await screen.findByText(/belong to an Instructor account/i)).toBeInTheDocument();
    expect(screen.queryByText('Student Dashboard')).not.toBeInTheDocument();
    expect(localStorage.getItem('ls_access_token')).toBeNull();
  });

  it('keeps /dashboard working as an alias for the student home', async () => {
    mockLoginRole('STUDENT');
    renderApp('/dashboard');

    // Not authenticated yet: the protected shell sends the user to sign in.
    expect(await screen.findByRole('heading', { name: 'Student Login' })).toBeInTheDocument();
  });
});
