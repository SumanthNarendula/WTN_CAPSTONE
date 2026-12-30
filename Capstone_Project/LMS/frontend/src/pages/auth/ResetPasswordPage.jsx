import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AlertCircle, ArrowLeft, CheckCircle2, KeyRound } from 'lucide-react';
import api, { extractError } from '../../services/api';

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      await api.post('/auth/reset-password', { token, newPassword: password });
      setSuccess(true);
    } catch (err) {
      setError(extractError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 p-4 dark:bg-slate-950">
      <div className="w-full max-w-md">
        <div className="mb-6 text-center">
          <Link to="/" className="inline-flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand-600 to-indigo-500 text-white">
              <KeyRound className="h-5 w-5" />
            </div>
            <span className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              LearnSphere
            </span>
          </Link>
        </div>

        {success ? (
          <div className="ls-card p-6 text-center sm:p-8">
            <CheckCircle2 className="mx-auto mb-3 h-10 w-10 text-emerald-500" />
            <h1 className="text-lg font-bold text-slate-900 dark:text-white">Password updated</h1>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              Your password has been changed. For your security, you may need to sign in again on other devices.
            </p>
            <Link to="/" className="ls-btn-primary mt-5 w-full">
              Choose a sign-in portal
            </Link>
          </div>
        ) : !token ? (
          <div className="ls-card p-6 text-center sm:p-8">
            <AlertCircle className="mx-auto mb-3 h-10 w-10 text-rose-500" />
            <h1 className="text-lg font-bold text-slate-900 dark:text-white">Reset link invalid</h1>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              This link is missing, invalid, expired, or has already been used. Request a new reset link to continue.
            </p>
            <Link to="/forgot-password" className="ls-btn-primary mt-5 w-full">
              Request a new reset link
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="ls-card space-y-4 p-6 sm:p-8">
            <div className="text-center">
              <h1 className="text-xl font-bold text-slate-900 dark:text-white">Set a new password</h1>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Choose a strong password of at least 8 characters.
              </p>
            </div>

            {error && (
              <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-300">
                {error}
              </div>
            )}

            <div>
              <label htmlFor="new-password" className="ls-label">New Password</label>
              <input
                id="new-password"
                type="password"
                required
                autoComplete="new-password"
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter a new password"
                className="ls-input"
              />
            </div>

            <div>
              <label htmlFor="confirm-password" className="ls-label">Confirm Password</label>
              <input
                id="confirm-password"
                type="password"
                required
                autoComplete="new-password"
                minLength={8}
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                placeholder="Re-enter your new password"
                className="ls-input"
              />
            </div>

            <button type="submit" disabled={loading} className="ls-btn-primary w-full py-3">
              {loading ? 'Updating password...' : 'Update password'}
            </button>

            <p className="pt-1 text-center text-sm text-slate-500 dark:text-slate-400">
              <Link to="/forgot-password" className="font-medium text-brand-600 hover:underline dark:text-brand-400">
                <ArrowLeft className="mr-1 inline h-3.5 w-3.5" />
                Request a new link
              </Link>
            </p>
          </form>
        )}
      </div>
    </div>
  );
}
