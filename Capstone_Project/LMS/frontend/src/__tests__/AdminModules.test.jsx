import React from 'react';
import { describe, expect, it, beforeEach, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

vi.mock('../services/api', async (importOriginal) => {
  const actual = await importOriginal();
  return {
    default: {
      get: vi.fn(),
      post: vi.fn(),
      put: vi.fn(),
      patch: vi.fn(),
      delete: vi.fn(),
    },
    extractError: actual.extractError,
  };
});

vi.mock('recharts', () => {
  const Box = ({ children }) => <div>{children}</div>;
  return {
    ResponsiveContainer: Box,
    LineChart: Box,
    Line: Box,
    XAxis: Box,
    YAxis: Box,
    CartesianGrid: Box,
    Tooltip: Box,
    BarChart: Box,
    Bar: Box,
  };
});

import api from '../services/api';
import { ToastProvider } from '../context/ToastContext';
import AdminAnalyticsPage from '../pages/admin/AdminAnalyticsPage';
import AdminBatchesPage from '../pages/admin/AdminBatchesPage';
import AdminCertificatesPage from '../pages/admin/AdminCertificatesPage';
import AdminDepartmentsPage from '../pages/admin/AdminDepartmentsPage';
import AdminExamsPage from '../pages/admin/AdminExamsPage';
import AdminAnnouncementsPage from '../pages/admin/AdminAnnouncementsPage';
import AdminSupportTicketsPage from '../pages/admin/AdminSupportTicketsPage';

const renderPage = (ui) => render(
  <ToastProvider>
    <MemoryRouter>{ui}</MemoryRouter>
  </ToastProvider>,
);

const page = (items, totalElements = items.length) => ({
  data: { data: { items, totalElements, page: 0, size: 10, totalPages: 1, last: true } },
});

const department = {
  id: 'dept1', code: 'CSE', name: 'Computer Science', description: 'Computing',
  headName: 'Dr. Admin', active: true, studentCount: 12, instructorCount: 3, batchCount: 2,
};

const batch = {
  id: 'batch1', code: 'CSE-2026', name: 'CSE Batch A', departmentName: 'Computer Science',
  academicYear: '2026-27', instructorName: 'Dr. Instructor', capacity: 30,
  studentCount: 12, availableSeats: 18, active: true,
};

const exam = {
  id: 'exam1', title: 'Java Exam', courseId: 'course1', courseTitle: 'Java',
  status: 'PUBLISHED', durationMinutes: 60, maxAttempts: 2, paperApproved: true,
  resultsReleased: true, totalMarks: 20, questionCount: 10, createdBy: 'admin1',
};

const certificate = {
  id: 'cert1', certificateNumber: 'LS-2026-ABC123', studentId: 'student1',
  studentName: 'Student One', studentEmail: 'student1@student.test',
  courseId: 'course1', courseTitle: 'Java', batchId: 'batch1', batchName: 'CSE Batch A',
  issueReason: 'Course completion', status: 'VERIFIED',
  issuedAt: '2026-12-01T00:00:00Z',
};

const announcement = {
  id: 'ann1', title: 'Semester schedule', message: 'Exams begin next week.',
  audience: 'ALL', courseId: null, courseTitle: null, published: true,
  publishedAt: '2026-12-01T00:00:00Z', authorName: 'Administrator',
};

const ticket = {
  id: 'ticket1', ticketNumber: 'TSK-2026-XYZ789', subject: 'Login loop',
  description: 'Students cannot log in.', category: 'Technical',
  userId: 'student1', userEmail: 'student1@student.test', userName: 'Student One',
  assigneeId: 'admin1', assigneeName: 'Administrator',
  status: 'OPEN', priority: 'HIGH', resolvedAt: null, replies: [],
  createdAt: '2026-12-01T00:00:00Z', updatedAt: '2026-12-01T00:00:00Z',
};

beforeEach(() => {
  vi.clearAllMocks();
});

describe('Admin module pages', () => {
  it('loads departments with search results and shows an empty state', async () => {
    api.get.mockResolvedValueOnce(page([department]));

    const { unmount } = renderPage(<AdminDepartmentsPage />);
    expect(await screen.findByText('Computer Science')).toBeInTheDocument();
    expect(screen.getByText(/CSE/)).toBeInTheDocument();
    expect(screen.getByText(/12 students/)).toBeInTheDocument();
    unmount();

    api.get.mockResolvedValueOnce(page([]));
    renderPage(<AdminDepartmentsPage />);
    expect(await screen.findByText('No departments found')).toBeInTheDocument();
  });

  it('shows a department error state with a retry action', async () => {
    api.get.mockRejectedValueOnce({ response: { data: { message: 'Database unavailable' } } });

    renderPage(<AdminDepartmentsPage />);
    expect(await screen.findByText('Could not load this module')).toBeInTheDocument();
    expect(screen.getByText('Database unavailable')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument();
  });

  it('loads batches with student counts and availability', async () => {
    api.get.mockImplementation((url) => {
      if (url === '/admin/batches') return Promise.resolve(page([batch]));
      if (url === '/admin/departments') return Promise.resolve(page([]));
      if (url === '/admin/users') return Promise.resolve(page([]));
      return Promise.resolve(page([]));
    });

    renderPage(<AdminBatchesPage />);
    expect(await screen.findByText('CSE Batch A')).toBeInTheDocument();
    expect(screen.getByText('CSE-2026')).toBeInTheDocument();
    expect(screen.getByText('12 / 30')).toBeInTheDocument();
    expect(screen.getByText('18 seats available')).toBeInTheDocument();
  });

  it('loads examinations with paper and result state', async () => {
    api.get.mockImplementation((url) => {
      if (url === '/admin/exams') return Promise.resolve(page([exam]));
      if (url === '/courses') return Promise.resolve(page([]));
      return Promise.resolve(page([]));
    });

    renderPage(<AdminExamsPage />);
    expect(await screen.findByText('Java Exam')).toBeInTheDocument();
    expect(screen.getAllByText('Published').length).toBeGreaterThan(0);
    expect(screen.getByText('10 questions')).toBeInTheDocument();
    expect(screen.getByText('20 marks')).toBeInTheDocument();
  });

  it('loads certificates with student and course details', async () => {
    api.get.mockImplementation((url) => {
      if (url === '/admin/certificates') return Promise.resolve(page([certificate]));
      if (url === '/admin/users') return Promise.resolve(page([]));
      if (url === '/courses') return Promise.resolve(page([]));
      if (url === '/admin/batches') return Promise.resolve(page([]));
      return Promise.resolve(page([]));
    });

    renderPage(<AdminCertificatesPage />);
    expect(await screen.findByText('LS-2026-ABC123')).toBeInTheDocument();
    expect(screen.getByText('Student One')).toBeInTheDocument();
    expect(screen.getByText('Java')).toBeInTheDocument();
    expect(screen.getByText('CSE Batch A')).toBeInTheDocument();
  });

  it('loads announcements with audience and status', async () => {
    api.get.mockImplementation((url) => {
      if (url === '/admin/announcements') return Promise.resolve(page([announcement]));
      if (url === '/courses') return Promise.resolve(page([]));
      return Promise.resolve(page([]));
    });

    renderPage(<AdminAnnouncementsPage />);
    expect(await screen.findByText('Semester schedule')).toBeInTheDocument();
    expect(screen.getAllByText('All users').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Published').length).toBeGreaterThan(0);
    expect(within(screen.getByRole('table')).getByText('Exams begin next week.')).toBeInTheDocument();
  });

  it('loads support tickets with requester and priority', async () => {
    api.get.mockImplementation((url) => {
      if (url === '/admin/support-tickets') return Promise.resolve(page([ticket]));
      if (url === '/admin/support-tickets/assignees') return Promise.resolve({ data: { data: [] } });
      if (url === '/admin/users') return Promise.resolve(page([]));
      return Promise.resolve(page([]));
    });

    renderPage(<AdminSupportTicketsPage />);
    expect(await screen.findByText('TSK-2026-XYZ789')).toBeInTheDocument();
    expect(screen.getByText('Login loop')).toBeInTheDocument();
    expect(screen.getByText('Student One')).toBeInTheDocument();
    expect(screen.getByText('HIGH')).toBeInTheDocument();
    expect(screen.getByText('OPEN')).toBeInTheDocument();
  });

  it('loads analytics dashboard data and charts', async () => {
    api.get.mockResolvedValue({
      data: {
        data: {
          summary: {
            totalStudents: 120, totalCourses: 12, totalExams: 18,
            totalEnrollments: 430, totalCertificates: 55, openTickets: 4,
            publishedCourses: 10, publishedExams: 12, completedEnrollments: 120,
            verifiedCertificates: 50, inProgressTickets: 2,
          },
          growth: [
            { month: '2026-01', newStudents: 5, newEnrollments: 20, newExams: 1 },
            { month: '2026-02', newStudents: 8, newEnrollments: 25, newExams: 2 },
          ],
          courseEnrollment: [
            { courseId: 'c1', courseTitle: 'Java', enrolled: 40, completed: 20, averageProgress: 75, certificatesIssued: 10 },
          ],
          examPerformance: [
            { examId: 'exam1', examTitle: 'Java Exam', courseId: 'c1', courseTitle: 'Java', status: 'PUBLISHED', results: 30, averagePercentage: 72.5, passRate: 85 },
          ],
        },
      },
    });

    renderPage(<AdminAnalyticsPage />);
    expect(await screen.findByText('Student and activity growth')).toBeInTheDocument();
    expect(screen.getByText('Course enrollment')).toBeInTheDocument();
    expect(screen.getByText('Examination performance')).toBeInTheDocument();
    expect(screen.getByText('Java Exam')).toBeInTheDocument();
    expect(screen.getAllByText('120').length).toBeGreaterThan(0);
  });
});
