import React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';

import { AuthProvider } from '../context/AuthContext';
import { ToastProvider } from '../context/ToastContext';
import CoursesPage from '../pages/courses/CoursesPage';
import AdminCoursesPage from '../pages/admin/AdminCoursesPage';
import InstructorCoursesPage from '../pages/instructor/InstructorCoursesPage';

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
};

const admin = { ...student, id: 'u-a1', email: 'admin@example.com', role: 'ADMIN' };
const instructor = { ...student, id: 'u-i1', email: 'instructor@example.com', role: 'INSTRUCTOR' };

function renderApp(initialPath, route) {
  return render(
    <ToastProvider>
      <AuthProvider>
        <MemoryRouter initialEntries={[initialPath]}>
          <Routes>{route}</Routes>
        </MemoryRouter>
      </AuthProvider>
    </ToastProvider>
  );
}

function loginAs(user) {
  localStorage.setItem('ls_access_token', 'test-token');
  localStorage.setItem('ls_user', JSON.stringify(user));
}

function mockProfile(user) {
  apiMock.get.mockImplementation((url) => {
    if (url === '/users/me') return Promise.resolve({ data: { data: user } });
    if (url === '/courses') return Promise.resolve({ data: { data: { items: [] } } });
    if (url === '/courses/my-courses') return Promise.resolve({ data: { data: [] } });
    return Promise.resolve({ data: { data: {} } });
  });
}

beforeEach(() => {
  localStorage.clear();
  apiMock.get.mockReset();
  apiMock.post.mockReset();
  apiMock.put.mockReset();
  apiMock.delete.mockReset();
});

describe('student course catalog and My Courses', () => {
  it('shows published courses, enrolls and opens My Courses', async () => {
    loginAs(student);
    mockProfile(student);
    apiMock.get.mockImplementation((url) => {
      if (url === '/users/me') return Promise.resolve({ data: { data: student } });
      if (url === '/courses') {
        return Promise.resolve({
          data: {
            data: {
              items: [
                { id: 'c1', title: 'Java 101', category: 'Computer Science', level: 'BEGINNER', description: 'Java basics', estimatedHours: 10, enrolledCount: 3 },
                { id: 'c2', title: 'React Basics', category: 'Web Development', level: 'BEGINNER', description: 'React basics', estimatedHours: 8, enrolledCount: 1 },
              ],
            },
          },
        });
      }
      if (url === '/courses/my-courses') {
        return Promise.resolve({
          data: {
            data: [
              {
                id: 'e1',
                courseId: 'c1',
                courseTitle: 'Java 101',
                status: 'ACTIVE',
                completedLessons: 2,
                totalLessons: 10,
                progressPercent: 20,
              },
            ],
          },
        });
      }
      return Promise.resolve({ data: { data: {} } });
    });
    apiMock.post.mockResolvedValue({ data: { data: {} } });

    renderApp('/courses', [
      <Route key="courses" path="/courses" element={<CoursesPage />} />,
      <Route key="detail" path="/courses/:id" element={<div>Course Detail</div>} />,
    ]);

    expect(await screen.findByText('Java 101')).toBeInTheDocument();
    expect(screen.getByText('React Basics')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Enroll' }));
    await waitFor(() => expect(apiMock.post).toHaveBeenCalledWith('/courses/c2/enroll'));
    expect(await screen.findAllByRole('link', { name: 'Continue' })).toHaveLength(2);

    await waitFor(() => expect(screen.getByRole('button', { name: /My Courses \(1\)/ })).toBeInTheDocument());
    fireEvent.click(screen.getByRole('button', { name: /My Courses \(1\)/ }));
    expect(await screen.findByText('Java 101')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Continue Course/ })).toBeInTheDocument();
    expect(screen.queryByText('React Basics')).not.toBeInTheDocument();
  });
});

describe('admin course management', () => {
  it('lists, publishes and edits courses', async () => {
    loginAs(admin);
    mockProfile(admin);
    apiMock.get.mockImplementation((url) => {
      if (url === '/users/me') return Promise.resolve({ data: { data: admin } });
      if (url === '/courses') {
        return Promise.resolve({
          data: {
            data: {
              items: [
                { id: 'd1', title: 'Draft Course', code: 'D101', status: 'DRAFT', description: 'Draft', instructorName: 'Admin', estimatedHours: 5, enrolledCount: 0 },
                { id: 'p1', title: 'Existing Course', code: 'P101', status: 'PUBLISHED', description: 'Published', instructorName: 'Instructor', estimatedHours: 9, enrolledCount: 4 },
              ],
            },
          },
        });
      }
      return Promise.resolve({ data: { data: {} } });
    });
    apiMock.post.mockResolvedValue({ data: { data: {} } });
    apiMock.put.mockResolvedValue({ data: { data: {} } });

    renderApp('/admin/courses', [
      <Route key="admin-courses" path="/admin/courses" element={<AdminCoursesPage />} />,
    ]);

    expect(await screen.findByText('Draft Course')).toBeInTheDocument();
    expect(screen.getByText('Existing Course')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Publish/ }));
    await waitFor(() => expect(apiMock.post).toHaveBeenCalledWith('/courses/d1/publish'));

    const editButtons = screen.getAllByRole('button', { name: /Edit/ });
    fireEvent.click(editButtons[1]);

    const titleInput = await screen.findByDisplayValue('Existing Course');
    fireEvent.change(titleInput, { target: { value: 'Renamed Course' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save Changes' }));

    await waitFor(() => expect(apiMock.put).toHaveBeenCalledWith('/courses/p1', expect.objectContaining({ title: 'Renamed Course' })));
    await waitFor(() => expect(screen.queryByDisplayValue('Existing Course')).not.toBeInTheDocument());
  });
});

describe('instructor course management', () => {
  it('lists assigned courses and opens the editor', async () => {
    loginAs(instructor);
    mockProfile(instructor);
    apiMock.get.mockImplementation((url) => {
      if (url === '/users/me') return Promise.resolve({ data: { data: instructor } });
      if (url === '/courses') {
        return Promise.resolve({
          data: {
            data: {
              items: [
                { id: 'c1', title: 'Instructor Course', code: 'I101', status: 'PUBLISHED', description: 'Taught by me', instructorName: 'Instructor', estimatedHours: 12, enrolledCount: 5 },
              ],
            },
          },
        });
      }
      return Promise.resolve({ data: { data: {} } });
    });

    renderApp('/instructor/courses', [
      <Route key="instructor-courses" path="/instructor/courses" element={<InstructorCoursesPage />} />,
    ]);

    expect(await screen.findByText('Instructor Course')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Edit' }));
    const titleInput = await screen.findByDisplayValue('Instructor Course');
    expect(titleInput).toBeInTheDocument();
  });
});
