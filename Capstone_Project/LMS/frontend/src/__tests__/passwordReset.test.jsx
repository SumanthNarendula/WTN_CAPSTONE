import React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';

import ForgotPasswordPage from '../pages/auth/ForgotPasswordPage';
import ResetPasswordPage from '../pages/auth/ResetPasswordPage';

const { apiMock } = vi.hoisted(() => ({
  apiMock: { get: vi.fn(), post: vi.fn(), put: vi.fn(), patch: vi.fn(), delete: vi.fn() },
}));

vi.mock('../services/api', () => ({
  default: apiMock,
  extractError: (err) =>
    err?.response?.data?.message || err?.message || 'Something went wrong. Please try again.',
}));

function renderForgot() {
  return render(
    <MemoryRouter initialEntries={['/forgot-password']}>
      <Routes>
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/login" element={<div>Sign in page</div>} />
      </Routes>
    </MemoryRouter>
  );
}

function renderReset(token) {
  const path = token ? `/reset-password?token=${encodeURIComponent(token)}` : '/reset-password';
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route path="/forgot-password" element={<div>Forgot password page</div>} />
        <Route path="/" element={<div>Home</div>} />
      </Routes>
    </MemoryRouter>
  );
}

function submitForgot(email) {
  fireEvent.change(screen.getByLabelText(/email address/i), { target: { value: email } });
  fireEvent.click(screen.getByRole('button', { name: /send reset instructions/i }));
}

beforeEach(() => {
  localStorage.clear();
  apiMock.post.mockReset();
  apiMock.get.mockReset();
});

describe('forgot password', () => {
  it('shows a confirmation when delivery is configured', async () => {
    apiMock.post.mockResolvedValue({ data: { data: { message: 'ok', deliveryConfigured: true } } });
    renderForgot();

    submitForgot('student@example.com');

    expect(await screen.findByText(/request received/i)).toBeInTheDocument();
    expect(screen.getByText(/password reset instructions have been sent/i)).toBeInTheDocument();
    expect(apiMock.post).toHaveBeenCalledWith('/auth/forgot-password', { email: 'student@example.com' });
  });

  it('reports when SMTP is not configured instead of claiming an email was sent', async () => {
    apiMock.post.mockResolvedValue({
      data: { data: { message: 'Email delivery is not configured on this server.', deliveryConfigured: false } },
    });
    renderForgot();

    submitForgot('student@example.com');

    expect(await screen.findByText(/not configured/i)).toBeInTheDocument();
    expect(screen.queryByText(/request received/i)).not.toBeInTheDocument();
  });
});

describe('reset password', () => {
  it('shows an invalid-link state when the token is missing', () => {
    renderReset(null);

    expect(screen.getByText(/reset link invalid/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /request a new reset link/i })).toHaveAttribute('href', '/forgot-password');
  });

  it('rejects mismatched passwords without calling the API', () => {
    renderReset('abc123');

    fireEvent.change(screen.getByLabelText(/^new password/i), { target: { value: 'Password123' } });
    fireEvent.change(screen.getByLabelText(/confirm password/i), { target: { value: 'Password1234' } });
    fireEvent.click(screen.getByRole('button', { name: /update password/i }));

    expect(screen.getByText(/passwords do not match/i)).toBeInTheDocument();
    expect(apiMock.post).not.toHaveBeenCalled();
  });

  it('submits the token and new password and shows success', async () => {
    apiMock.post.mockResolvedValue({ data: { data: null } });
    renderReset('token-123');

    fireEvent.change(screen.getByLabelText(/^new password/i), { target: { value: 'NewPassword123' } });
    fireEvent.change(screen.getByLabelText(/confirm password/i), { target: { value: 'NewPassword123' } });
    fireEvent.click(screen.getByRole('button', { name: /update password/i }));

    expect(await screen.findByText(/password updated/i)).toBeInTheDocument();
    expect(apiMock.post).toHaveBeenCalledWith('/auth/reset-password', {
      token: 'token-123',
      newPassword: 'NewPassword123',
    });
  });

  it('shows the server error when the token is expired or already used', async () => {
    apiMock.post.mockRejectedValue({
      response: { data: { message: 'Reset token has expired or already been used.' } },
    });
    renderReset('expired-token');

    fireEvent.change(screen.getByLabelText(/^new password/i), { target: { value: 'NewPassword123' } });
    fireEvent.change(screen.getByLabelText(/confirm password/i), { target: { value: 'NewPassword123' } });
    fireEvent.click(screen.getByRole('button', { name: /update password/i }));

    expect(await screen.findByText(/expired or already been used/i)).toBeInTheDocument();
  });
});
