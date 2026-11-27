import React from 'react';
import type { Metadata } from 'next';
import { SITE_NAME, absoluteLocaleUrl, type Locale } from '@/config/site';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = (await params) as { locale: Locale };
  return {
    title: `Refund Policy | ${SITE_NAME}`,
    description: 'Refund and cancellation policy for ViewStep3D subscriptions and credit packs.',
    alternates: { canonical: absoluteLocaleUrl(locale, '/legal/refund-policy') },
  };
}

export default function RefundPolicyPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-12 text-sm leading-relaxed text-slate-700 sm:px-6">
      <h1 className="text-3xl font-bold text-slate-900">Refund &amp; Cancellation Policy</h1>
      <p className="mt-2 text-xs text-slate-500">Last updated: November 2026</p>

      <section className="mt-8 space-y-3">
        <h2 className="text-lg font-semibold text-slate-900">1. Subscription Cancellation</h2>
        <p>
          You can cancel your Pro or Studio auto-renewal at any time from your Account Dashboard. Your remaining monthly credits and Pro download access remain active until the end of the current billing cycle.
        </p>
      </section>

      <section className="mt-6 space-y-3">
        <h2 className="text-lg font-semibold text-slate-900">2. 7-Day Refund Guarantee</h2>
        <p>
          If you purchased a Starter Pack or Pro/Studio subscription and have consumed fewer than 20% of your purchased credits, you are eligible for a full refund within 7 days of purchase.
        </p>
      </section>

      <section className="mt-6 space-y-3">
        <h2 className="text-lg font-semibold text-slate-900">3. Failed AI Generations</h2>
        <p>
          If an AI 3D generation or studio render fails due to a provider error, credits are automatically refunded back to your account balance.
        </p>
      </section>

      <section className="mt-6 space-y-3">
        <h2 className="text-lg font-semibold text-slate-900">4. How to Request a Refund</h2>
        <p>
          Email your order ID and account email to support@viewstep3d.com. Refunds are processed within 3–5 business days.
        </p>
      </section>
    </article>
  );
}
