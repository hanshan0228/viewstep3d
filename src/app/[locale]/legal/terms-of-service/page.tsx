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
    languages[loc] = absoluteLocaleUrl(loc, '/legal/terms-of-service');
  }
  languages['x-default'] = absoluteLocaleUrl('en', '/legal/terms-of-service');

  return {
    title: `Terms of Service | ${SITE_NAME}`,
    description:
      'Terms and conditions for using ViewStep3D browser CAD tools, AI 3D services, acceptable use rules, and likeness authorization requirements.',
    alternates: {
      canonical: absoluteLocaleUrl(locale, '/legal/terms-of-service'),
      languages,
    },
  };
}

export default async function TermsOfServicePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = (await params) as { locale: Locale };

  return (
    <article className="mx-auto max-w-3xl px-4 py-12 text-sm leading-relaxed text-slate-700 sm:px-6">
      <h1 className="text-3xl font-bold text-slate-900">Terms of Service</h1>
      <p className="mt-2 text-xs text-slate-500">Last updated: November 28, 2026</p>

      <section className="mt-8 space-y-3">
        <h2 className="text-lg font-semibold text-slate-900">1. Acceptance of Terms</h2>
        <p>
          By accessing or using {SITE_NAME} (viewstep3d.com), you agree to be bound by these Terms of
          Service, our{' '}
          <Link
            href={localePath(locale, '/legal/privacy-policy')}
            className="text-indigo-600 underline hover:text-indigo-700"
          >
            Privacy Policy
          </Link>
          , our{' '}
          <Link
            href={localePath(locale, '/legal/acceptable-use-policy')}
            className="text-indigo-600 underline hover:text-indigo-700"
          >
            Acceptable Use Policy (AUP)
          </Link>
          , and our{' '}
          <Link
            href={localePath(locale, '/legal/refund-policy')}
            className="text-indigo-600 underline hover:text-indigo-700"
          >
            Refund Policy
          </Link>
          . Our browser-based CAD viewer and converters are provided as-is for engineering, 3D
          printing, and visualization workflows.
        </p>
      </section>

      <section className="mt-6 space-y-3">
        <h2 className="text-lg font-semibold text-slate-900">
          2. Intellectual Property &amp; Commercial Rights
        </h2>
        <p>
          You retain 100% ownership of all CAD files you inspect locally in your browser. Subject to
          your compliance with these Terms and our Acceptable Use Policy, for lawful AI-generated 3D
          models and studio renders created under Starter, Pro, or Studio plans, you receive
          commercial usage rights to the generated outputs.
        </p>
      </section>

      <section className="mt-6 space-y-3">
        <h2 className="text-lg font-semibold text-slate-900">3. Credits &amp; Fair Use</h2>
        <p>
          Automated account creation, multi-account farming to abuse free signup credits, or
          circumventing rate limits is strictly prohibited. Monthly subscription credits reset at each
          billing cycle, while purchased top-up packs remain valid unless forfeited due to a
          confirmed policy violation under Section 7.
        </p>
      </section>

      <section className="mt-6 space-y-3">
        <h2 className="text-lg font-semibold text-slate-900">4. Engineering Disclaimer</h2>
        <p>
          Bounding box, volume, and surface area measurements are computed from tessellated meshes
          and should be verified in certified CAD software before critical CNC, medical, automotive,
          or aerospace manufacturing.
        </p>
      </section>

      <section className="mt-6 space-y-3">
        <h2 className="text-lg font-semibold text-slate-900">
          5. Acceptable Use &amp; Prohibited Content
        </h2>
        <p>
          All AI features—including Image to 3D, AI Studio Render, Parametric CAD AI, and photo-to-STL
          workflows—are governed by our standalone{' '}
          <Link
            href={localePath(locale, '/legal/acceptable-use-policy')}
            className="font-medium text-indigo-600 underline hover:text-indigo-700"
          >
            Acceptable Use Policy
          </Link>
          . You may not submit prompts or generate, upload, or distribute content involving:
        </p>
        <ul className="list-disc space-y-1.5 pl-5">
          <li>Pornography, sexually explicit, or NSFW material;</li>
          <li>Graphic violence, gore, terrorism, or illegal/dangerous weapons instructions;</li>
          <li>Hate speech, harassment, or incitement of discrimination or violence;</li>
          <li>Child Sexual Abuse Material (CSAM) or any child-unsafe content;</li>
          <li>
            Deepfakes or unauthorized impersonation of real individuals, brands, or organizations;
          </li>
          <li>
            Non-Consensual Intimate Imagery (NCII), undressing/nudification, or intimate synthesis;
          </li>
          <li>
            Infringement of third-party copyrights, trademarks, publicity rights, or privacy rights,
            or prompt-injection/jailbreak attempts to bypass safety controls.
          </li>
        </ul>
      </section>

      <section className="mt-6 space-y-3">
        <h2 className="text-lg font-semibold text-slate-900">
          6. User-Uploaded Source Material &amp; Likeness Authorization
        </h2>
        <p>
          When uploading any 2D photograph, portrait, logo, sketch, or image to{' '}
          <Link
            href={localePath(locale, '/ai/image-to-3d')}
            className="text-indigo-600 underline hover:text-indigo-700"
          >
            Image to 3D
          </Link>
          ,{' '}
          <Link
            href={localePath(locale, '/png-to-stl')}
            className="text-indigo-600 underline hover:text-indigo-700"
          >
            PNG / Photo to STL
          </Link>
          ,{' '}
          <Link
            href={localePath(locale, '/lithophane-maker')}
            className="text-indigo-600 underline hover:text-indigo-700"
          >
            Lithophane Maker
          </Link>
          , or AI Render, you represent and warrant that:
        </p>
        <ul className="list-disc space-y-1.5 pl-5">
          <li>
            You are the sole owner of the uploaded material, or you have obtained explicit,
            documented authorization from the copyright owner and every identifiable individual
            depicted;
          </li>
          <li>
            You will <strong>not</strong> upload photographs, portraits, or personal likenesses of
            any third party without their explicit prior consent; and
          </li>
          <li>
            Obtaining consent never permits generating deepfakes, NCII, or prohibited content under
            Section 5.
          </li>
        </ul>
      </section>

      <section className="mt-6 space-y-3">
        <h2 className="text-lg font-semibold text-slate-900">
          7. Content Moderation, Enforcement &amp; Credit Forfeiture
        </h2>
        <p>
          To protect users and third-party rights, all AI prompts undergo automated pre-generation
          safety scanning (including the Waffo Pancake Content Safety Prompt Screening API) before
          model execution, combined with human Trust &amp; Safety review and periodic audits. If you
          violate these Terms or the Acceptable Use Policy, {SITE_NAME} reserves the right to:
        </p>
        <ul className="list-disc space-y-1.5 pl-5">
          <li>Immediately reject or block generation requests prior to model execution;</li>
          <li>Delete violating inputs, generated 3D assets, and renders from storage;</li>
          <li>Suspend or permanently ban your account;</li>
          <li>Forfeit and zero out remaining AI credits without refund; and</li>
          <li>
            Report severe violations (such as CSAM or imminent illegal harm) to competent law
            enforcement authorities, in accordance with the response timelines in our{' '}
            <Link
              href={localePath(locale, '/legal/acceptable-use-policy')}
              className="text-indigo-600 underline hover:text-indigo-700"
            >
              Acceptable Use Policy
            </Link>
            .
          </li>
        </ul>
      </section>

      <section className="mt-6 space-y-3">
        <h2 className="text-lg font-semibold text-slate-900">
          8. Reporting Violations &amp; Appeals
        </h2>
        <p>
          To report prohibited content, unauthorized use of a likeness, or copyright/trademark
          infringement, or to appeal an enforcement action, please email{' '}
          <a
            href="mailto:support@viewstep3d.com"
            className="font-medium text-indigo-600 underline hover:text-indigo-700"
          >
            support@viewstep3d.com
          </a>{' '}
          or visit our{' '}
          <Link
            href={localePath(locale, '/contact#report')}
            className="text-indigo-600 underline hover:text-indigo-700"
          >
            Report Abuse &amp; Support
          </Link>{' '}
          page.
        </p>
      </section>

      <section className="mt-6 space-y-3">
        <h2 className="text-lg font-semibold text-slate-900">
          9. Billing, Merchant of Record &amp; Refunds
        </h2>
        <p>
          Paid credit packs and subscriptions are processed by our Merchant of Record (Waffo
          Pancake) or PayPal. All cancellations and refund requests are handled in accordance with
          our{' '}
          <Link
            href={localePath(locale, '/legal/refund-policy')}
            className="text-indigo-600 underline hover:text-indigo-700"
          >
            Refund &amp; Cancellation Policy
          </Link>
          .
        </p>
      </section>
    </article>
  );
}
