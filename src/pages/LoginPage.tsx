import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, CalendarDays, Lock, Mail } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/ui/ToastContext';
import { isValidEmail } from '../utils/validation';

export function LoginPage() {
  const { signIn, isConfigured, offlinePreview, enableOfflinePreview } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!isValidEmail(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setSubmitting(true);
    try {
      await signIn(email, password);
      showToast({ title: 'Welcome back to Campus Connect!', variant: 'success' });
      navigate('/events');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-14 sm:px-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm sm:p-8">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#17365D] text-white">
            <CalendarDays className="h-5 w-5 text-[#F2A541]" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-bold text-[#10243E]">Sign In</h1>
            <p className="text-xs text-slate-500">Access your Student, Club, or Admin workspace</p>
          </div>
        </div>

        {!isConfigured && (
          <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
            <p className="font-semibold">Supabase Auth is not connected yet.</p>
            <p className="mt-1">
              Add your project credentials in <code className="font-mono">.env</code> to sign in
              with real accounts, or launch Offline Preview Mode to test all three role dashboards.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {!offlinePreview && (
                <button
                  type="button"
                  onClick={() => {
                    enableOfflinePreview('student');
                    navigate('/events');
                  }}
                  className="rounded-lg bg-[#17365D] px-3 py-1.5 font-semibold text-white"
                >
                  Open Offline Preview
                </button>
              )}
              <Link
                to="/setup"
                className="rounded-lg border border-amber-300 bg-white px-3 py-1.5 font-semibold text-amber-950"
              >
                View Setup Guide
              </Link>
            </div>
          </div>
        )}

        {error && (
          <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
          <div>
            <label htmlFor="login-email" className="block text-sm font-medium text-slate-700">
              University Email
            </label>
            <div className="relative mt-1.5">
              <Mail className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
              <input
                id="login-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@university.edu"
                className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-3.5 text-sm focus:border-[#2F6690] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="login-password" className="block text-sm font-medium text-slate-700">
              Password
            </label>
            <div className="relative mt-1.5">
              <Lock className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
              <input
                id="login-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-3.5 text-sm focus:border-[#2F6690] focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-[#17365D] py-2.5 text-sm font-semibold text-white transition hover:bg-[#10243E] disabled:opacity-60"
          >
            {submitting ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          New student on campus?{' '}
          <Link to="/register" className="font-semibold text-[#2F6690] hover:underline">
            Create a Student Account
          </Link>
        </p>
      </div>
    </div>
  );
}
