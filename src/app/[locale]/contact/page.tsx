import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { AlertTriangle, Mail, MessageSquare, ShieldCheck } from 'lucide-react';
import { SITE_NAME, absoluteLocaleUrl, localePath, type Locale } from '@/config/site';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = (await params) as { locale: Locale };
  return {
    title: `Contact, Support & Abuse Reporting | ${SITE_NAME}`,
    description:
      'Contact ViewStep3D for billing support, enterprise API access, abuse reports, or likeness and copyright takedown requests.',
    alternates: { canonical: absoluteLocaleUrl(locale, '/contact') },
  };
}

export default async function ContactPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = (await params) as { locale: Locale };

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-bold text-slate-900">Contact &amp; Support</h1>
      <p className="mt-2 text-sm text-slate-600">
        Need help with an order, STEP file compatibility, content safety reporting, or enterprise
        API licensing? Reach out below.
      </p>

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <Mail className="h-6 w-6 text-indigo-600" />
          <h2 className="mt-3 text-base font-semibold text-slate-900">
            Support, Refunds &amp; Safety
          </h2>
          <p className="mt-1 text-xs text-slate-600">
            Billing, refunds, AUP appeals, and technical inquiries (response within 24 hours).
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

      <section
        id="report"
        className="mt-8 rounded-2xl border border-amber-200 bg-amber-50/70 p-6 text-sm text-slate-700"
      >
        <div className="flex items-center gap-2 text-amber-900">
          <AlertTriangle className="h-5 w-5 shrink-0 text-amber-600" />
          <h2 className="text-base font-semibold">
            Report Abuse, Unauthorized Likeness, or Copyright Violations
          </h2>
        </div>
        <p className="mt-2 text-xs leading-relaxed text-slate-700">
          All reports are kept strictly confidential and reviewed neutrally by our Trust &amp;
          Safety team. Critical L1 safety reports (CSAM, NCII, non-consensual deepfakes,
          terrorism) receive an initial response within <strong>2 hours</strong> and enforcement
          within <strong>24 hours</strong>; high-risk L2 reports (NSFW, unauthorized third-party
          likenesses) are handled within <strong>24 hours / 3 business days</strong>.
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-3 text-xs">
          <a
            href="mailto:support@viewstep3d.com?subject=%5BAbuse%20Report%5D%20Content%20or%20Likeness%20Violation&body=Page%20or%20Job%20ID%3A%0AViolation%20Type%20(NSFW%20%2F%20CSAM%20%2F%20Unauthorized%20Likeness%20%2F%20Copyright%20%2F%20Other)%3A%0ADetails%3A%0A"
            className="rounded-lg bg-amber-600 px-3.5 py-2 font-semibold text-white hover:bg-amber-500"
          >
            Email Abuse Report (support@viewstep3d.com)
          </a>
          <Link
            href={localePath(locale, '/legal/acceptable-use-policy')}
            className="font-medium text-indigo-700 underline hover:text-indigo-800"
          >
            View Acceptable Use Policy &amp; SLAs
          </Link>
        </div>
      </section>

      <div className="mt-8 flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-5 text-xs text-slate-600">
        <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
        <p>
          Please do not email confidential NDA CAD drawings unless requested for debugging. Our
          browser viewer processes all .step and .stp files locally on your device.
        </p>
      </div>
    </div>
  );
}
