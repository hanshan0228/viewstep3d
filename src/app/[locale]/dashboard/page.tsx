'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Coins,
  Crown,
  Download,
  LogOut,
  Receipt,
  Sparkles,
  User,
} from 'lucide-react';

interface MePayload {
  user: {
    id: string;
    email: string;
    name: string;
    plan: string;
    monthlyCredits: number;
    topupCredits: number;
    credits: number;
  } | null;
  subscription: {
    id: string;
    plan: string;
    status: string;
    cancelAtPeriodEnd: boolean;
    currentPeriodEnd: number;
  } | null;
  orders: Array<{
    id: string;
    plan: string;
    amountCents: number;
    status: string;
    createdAt: number;
  }>;
  ledger: Array<{
    id: string;
    delta: number;
    bucket: string;
    balanceAfter: number;
    reason: string;
    createdAt: number;
  }>;
  jobs: Array<{
    id: string;
    jobType: string;
    status: string;
    prompt?: string;
    costCredits: number;
  }>;
}

export default function DashboardPage() {
  const [data, setData] = useState<MePayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [nameInput, setNameInput] = useState('');
  const [msg, setMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  async function loadMe() {
    setLoading(true);
    try {
      const res = await fetch('/api/auth/me');
      const json = (await res.json()) as MePayload;
      setData(json);
      if (json.user) {
        try {
          sessionStorage.removeItem('vs_auth_state');
        } catch {}
      }
      if (json.user?.name) setNameInput(json.user.name);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadMe();
  }, []);

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch('/api/auth/me', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: nameInput }),
    });
    if (res.ok) {
      setMsg({ type: 'success', text: 'Profile updated.' });
      loadMe();
    } else {
      setMsg({ type: 'error', text: 'Failed to update profile.' });
    }
  }

  async function handleSubscriptionToggle(action: 'cancel' | 'resume') {
    setMsg(null);
    const res = await fetch('/api/billing/subscription', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action }),
    });
    if (res.ok) {
      setMsg({
        type: 'success',
        text:
          action === 'cancel'
            ? 'Auto-renewal canceled. Benefits remain active until period end.'
            : 'Auto-renewal resumed.',
      });
      loadMe();
    } else {
      const errJson = (await res.json().catch(() => ({}))) as { error?: string };
      setMsg({
        type: 'error',
        text: errJson.error || 'Failed to update subscription status.',
      });
    }
  }

  async function handleExportJob(jobId: string, jobType: string) {
    setMsg(null);
    const res = await fetch(`/api/download?jobId=${encodeURIComponent(jobId)}`);
    if (res.status === 402) {
      setMsg({
        type: 'error',
        text: 'High-resolution download requires a Starter Pack ($4.9) or Pro plan. Visit Pricing to unlock.',
      });
      return;
    }
    if (!res.ok) {
      const errJson = (await res.json().catch(() => ({}))) as { error?: string };
      setMsg({ type: 'error', text: errJson.error || 'Export unavailable for this job.' });
      return;
    }
    const blob = await res.blob();
    const disp = res.headers.get('content-disposition') || '';
    const match = disp.match(/filename="([^"]+)"/i);
    const fallbackExt = jobType === 'ai_render' ? 'png' : 'glb';
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = match?.[1] || `viewstep3d-${jobId}.${fallbackExt}`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    try {
      sessionStorage.setItem('vs_auth_state', 'anon');
    } catch {}
    window.location.href = '/login';
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-16 text-center text-sm text-slate-600">
        Loading account workspace...
      </div>
    );
  }

  if (!data?.user) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <div className="rounded-2xl border border-slate-200 bg-white p-8">
          <User className="mx-auto h-8 w-8 text-indigo-600" />
          <h1 className="mt-3 text-xl font-bold text-slate-900">Sign In Required</h1>
          <p className="mt-2 text-sm text-slate-600">
            Create a free account to receive 20 AI credits and manage your Pro subscription.
          </p>
          <Link
            href="/login"
            className="mt-5 inline-block rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500"
          >
            Sign In / Sign Up →
          </Link>
        </div>
      </div>
    );
  }

  const { user, subscription, orders, ledger, jobs } = data;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Account &amp; Billing Dashboard</h1>
          <p className="text-sm text-slate-600">{user.email}</p>
        </div>
        <button
          onClick={handleLogout}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100"
        >
          <LogOut className="h-3.5 w-3.5" />
          Sign Out
        </button>
      </div>

      {msg && (
        <div
          className={`mt-4 rounded-xl border px-4 py-2 text-xs ${
            msg.type === 'error'
              ? 'border-rose-300 bg-rose-50 text-rose-700'
              : 'border-emerald-500/40 bg-emerald-50 text-emerald-700'
          }`}
        >
          {msg.text}
        </div>
      )}

      {/* Top Cards: Quota, Pro Membership, Profile */}
      <div className="mt-6 grid gap-6 md:grid-cols-3">
        {/* Quota Management */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-600">
              AI Credit Quota
            </span>
            <Coins className="h-4 w-4 text-amber-600" />
          </div>
          <p className="mt-3 text-3xl font-bold text-slate-900">{user.credits}</p>
          <div className="mt-3 space-y-1 text-xs text-slate-600">
            <p>
              Monthly Plan Credits:{' '}
              <span className="font-semibold text-indigo-700">{user.monthlyCredits}</span>
            </p>
            <p>
              Permanent Top-up Credits:{' '}
              <span className="font-semibold text-emerald-700">{user.topupCredits}</span>
            </p>
          </div>
          <Link
            href="/pricing"
            className="mt-4 inline-block rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-500"
          >
            Buy Credits / Upgrade
          </Link>
        </div>

        {/* Pro Membership Management */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-600">
              Pro Membership
            </span>
            <Crown className="h-4 w-4 text-indigo-600" />
          </div>
          <p className="mt-3 text-2xl font-bold uppercase text-slate-900">{user.plan}</p>
          {subscription ? (
            <div className="mt-2 space-y-2 text-xs text-slate-600">
              <p>
                Renews / Ends:{' '}
                <span className="text-slate-800">
                  {new Date(subscription.currentPeriodEnd).toLocaleDateString()}
                </span>
              </p>
              <p>
                Status:{' '}
                <span className="text-emerald-600">
                  {subscription.cancelAtPeriodEnd ? 'Canceling at period end' : 'Active Auto-Renew'}
                </span>
              </p>
              <button
                onClick={() =>
                  handleSubscriptionToggle(subscription.cancelAtPeriodEnd ? 'resume' : 'cancel')
                }
                className="mt-2 rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-slate-800 hover:bg-slate-100"
              >
                {subscription.cancelAtPeriodEnd ? 'Resume Auto-Renewal' : 'Cancel Auto-Renewal'}
              </button>
            </div>
          ) : (
            <p className="mt-2 text-xs text-slate-600">
              Upgrade to Pro ($14.9/mo) for 500 monthly credits and 4K watermark-free exports.
            </p>
          )}
        </div>

        {/* Account Profile */}
        <form
          onSubmit={handleSaveProfile}
          className="rounded-2xl border border-slate-200 bg-white p-5"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-600">
              Account Settings
            </span>
            <User className="h-4 w-4 text-slate-600" />
          </div>
          <label className="mt-3 block text-xs text-slate-600">Display Name</label>
          <input
            type="text"
            value={nameInput}
            onChange={(e) => setNameInput(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm text-slate-900"
          />
          <button
            type="submit"
            className="mt-3 rounded-lg border border-slate-300 bg-slate-100 px-3.5 py-1.5 text-xs font-semibold text-slate-900 hover:bg-slate-200"
          >
            Save Profile
          </button>
        </form>
      </div>

      {/* Payment Orders & Credit Ledger */}
      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900">
            <Receipt className="h-4 w-4 text-indigo-600" />
            Payment History
          </h2>
          {orders.length === 0 ? (
            <p className="mt-4 text-xs text-slate-500">No payment orders yet.</p>
          ) : (
            <div className="mt-4 divide-y divide-slate-200 text-xs">
              {orders.map((o) => (
                <div key={o.id} className="flex items-center justify-between py-2.5">
                  <div>
                    <p className="font-semibold uppercase text-slate-900">{o.plan}</p>
                    <p className="text-slate-500">
                      {new Date(o.createdAt).toLocaleString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-mono text-slate-900">
                      ${(o.amountCents / 100).toFixed(2)}
                    </p>
                    <span className="text-emerald-600">{o.status}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900">
            <Coins className="h-4 w-4 text-amber-600" />
            Credit Ledger
          </h2>
          <div className="mt-4 max-h-60 divide-y divide-slate-200 overflow-y-auto text-xs">
            {ledger.map((l) => (
              <div key={l.id} className="flex items-center justify-between py-2">
                <div>
                  <p className="font-medium text-slate-800">{l.reason}</p>
                  <p className="text-slate-500">{l.bucket} bucket</p>
                </div>
                <div className="text-right font-mono">
                  <p className={l.delta >= 0 ? 'text-emerald-600' : 'text-red-600'}>
                    {l.delta >= 0 ? `+${l.delta}` : l.delta}
                  </p>
                  <p className="text-slate-500">bal: {l.balanceAfter}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* AI Jobs */}
      <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="text-base font-semibold text-slate-900">Recent AI Jobs</h2>
        {jobs.length === 0 ? (
          <div className="mt-4 rounded-xl border border-dashed border-slate-200 p-6 text-center">
            <Sparkles className="mx-auto h-6 w-6 text-indigo-600" />
            <p className="mt-2 text-xs text-slate-600">No AI jobs generated yet.</p>
            <Link
              href="/ai/image-to-3d"
              className="mt-3 inline-block rounded-lg bg-indigo-600 px-4 py-1.5 text-xs font-semibold text-white"
            >
              Launch Image to 3D AI
            </Link>
          </div>
        ) : (
          <div className="mt-4 divide-y divide-slate-200 text-sm">
            {jobs.map((j) => (
              <div key={j.id} className="flex items-center justify-between py-3">
                <div>
                  <p className="font-medium text-slate-900">
                    {j.jobType} ·{' '}
                    <span className="text-xs text-emerald-600">{j.status}</span>
                  </p>
                  <p className="text-xs text-slate-600">{j.prompt || j.id}</p>
                </div>
                {j.status === 'completed' ? (
                  <button
                    type="button"
                    onClick={() => handleExportJob(j.id, j.jobType)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-slate-800 hover:bg-slate-100"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Export
                  </button>
                ) : (
                  <span className="text-xs text-slate-400">—</span>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
