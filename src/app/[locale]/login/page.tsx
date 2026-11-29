'use client';

import React, { useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';

export default function LoginPage() {
  const [mode, setMode] = useState<'login' | 'register'>('register');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [hasGoogleAuth, setHasGoogleAuth] = useState(false);

  useEffect(() => {
    const err = new URLSearchParams(window.location.search).get('error');
    if (err === 'google_not_configured') {
      setError('Google sign-in is temporarily unavailable. Please sign in with your email and password below.');
    } else if (err) {
      setError(`Google sign-in failed (${err}).`);
    }
    fetch('/api/config/public')
      .then((r) => r.json())
      .then((d: { hasGoogleAuth?: boolean }) => {
        if (d?.hasGoogleAuth) setHasGoogleAuth(true);
      })
      .catch(() => {});
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const endpoint = mode === 'register' ? '/api/auth/register' : '/api/auth/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, name }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Authentication failed');
        return;
      }
      const nextParam = new URLSearchParams(window.location.search).get('redirect');
      const safeNext =
        nextParam && nextParam.startsWith('/') && !nextParam.startsWith('//')
          ? nextParam
          : '/dashboard';
      window.location.href = safeNext;
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto flex max-w-md flex-col justify-center px-4 py-16">
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-2xl">
        <div className="flex items-center gap-2.5 text-indigo-600">
          <img
            src="/icon-192.png"
            alt="ViewStep3D Logo"
            width={28}
            height={28}
            className="h-7 w-7 rounded-md"
          />
          <span className="text-sm font-bold text-slate-900">ViewStep3D</span>
        </div>

        <h1 className="mt-4 text-2xl font-bold text-slate-900">
          {mode === 'register' ? 'Create Account' : 'Welcome Back'}
        </h1>
        <p className="mt-1 flex items-center gap-1.5 text-xs text-emerald-600">
          <Sparkles className="h-3.5 w-3.5" />
          {mode === 'register'
            ? 'Get 20 free AI 3D credits instantly upon signup.'
            : 'Sign in to manage your credits, Pro plan, and 3D jobs.'}
        </p>

        {hasGoogleAuth && (
          <>
            <a
              href="/api/auth/google"
              className="mt-5 flex w-full items-center justify-center gap-2.5 rounded-xl border border-slate-300 bg-white py-2.5 text-sm font-semibold text-zinc-900 transition hover:bg-zinc-100"
            >
          <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#4285F4"
              d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
            />
            <path
              fill="#FBBC05"
              d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
            />
            <path
              fill="#EA4335"
              d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
            />
          </svg>
              Continue with Google
            </a>

            <div className="my-4 flex items-center gap-3 text-xs text-slate-500">
              <div className="h-px flex-1 bg-slate-100" />
              <span>OR</span>
              <div className="h-px flex-1 bg-slate-100" />
            </div>
          </>
        )}

        <div className={`grid grid-cols-2 rounded-xl bg-slate-50 p-1 text-xs font-medium ${!hasGoogleAuth ? 'mt-5' : ''}`}>
          <button
            type="button"
            onClick={() => setMode('register')}
            className={`rounded-lg py-2 ${
              mode === 'register' ? 'bg-indigo-600 text-white' : 'text-slate-600'
            }`}
          >
            Sign Up
          </button>
          <button
            type="button"
            onClick={() => setMode('login')}
            className={`rounded-lg py-2 ${
              mode === 'login' ? 'bg-indigo-600 text-white' : 'text-slate-600'
            }`}
          >
            Sign In
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {mode === 'register' && (
            <div>
              <label className="block text-xs text-slate-600">Name</label>
              <input
                type="text"
                placeholder="Alex Engineer"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
              />
            </div>
          )}

          <div>
            <label className="block text-xs text-slate-600">Email</label>
            <input
              type="email"
              required
              placeholder="you@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs text-slate-600">Password</label>
            <input
              type="password"
              required
              minLength={6}
              placeholder="Min 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>

          {error && (
            <p className="rounded-lg border border-red-500/40 bg-red-50 px-3 py-2 text-xs text-red-700">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-indigo-600 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
          >
            {loading
              ? 'Processing...'
              : mode === 'register'
              ? 'Create Free Account (+20 Credits)'
              : 'Sign In'}
          </button>

          <p className="text-center text-[11px] leading-relaxed text-slate-500">
            By continuing, you agree to our{' '}
            <a href="/legal/terms-of-service" className="underline hover:text-slate-700">
              Terms of Service
            </a>
            ,{' '}
            <a href="/legal/privacy-policy" className="underline hover:text-slate-700">
              Privacy Policy
            </a>
            , and{' '}
            <a href="/legal/acceptable-use-policy" className="underline hover:text-slate-700">
              Acceptable Use Policy
            </a>
            .
          </p>
        </form>
      </div>
    </div>
  );
}
