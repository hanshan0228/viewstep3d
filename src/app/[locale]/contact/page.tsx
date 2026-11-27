import React from 'react';
import type { Metadata } from 'next';
import { Mail, MessageSquare, ShieldCheck } from 'lucide-react';
import { SITE_NAME, absoluteLocaleUrl, type Locale } from '@/config/site';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = (await params) as { locale: Locale };
  return {
    title: `Contact & Support | ${SITE_NAME}`,
    description: 'Contact ViewStep3D for billing support, enterprise API access, or CAD viewer feedback.',
    alternates: { canonical: absoluteLocaleUrl(locale, '/contact') },
  };
}

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-bold text-slate-900">Contact &amp; Support</h1>
      <p className="mt-2 text-sm text-slate-600">
        Need help with an order, STEP file compatibility, or enterprise API licensing? Reach out below.
      </p>

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <Mail className="h-6 w-6 text-indigo-600" />
          <h2 className="mt-3 text-base font-semibold text-slate-900">Email Support</h2>
          <p className="mt-1 text-xs text-slate-600">
            Billing, refunds, and technical inquiries (response within 24 hours).
          </p>
          <a
            href="mailto:support@viewstep3d.com"
            className="mt-3 inline-block text-sm font-medium text-indigo-600 hover:text-indigo-700"
          >
            support@viewstep3d.com
          </a>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <MessageSquare className="h-6 w-6 text-emerald-600" />
          <h2 className="mt-3 text-base font-semibold text-slate-900">Enterprise &amp; API</h2>
          <p className="mt-1 text-xs text-slate-600">
            Custom batch CAD conversion or embedded WebAssembly viewer licensing.
          </p>
          <a
            href="mailto:enterprise@viewstep3d.com"
            className="mt-3 inline-block text-sm font-medium text-emerald-600 hover:text-emerald-700"
          >
            enterprise@viewstep3d.com
          </a>
        </div>
      </div>

      <div className="mt-8 flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-5 text-xs text-slate-600">
        <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
        <p>
          Please do not email confidential NDA CAD drawings unless requested for debugging. Our browser viewer processes all .step and .stp files locally on your device.
        </p>
      </div>
    </div>
  );
}
