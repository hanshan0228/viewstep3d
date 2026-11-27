'use client';

import React, { useState } from 'react';
import { Check, Sparkles } from 'lucide-react';

const PLANS = [
  {
    id: 'free',
    name: 'Free CAD Tools',
    price: '$0',
    period: 'forever',
    credits: '20 signup AI credits',
    features: [
      'Unlimited local STEP, STP, STL, OBJ, GLB viewing',
      'Local STL/OBJ/GLB format conversion',
      'Assembly tree & mm/inch dimension inspector',
      '100% browser WebAssembly privacy (NDA safe)',
    ],
    cta: 'Use Free Tools',
    highlight: false,
  },
  {
    id: 'starter',
    name: 'Starter Pack',
    price: '$4.9',
    period: 'one-time',
    credits: '50 AI Credits (never expire)',
    features: [
      'Everything in Free',
      'Image-to-3D printable STL/GLB exports',
      'AI Studio Product Renders (4K PNG)',
      'Commercial usage license',
    ],
    cta: 'Buy Starter Pack',
    highlight: false,
  },
  {
    id: 'pro',
    name: 'Pro Studio',
    price: '$14.9',
    period: '/ month',
    credits: '300 AI Credits / month',
    features: [
      'Everything in Starter',
      'Priority GPU generation queue',
      'Watermark-free high-res STL, GLB & 4K renders',
      'Batch CAD conversion & R2 cloud history',
    ],
    cta: 'Upgrade to Pro',
    highlight: true,
  },
  {
    id: 'studio',
    name: 'Studio Annual',
    price: '$9.9',
    period: '/ mo (billed yearly)',
    credits: '1,000 AI Credits / month',
    features: [
      'Everything in Pro',
      'Highest volume AI 3D & render quota',
      'Early access to API & team share links',
      'Priority engineering support',
    ],
    cta: 'Go Studio Annual',
    highlight: false,
  },
];

export default function PricingPage() {
  const [activated, setActivated] = useState<string | null>(null);

  async function handleCheckout(planId: string) {
    if (planId === 'free') {
      window.location.href = '/step-viewer';
      return;
    }
    const res = await fetch('/api/billing/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ plan: planId }),
    });
    if (res.status === 401) {
      window.location.href = '/login';
      return;
    }
    const data = await res.json();
    if (data.checkoutUrl) {
      window.location.href = data.checkoutUrl;
      return;
    }
    if (res.ok) {
      setActivated(`Activated ${planId.toUpperCase()}! Current credits: ${data.credits}`);
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <div className="mx-auto max-w-2xl text-center">
        <h1 className="text-3xl font-bold text-slate-900 sm:text-4xl">
          Simple, Usage-Based Pricing
        </h1>
        <p className="mt-3 text-sm text-slate-600">
          Local STEP/STP viewing &amp; conversion is 100% free forever. Only pay for cloud AI 3D generation and studio rendering.
        </p>
        {activated && (
          <div className="mt-4 rounded-xl border border-emerald-500/40 bg-emerald-50 px-4 py-2 text-xs text-emerald-700">
            {activated}
          </div>
        )}
      </div>

      <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {PLANS.map((p) => (
          <div
            key={p.id}
            className={`flex flex-col justify-between rounded-2xl border p-6 ${
              p.highlight
                ? 'border-indigo-500 bg-indigo-50/70 shadow-lg shadow-indigo-500/10'
                : 'border-slate-200 bg-white'
            }`}
          >
            <div>
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold text-slate-900">{p.name}</h2>
                {p.highlight && (
                  <span className="rounded bg-indigo-600 px-2 py-0.5 text-[10px] font-bold uppercase text-white">
                    Popular
                  </span>
                )}
              </div>
              <p className="mt-3 text-3xl font-bold text-slate-900">
                {p.price}{' '}
                <span className="text-xs font-normal text-slate-600">{p.period}</span>
              </p>
              <p className="mt-1 text-xs font-medium text-indigo-600">{p.credits}</p>

              <ul className="mt-5 space-y-2.5 text-xs text-slate-700">
                {p.features.map((f, i) => (
                  <li key={i} className="flex gap-2">
                    <Check className="h-4 w-4 shrink-0 text-emerald-600" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>

            <button
              onClick={() => handleCheckout(p.id)}
              className={`mt-6 flex w-full items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-semibold transition ${
                p.highlight
                  ? 'bg-indigo-600 text-white hover:bg-indigo-500'
                  : 'border border-slate-300 bg-slate-100 text-slate-900 hover:bg-slate-200'
              }`}
            >
              {p.highlight && <Sparkles className="h-3.5 w-3.5" />}
              {p.cta}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
