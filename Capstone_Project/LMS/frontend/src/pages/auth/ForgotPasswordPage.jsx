import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, MailCheck } from 'lucide-react';
import api, { extractError } from '../../services/api';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.post('/auth/forgot-password', { email });
      const payload = res?.data?.data ?? {};
      if (payload.deliveryConfigured === false) {
        // SMTP is not configured: say so instead of implying an email was sent.
        setError(payload.message || 'Email delivery is not configured. Please contact your administrator.');
      } else {
        setSent(true);
      }
    } catch (err) {
      setError(extractError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 p-4 dark:bg-slate-950">
      <div className="w-full max-w-md ls-card p-6 sm:p-8">
        <Link to="/login" className="mb-5 inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-800 dark:hover:text-slate-200">
          <ArrowLeft className="h-4 w-4" /> Back to Sign In
        </Link>
        {sent ? (
          <div className="py-4 text-center">
            <MailCheck className="mx-auto mb-3 h-10 w-10 text-emerald-500" />
            <h1 className="text-lg font-bold text-slate-900 dark:text-white">Request Received</h1>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              If an account exists for <strong>{email}</strong>, password reset instructions have been sent.
            </p>
            <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
              The link is single-use and expires after a limited time. Check your inbox and spam folder.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <h1 className="text-xl font-bold text-slate-900 dark:text-white">Reset your password</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Enter your registered email to initiate a password reset token.
            </p>
            {error && <div className="rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</div>}
            <div>
              <label htmlFor="reset-email" className="ls-label">Email Address</label>
              <input
                id="reset-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="ls-input"
              />
            </div>
            <button type="submit" disabled={loading} className="ls-btn-primary w-full">
              {loading ? 'Sending...' : 'Send Reset Instructions'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
