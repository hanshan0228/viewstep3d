import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import {
  LOCALES,
  SITE_NAME,
  absoluteLocaleUrl,
  localePath,
  type Locale,
} from '@/config/site';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = (await params) as { locale: Locale };
  const languages: Record<string, string> = {};
  for (const loc of LOCALES) {
    languages[loc] = absoluteLocaleUrl(loc, '/legal/privacy-policy');
  }
  languages['x-default'] = absoluteLocaleUrl('en', '/legal/privacy-policy');

  return {
    title: `Privacy Policy | ${SITE_NAME}`,
    description:
      'How ViewStep3D handles local CAD files, AI generation assets, likeness authorization, prompt safety screening, and account data.',
    alternates: {
      canonical: absoluteLocaleUrl(locale, '/legal/privacy-policy'),
      languages,
    },
  };
}

export default async function PrivacyPolicyPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = (await params) as { locale: Locale };

  return (
    <article className="mx-auto max-w-3xl px-4 py-12 text-sm leading-relaxed text-slate-700 sm:px-6">
      <h1 className="text-3xl font-bold text-slate-900">Privacy Policy</h1>
      <p className="mt-2 text-xs text-slate-500">Last updated: November 28, 2026</p>

      <section className="mt-8 space-y-3">
        <h2 className="text-lg font-semibold text-slate-900">
          1. Client-Side CAD File &amp; Local Converter Processing
        </h2>
        <p>
          All files opened in our free STEP, STP, IGES, STL, OBJ, GLB, and 3MF viewers, as well as
          local browser converters (including SVG to STL and Lithophane Maker), are processed 100%
          locally inside your web browser using Open CASCADE WebAssembly and Three.js. Your
          proprietary CAD drawings and local browser files are never uploaded to or stored on our
          servers.
        </p>
      </section>

      <section className="mt-6 space-y-3">
        <h2 className="text-lg font-semibold text-slate-900">
          2. AI Studio Inputs, Uploaded Media Authorization &amp; Safety Screening
        </h2>
        <p>
          When you explicitly use our cloud AI tools (Image to 3D, AI Studio Render, or Parametric
          CAD AI), your uploaded reference images and generated 3D assets are temporarily stored in
          encrypted Cloudflare R2 object storage so you can preview and download them.
        </p>
        <ul className="list-disc space-y-1.5 pl-5">
          <li>
            <strong>Source Ownership &amp; Likeness Consent:</strong> You may only upload 2D
            photos, portraits, logos, or sketches that you personally own or have obtained explicit,
            documented authorization from the copyright owner and any depicted individual(s) to use.
            Uploading third-party photos or personal likenesses without consent is strictly
            prohibited under our{' '}
            <Link
              href={localePath(locale, '/legal/acceptable-use-policy')}
              className="text-indigo-600 underline hover:text-indigo-700"
            >
              Acceptable Use Policy
            </Link>{' '}
            and{' '}
            <Link
              href={localePath(locale, '/legal/terms-of-service')}
              className="text-indigo-600 underline hover:text-indigo-700"
            >
              Terms of Service
            </Link>
            .
          </li>
          <li>
            <strong>Automated Pre-Generation Prompt Safety Screening:</strong> Before invoking AI
            generation models, text prompts are screened in real time using the Waffo Pancake
            Content Safety Prompt Screening API to prevent CSAM, NCII, deepfakes, NSFW, and other
            prohibited outputs. This safety check is stateless and does not retain prompt text
            after returning a moderation verdict.
          </li>
          <li>
            <strong>Immediate Removal on Violation:</strong> Any uploaded media or generated asset
            found to violate likeness privacy, copyright, or our Acceptable Use Policy is
            immediately deleted from storage upon detection or valid takedown notice.
          </li>
        </ul>
      </section>

      <section className="mt-6 space-y-3">
        <h2 className="text-lg font-semibold text-slate-900">3. Account &amp; Billing Data</h2>
        <p>
          We collect your email address and display name for authentication and credit ledger
          tracking. Payment card and checkout details are processed exclusively by our Merchant of
          Record (Waffo Pancake) or PayPal and never touch our servers.
        </p>
      </section>

      <section className="mt-6 space-y-3">
        <h2 className="text-lg font-semibold text-slate-900">
          4. Data Deletion, Likeness Takedowns &amp; Abuse Reports
        </h2>
        <p>
          You may request full account and asset deletion, or report unauthorized use of a
          personal likeness or copyright material, at any time by emailing{' '}
          <a
            href="mailto:support@viewstep3d.com"
            className="font-medium text-indigo-600 underline hover:text-indigo-700"
          >
            support@viewstep3d.com
          </a>{' '}
          or via our{' '}
          <Link
            href={localePath(locale, '/contact#report')}
            className="text-indigo-600 underline hover:text-indigo-700"
          >
            Contact &amp; Report Abuse
          </Link>{' '}
          page. High-priority privacy and safety removal requests are reviewed under the SLA
          timelines published in our Acceptable Use Policy.
        </p>
      </section>
    </article>
  );
}
