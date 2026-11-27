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
    title: `Terms of Service | ${SITE_NAME}`,
    description: 'Terms and conditions for using ViewStep3D browser CAD tools and AI 3D services.',
    alternates: { canonical: absoluteLocaleUrl(locale, '/legal/terms-of-service') },
  };
}

export default function TermsOfServicePage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-12 text-sm leading-relaxed text-slate-700 sm:px-6">
      <h1 className="text-3xl font-bold text-slate-900">Terms of Service</h1>
      <p className="mt-2 text-xs text-slate-500">Last updated: November 2026</p>

      <section className="mt-8 space-y-3">
        <h2 className="text-lg font-semibold text-slate-900">1. Acceptance of Terms</h2>
        <p>
          By accessing ViewStep3D, you agree to these Terms of Service. Our free browser-based CAD viewer and converters are provided as-is for engineering, 3D printing, and visualization workflows.
        </p>
      </section>

      <section className="mt-6 space-y-3">
        <h2 className="text-lg font-semibold text-slate-900">2. Intellectual Property &amp; Commercial Rights</h2>
        <p>
          You retain 100% ownership of all CAD files you inspect locally. For AI-generated 3D models and studio renders created under Starter, Pro, or Studio plans, you receive full commercial usage rights.
        </p>
      </section>

      <section className="mt-6 space-y-3">
        <h2 className="text-lg font-semibold text-slate-900">3. Credits &amp; Fair Use</h2>
        <p>
          Automated account creation to abuse free signup credits is prohibited. Monthly subscription credits reset at each billing cycle, while purchased top-up packs never expire.
        </p>
      </section>

      <section className="mt-6 space-y-3">
        <h2 className="text-lg font-semibold text-slate-900">4. Engineering Disclaimer</h2>
        <p>
          Bounding box, volume, and surface area measurements are computed from tessellated meshes and should be verified in certified CAD software before critical CNC or aerospace manufacturing.
        </p>
      </section>
    </article>
  );
}
