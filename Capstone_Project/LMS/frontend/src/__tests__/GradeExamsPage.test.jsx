import React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';

import { ToastProvider } from '../context/ToastContext';
import GradeExamsPage from '../pages/instructor/GradeExamsPage';

const { apiMock } = vi.hoisted(() => ({
  apiMock: { get: vi.fn(), post: vi.fn(), put: vi.fn(), patch: vi.fn(), delete: vi.fn() },
}));

vi.mock('../services/api', () => ({
  default: apiMock,
  extractError: (err) =>
    err?.response?.data?.message || err?.message || 'Something went wrong. Please try again.',
}));

const exam = {
  id: 'ex9',
  title: 'Grading Exam',
  courseTitle: 'Grading Course',
  resultsReleased: false,
};

const makeSubmission = () => ({
  attemptId: 'at9',
  examId: 'ex9',
  examTitle: 'Grading Exam',
  courseId: 'c9',
  student: { id: 'u-s9', name: 'Student One', email: 'student1@example.com' },
  status: 'SUBMITTED',
  submittedAt: '2026-12-20T10:20:00Z',
  totalMarks: 7,
  obtainedMarks: 4,
  percentage: 57.1,
  grade: 'F',
  pendingManualReview: true,
  released: false,
  answers: [
    {
      questionId: 'q1',
      type: 'MCQ',
      topic: 'Java',
      difficulty: 'MEDIUM',
      text: 'What is Java?',
      options: ['A', 'B'],
      correctAnswers: ['A'],
      marks: 2,
      selectedOptions: ['A'],
      marksAwarded: 2,
      isCorrect: true,
      manuallyGraded: false,
    },
    {
      questionId: 'q2',
      type: 'MULTI_SELECT',
      topic: 'Java',
      difficulty: 'MEDIUM',
      text: 'Select the Java keywords.',
      options: ['A', 'B', 'C', 'D'],
      correctAnswers: ['A', 'C'],
      marks: 2,
      selectedOptions: ['A', 'C'],
      marksAwarded: 2,
      isCorrect: true,
      manuallyGraded: false,
    },
    {
      questionId: 'q3',
      type: 'DESCRIPTIVE',
      topic: 'Java',
      difficulty: 'MEDIUM',
      text: 'Explain Java in your own words.',
      options: [],
      correctAnswers: [],
      marks: 3,
      textAnswer: 'A solid descriptive answer.',
      marksAwarded: null,
      isCorrect: null,
      manuallyGraded: false,
      instructorFeedback: '',
    },
  ],
});

let currentSubmission;

beforeEach(() => {
  localStorage.clear();
  apiMock.get.mockReset();
  apiMock.post.mockReset();
  currentSubmission = makeSubmission();

  apiMock.get.mockImplementation((url) => {
    if (url === '/exams') return Promise.resolve({ data: { data: [exam] } });
    if (url === '/exams/ex9/submissions') {
      return Promise.resolve({ data: { data: [currentSubmission] } });
    }
    if (url === '/attempts/at9/submission') {
      return Promise.resolve({ data: { data: currentSubmission } });
    }
    return Promise.resolve({ data: { data: [] } });
  });

  apiMock.post.mockImplementation((url, body) => {
    if (url === '/attempts/at9/grade') {
      currentSubmission = {
        ...currentSubmission,
        obtainedMarks: 7,
        percentage: 100,
        grade: 'A+',
        pendingManualReview: false,
        answers: currentSubmission.answers.map((answer) => answer.questionId === 'q3'
          ? { ...answer, marksAwarded: 3, manuallyGraded: true, instructorFeedback: body.feedback }
          : answer),
      };
      return Promise.resolve({ data: { data: currentSubmission } });
    }
    if (url === '/exams/ex9/release-results') {
      currentSubmission = { ...currentSubmission, released: true };
      return Promise.resolve({ data: { data: { ...exam, resultsReleased: true } } });
    }
    return Promise.resolve({ data: { data: {} } });
  });
});

describe('instructor grading workflow', () => {
  it('lists submissions, grades a descriptive answer, and releases results', async () => {
    render(
      <ToastProvider>
        <GradeExamsPage />
      </ToastProvider>,
    );

    expect(await screen.findByText('Student One')).toBeInTheDocument();
    expect(screen.getByText('student1@example.com')).toBeInTheDocument();
    expect(screen.getByText('4/7')).toBeInTheDocument();
    expect(screen.getByText(/57\.1%/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /review answer sheet/i }));

    const dialog = await screen.findByRole('dialog');
    expect(within(dialog).getByText(/Answer sheet — Student One/)).toBeInTheDocument();
    expect(within(dialog).getByText(/A solid descriptive answer\./)).toBeInTheDocument();

    fireEvent.change(within(dialog).getByLabelText(/instructor feedback/i), {
      target: { value: 'Well explained' },
    });
    fireEvent.change(within(dialog).getByLabelText(/marks awarded/i), {
      target: { value: '3' },
    });
    fireEvent.click(within(dialog).getByRole('button', { name: /save grade/i }));

    await waitFor(() => {
      expect(apiMock.post).toHaveBeenCalledWith('/attempts/at9/grade', {
        questionId: 'q3',
        marksAwarded: 3,
        feedback: 'Well explained',
      });
    });
    expect(await screen.findByText(/Grade saved for this student\./)).toBeInTheDocument();
    expect(within(dialog).getByLabelText(/instructor feedback/i)).toHaveValue('Well explained');
    expect(within(dialog).getByLabelText(/marks awarded/i)).toHaveValue(3);
    expect(within(dialog).getAllByText(/Marks: 2/).length).toBe(2);

    fireEvent.click(within(dialog).getByRole('button', { name: /release results/i }));

    await waitFor(() => {
      expect(apiMock.post).toHaveBeenCalledWith('/exams/ex9/release-results', { released: true });
    });
    expect(await screen.findByText('Results released to students.')).toBeInTheDocument();
    expect(await screen.findByText('Released')).toBeInTheDocument();
  });
});