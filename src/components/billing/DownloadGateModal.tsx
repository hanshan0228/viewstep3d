'use client';

import React, { useState } from 'react';
import { Lock, Check, Sparkles, X } from 'lucide-react';

interface DownloadGateModalProps {
  open: boolean;
  onClose: () => void;
  onUnlocked: () => void;
}

export function DownloadGateModal({
  open,
  onClose,
  onUnlocked,
}: DownloadGateModalProps) {
  const [loadingPlan, setLoadingPlan] = useState<string | null>(null);

  if (!open) return null;

  async function handleCheckout(plan: 'starter' | 'pro') {
    setLoadingPlan(plan);
    try {
      const res = await fetch('/api/billing/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plan }),
      });
      if (res.status === 401) {
        const nextUrl = window.location.pathname + window.location.search;
        window.location.href = `/login?redirect=${encodeURIComponent(nextUrl)}`;
        return;
      }
      const data = await res.json();
      if (data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
        return;
      }
      if (res.ok) {
        onUnlocked();
        onClose();
      }
    } finally {
      setLoadingPlan(null);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="relative w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
        <button
          onClick={onClose}
          aria-label="Close"
          className="absolute right-4 top-4 rounded-lg p-1 text-slate-600 hover:bg-slate-100 hover:text-slate-950"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-2 text-indigo-600">
          <Lock className="h-5 w-5" />
          <span className="text-xs font-semibold uppercase tracking-wider">
            Pro Export Required
          </span>
        </div>

        <h3 className="mt-2 text-xl font-bold text-slate-900">
          Unlock High-Resolution 3D &amp; Render Downloads
        </h3>
        <p className="mt-1 text-sm text-slate-600">
          Browser previews are free. Upgrade to export watermark-free STL/GLB meshes and 4K studio renders.
        </p>

        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-300 bg-slate-50 p-4">
            <p className="text-sm font-semibold text-slate-900">Starter Pack</p>
            <p className="mt-1 text-2xl font-bold text-slate-900">
              $4.9 <span className="text-xs font-normal text-slate-600">one-time</span>
            </p>
            <p className="mt-0.5 text-[11px] font-medium text-slate-500">~$0.98 / AI model</p>
            <ul className="mt-3 space-y-1.5 text-xs text-slate-700">
              <li className="flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-emerald-600" /> 50 AI Credits (never expire)
              </li>
              <li className="flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-emerald-600" /> Commercial License Included
              </li>
            </ul>
            <button
              disabled={Boolean(loadingPlan)}
              onClick={() => handleCheckout('starter')}
              className="mt-4 w-full rounded-lg border border-slate-300 bg-slate-100 py-2 text-xs font-semibold text-slate-900 hover:bg-slate-200 disabled:opacity-50"
            >
              {loadingPlan === 'starter' ? 'Processing...' : 'Get Starter ($4.9)'}
            </button>
          </div>

          <div className="rounded-xl border border-indigo-500/60 bg-indigo-50/70 p-4">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-slate-900">Pro Monthly</p>
              <span className="rounded bg-indigo-600 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                POPULAR
              </span>
            </div>
            <p className="mt-1 text-2xl font-bold text-slate-900">
              $14.9 <span className="text-xs font-normal text-slate-600">/ month</span>
            </p>
            <p className="mt-0.5 text-[11px] font-semibold text-indigo-600">
              ~$0.49 / AI model (Save 50%)
            </p>
            <ul className="mt-3 space-y-1.5 text-xs text-slate-700">
              <li className="flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-indigo-600" /> 300 AI Credits / mo
              </li>
              <li className="flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-indigo-600" /> Priority Queue + 4K Renders
              </li>
            </ul>
            <button
              disabled={Boolean(loadingPlan)}
              onClick={() => handleCheckout('pro')}
              className="mt-4 flex w-full items-center justify-center gap-1.5 rounded-lg bg-indigo-600 py-2 text-xs font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
            >
              <Sparkles className="h-3.5 w-3.5" />
              {loadingPlan === 'pro' ? 'Processing...' : 'Upgrade to Pro ($14.9)'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
