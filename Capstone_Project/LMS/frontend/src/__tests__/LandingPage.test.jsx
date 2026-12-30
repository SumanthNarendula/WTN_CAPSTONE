import React from 'react';
import { beforeEach, describe, expect, it } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

import { AuthProvider } from '../context/AuthContext';
import { ThemeProvider } from '../context/ThemeContext';
import LandingPage from '../pages/auth/LandingPage';

function renderLanding() {
  return render(
    <ThemeProvider>
      <AuthProvider>
        <MemoryRouter initialEntries={['/']}>
          <LandingPage />
        </MemoryRouter>
      </AuthProvider>
    </ThemeProvider>,
  );
}

describe('LearnSphere landing page', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('keeps internal captions and development details out of the page', () => {
    renderLanding();

    expect(screen.queryByText('Accessible Exam Mode')).not.toBeInTheDocument();
    expect(screen.queryByText('MongoDB Atlas Ready')).not.toBeInTheDocument();
    expect(screen.queryByText('Privacy-First RAG')).not.toBeInTheDocument();
    expect(screen.queryByText('JUnit & RTL Tested')).not.toBeInTheDocument();
    expect(screen.queryByText('LearnSphere PRD v1.1')).not.toBeInTheDocument();
    expect(screen.queryByText(/Built with React, Vite, Tailwind CSS, Spring Boot 3 & MongoDB Atlas/)).not.toBeInTheDocument();
  });

  it('presents a clear hero with the required actions', () => {
    renderLanding();

    expect(screen.getByRole('heading', { name: /Learn, prepare and perform/i })).toBeInTheDocument();
    expect(screen.getByText(/courses, AI-assisted study, secure exams/i)).toBeInTheDocument();

    const explore = screen.getAllByRole('link', { name: /Explore Courses/ });
    expect(explore.some((link) => link.getAttribute('href') === '/courses')).toBe(true);

    const studentLogin = screen.getAllByRole('link', { name: 'Student Login' });
    expect(studentLogin.some((link) => link.getAttribute('href') === '/student-login')).toBe(true);

    const getStarted = screen.getAllByRole('link', { name: /Get Started/ });
    expect(getStarted.some((link) => link.getAttribute('href') === '/register')).toBe(true);
  });

  it('shows all ten feature cards with working destinations', () => {
    renderLanding();

    const featureTitles = [
      'Online Courses and Learning Materials',
      'AI Learning Assistant',
      'AI Notes Summarizer',
      'Online Examinations',
      'Smart Revision Scheduler',
      'Coding Practice',
      'Placement Preparation',
      'Resume Analyzer',
      'Attendance Tracking',
      'Student Discussion Forum',
    ];

    const featuresSection = document.getElementById('features');
    expect(featuresSection).not.toBeNull();
    for (const title of featureTitles) {
      expect(within(featuresSection).getByText(title)).toBeInTheDocument();
    }
    expect(within(featuresSection).getByRole('link', { name: /AI Notes Summarizer/ })).toHaveAttribute('href', '/notes-summarizer');
    expect(within(featuresSection).getByRole('link', { name: /Coding Practice/ })).toHaveAttribute('href', '/coding');
    expect(within(featuresSection).getByRole('link', { name: /Attendance Tracking/ })).toHaveAttribute('href', '/attendance');
    expect(within(featuresSection).getByRole('link', { name: /Student Discussion Forum/ })).toHaveAttribute('href', '/forum');
  });

  it('uses a student destination for examinations when a student is signed in', () => {
    localStorage.setItem(
      'ls_user',
      JSON.stringify({ id: 'student-1', fullName: 'Test Student', email: 'student@example.com', role: 'STUDENT' }),
    );

    renderLanding();

    expect(screen.getByRole('link', { name: /Online Examinations/ })).toHaveAttribute('href', '/exams');
    expect(screen.getByRole('link', { name: /Smart Revision Scheduler/ })).toHaveAttribute('href', '/smart-learning');
  });

  it('sends administrators to the admin dashboard and keeps exam creation role-aware', () => {
    localStorage.setItem(
      'ls_user',
      JSON.stringify({ id: 'admin-1', fullName: 'Test Admin', email: 'admin@example.com', role: 'ADMIN' }),
    );

    renderLanding();

    const dashboards = screen.getAllByRole('link', { name: 'Dashboard' });
    expect(dashboards.some((link) => link.getAttribute('href') === '/admin')).toBe(true);
    expect(screen.getByRole('link', { name: /Online Examinations/ })).toHaveAttribute('href', '/instructor/exams');
  });

  it('renders all quick links, including the in-page help entry', () => {
    renderLanding();

    const quick = document.getElementById('quick-links');
    expect(quick).not.toBeNull();

    expect(within(quick).getByRole('link', { name: /Browse Courses/ })).toHaveAttribute('href', '/courses');
    expect(within(quick).getByRole('link', { name: /^Student Login/ })).toHaveAttribute('href', '/student-login');
    expect(within(quick).getByRole('link', { name: /^Instructor Login/ })).toHaveAttribute('href', '/instructor-login');
    expect(within(quick).getByRole('link', { name: /^Admin Login/ })).toHaveAttribute('href', '/admin-login');
    expect(within(quick).getByRole('link', { name: /^Placement Preparation/ })).toHaveAttribute('href', '/placement');
    expect(within(quick).getByRole('link', { name: /^Coding Practice/ })).toHaveAttribute('href', '/coding');
    expect(within(quick).getByRole('link', { name: /^AI Assistant/ })).toHaveAttribute('href', '/ai-assistant');
    expect(within(quick).getByRole('link', { name: /^Help and Support/ })).toHaveAttribute('href', '#ask');
  });

  it('expands and collapses FAQ answers', () => {
    renderLanding();

    expect(screen.getByText(/LearnSphere is an integrated learning platform/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /How do online examinations work\?/ }));

    expect(screen.getByText(/Open Examinations, choose an exam/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /How do online examinations work\?/ })).toHaveAttribute('aria-expanded', 'true');

    fireEvent.click(screen.getByRole('button', { name: /What is LearnSphere\?/ }));

    expect(screen.queryByText(/Open Examinations, choose an exam/)).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /What is LearnSphere\?/ })).toHaveAttribute('aria-expanded', 'true');
  });

  it('answers common platform questions from curated FAQ content', () => {
    renderLanding();

    fireEvent.change(screen.getByLabelText(/Ask LearnSphere a question/), {
      target: { value: 'How do I reset my password?' },
    });
    fireEvent.click(screen.getByRole('button', { name: /^Ask$/i }));

    expect(screen.getByText('Guided answer')).toBeInTheDocument();
    expect(screen.getByText(/Reset tokens expire in 30 minutes/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Reset my password/ })).toHaveAttribute('href', '/forgot-password');
  });

  it('uses topic suggestions and is honest when there is no match', () => {
    renderLanding();

    fireEvent.click(within(document.getElementById('ask')).getByRole('button', { name: /How do online exams work/ }));

    expect(screen.getByText(/Open Examinations, choose an exam/)).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Ask LearnSphere a question/), {
      target: { value: 'Tell me a secret' },
    });
    fireEvent.click(screen.getByRole('button', { name: /^Ask$/i }));

    expect(screen.getByText(/specific answer for that yet/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Open AI Assistant/ })).toHaveAttribute('href', '/ai-assistant');
  });

  it('includes a footer with account links and copyright without a technology stack', () => {
    renderLanding();

    expect(screen.getByText(/All rights reserved/)).toBeInTheDocument();
    const studentLoginLinks = screen.getAllByRole('link', { name: 'Student Login' });
    expect(studentLoginLinks.some((link) => link.getAttribute('href') === '/student-login')).toBe(true);
    expect(screen.queryByText(/Built with React, Vite/)).not.toBeInTheDocument();
  });
});
