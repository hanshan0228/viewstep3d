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
    title: `Privacy Policy | ${SITE_NAME}`,
    description: 'How ViewStep3D handles local CAD files, AI generation assets, and account data.',
    alternates: { canonical: absoluteLocaleUrl(locale, '/legal/privacy-policy') },
  };
}

export default function PrivacyPolicyPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-12 text-sm leading-relaxed text-slate-700 sm:px-6">
      <h1 className="text-3xl font-bold text-slate-900">Privacy Policy</h1>
      <p className="mt-2 text-xs text-slate-500">Last updated: November 2026</p>

      <section className="mt-8 space-y-3">
        <h2 className="text-lg font-semibold text-slate-900">1. Client-Side CAD File Processing</h2>
        <p>
          All files opened in our free STEP, STP, IGES, STL, OBJ, GLB, and 3MF viewers and converters are processed 100% locally inside your web browser using Open CASCADE WebAssembly. Your proprietary CAD drawings are never uploaded to or stored on our servers.
        </p>
      </section>

      <section className="mt-6 space-y-3">
        <h2 className="text-lg font-semibold text-slate-900">2. AI Studio Inputs &amp; Outputs</h2>
        <p>
          When you explicitly use our cloud AI tools (Image to 3D or AI Studio Render), your uploaded reference images and generated 3D assets are temporarily stored in encrypted Cloudflare R2 object storage so you can preview and download them.
        </p>
      </section>

      <section className="mt-6 space-y-3">
        <h2 className="text-lg font-semibold text-slate-900">3. Account &amp; Billing Data</h2>
        <p>
          We collect your email address and display name for authentication and credit ledger tracking. Payment card details are processed exclusively by our Merchant of Record (LemonSqueezy / Paddle) and never touch our servers.
        </p>
      </section>

      <section className="mt-6 space-y-3">
        <h2 className="text-lg font-semibold text-slate-900">4. Data Deletion</h2>
        <p>
          You may request full account and asset deletion at any time by emailing support@viewstep3d.com.
        </p>
      </section>
    </article>
  );
}
