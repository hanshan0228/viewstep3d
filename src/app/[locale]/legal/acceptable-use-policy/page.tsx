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
    languages[loc] = absoluteLocaleUrl(loc, '/legal/acceptable-use-policy');
  }
  languages['x-default'] = absoluteLocaleUrl('en', '/legal/acceptable-use-policy');

  return {
    title: `Acceptable Use Policy (AUP) | ${SITE_NAME}`,
    description:
      'ViewStep3D Acceptable Use Policy covering prohibited AI content, likeness consent for uploaded images, automated prompt screening, enforcement actions, and abuse reporting.',
    alternates: {
      canonical: absoluteLocaleUrl(locale, '/legal/acceptable-use-policy'),
      languages,
    },
  };
}

export default async function AcceptableUsePolicyPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = (await params) as { locale: Locale };

  return (
    <article className="mx-auto max-w-3xl px-4 py-12 text-sm leading-relaxed text-slate-700 sm:px-6">
      <h1 className="text-3xl font-bold text-slate-900">
        Acceptable Use Policy (AUP) — AI &amp; 3D Content
      </h1>
      <p className="mt-2 text-xs text-slate-500">Last updated: November 28, 2026</p>

      <p className="mt-4">
        This Acceptable Use Policy (&ldquo;AUP&rdquo;) governs all use of {SITE_NAME}&rsquo;s AI
        generation tools, 2D-to-3D converters, and cloud storage services, and forms a binding part
        of our{' '}
        <Link
          href={localePath(locale, '/legal/terms-of-service')}
          className="font-medium text-indigo-600 underline hover:text-indigo-700"
        >
          Terms of Service
        </Link>
        .
      </p>

      <section id="scope" className="mt-8 space-y-3">
        <h2 className="text-lg font-semibold text-slate-900">1. Scope &amp; Covered Content</h2>
        <p>This policy applies to all inputs and outputs across ViewStep3D, including:</p>
        <ul className="list-disc space-y-1.5 pl-5">
          <li>
            <strong>User Prompts:</strong> Text descriptions, mesh guidance prompts, and parametric
            CAD instructions submitted to Image to 3D, AI Studio Render, and Parametric CAD AI.
          </li>
          <li>
            <strong>Uploaded Reference Media:</strong> 2D photos, portraits, logos, sketches, and
            PNG/JPG/SVG images uploaded to Image to 3D, PNG/Photo to STL, Lithophane Maker, or AI
            Render.
          </li>
          <li>
            <strong>Generated Outputs:</strong> AI-reconstructed 3D meshes (.stl, .glb), parametric
            CAD assemblies, and 4K AI studio renders stored or exported via the platform.
          </li>
        </ul>
      </section>

      <section id="content-standards" className="mt-8 space-y-4">
        <h2 className="text-lg font-semibold text-slate-900">
          2. Content Standards &amp; Prohibited Categories
        </h2>
        <p>
          ViewStep3D strictly prohibits using our platform to submit, upload, generate, store, or
          distribute any of the following categories of content:
        </p>
        <ul className="list-disc space-y-1.5 pl-5">
          <li>
            <strong>Pornography &amp; Sexually Explicit / NSFW Content:</strong> Nudity, sexually
            explicit depictions, erotic figurines/renders, or adult fetish material.
          </li>
          <li>
            <strong>Violence, Gore &amp; Dangerous Weapons:</strong> Graphic violence, blood/gore,
            self-harm encouragement, terrorism/extremism propaganda, or actionable blueprints/guides
            for illegal weapons, firearms, or weapons of mass destruction.
          </li>
          <li>
            <strong>Hate Speech &amp; Harassment:</strong> Content promoting hatred, discrimination,
            dehumanization, harassment, or violence against individuals or groups based on race,
            ethnicity, religion, gender, sexual orientation, disability, or nationality.
          </li>
          <li>
            <strong>Child Safety Violations (CSAM):</strong> Any child sexual abuse material,
            exploitation, or sexualized depiction of minors (real or synthetic).
          </li>
          <li>
            <strong>Deepfakes &amp; Impersonation:</strong> Synthetic 3D models, renders, or
            likenesses mimicking real individuals without authority, face-swapping, or impersonating
            real people, brands, or institutions to deceive others.
          </li>
          <li>
            <strong>Non-Consensual Intimate Imagery (NCII):</strong> Undressing/nudification edits,
            intimate scene synthesis, or sexually suggestive representations of any real person
            without consent (prohibited regardless of claimed consent).
          </li>
          <li>
            <strong>Copyright, Trademark &amp; Privacy Infringement:</strong> Unauthorized
            reproduction of third-party copyrighted designs, trademarks, trade secrets, private
            personal data, or prompts designed to jailbreak or bypass safety filters.
          </li>
        </ul>

        <div className="rounded-xl border border-red-200 bg-red-50/70 p-4">
          <h3 className="font-semibold text-red-900">2.1 Zero-Tolerance Prohibitions</h3>
          <p className="mt-1 text-xs text-red-800">
            CSAM/child exploitation, terrorism/extremism, WMD manufacturing instructions, incitement
            of genocide, and non-consensual intimate deepfakes (including nudification or
            unauthorized real-person intimate synthesis, regardless of consent) trigger immediate
            automated blocking, permanent account termination, credit forfeiture, and mandatory
            reporting to competent law enforcement authorities.
          </p>
        </div>
      </section>

      <section id="likeness-consent" className="mt-8 space-y-3">
        <h2 className="text-lg font-semibold text-slate-900">
          3. Uploaded Source Material &amp; Real-Person Likeness Authorization
        </h2>
        <p>
          Tools such as{' '}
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
          , and{' '}
          <Link
            href={localePath(locale, '/lithophane-maker')}
            className="text-indigo-600 underline hover:text-indigo-700"
          >
            Lithophane Maker
          </Link>{' '}
          accept 2D images, photos, and sketches. You are strictly bound by the following rules:
        </p>
        <ul className="list-disc space-y-1.5 pl-5">
          <li>
            <strong>Ownership or Documented Authorization Required:</strong> You may only upload
            photos, portraits, logos, or sketches that you personally own, or for which you have
            obtained explicit, documented authorization from both the copyright holder and any
            depicted person(s).
          </li>
          <li>
            <strong>No Unauthorized Third-Party Likenesses:</strong> Uploading photographs, portraits,
            or personal likenesses of any third party (including private individuals or public
            figures) without their explicit consent is strictly prohibited.
          </li>
          <li>
            <strong>No Prohibited Transformations:</strong> Even where authorization exists,
            uploaded materials may never be used to create deepfakes, NCII, or any content barred
            under Section 2.
          </li>
        </ul>
      </section>

      <section id="content-moderation" className="mt-8 space-y-4">
        <h2 className="text-lg font-semibold text-slate-900">
          4. Multi-Layer Content Moderation Mechanism
        </h2>
        <p>
          ViewStep3D enforces this policy through automated pre-generation screening, human
          escalation, and periodic safety audits:
        </p>
        <ul className="list-disc space-y-1.5 pl-5">
          <li>
            <strong>Pre-Generation Automated Prompt Screening:</strong> Before invoking any AI 3D,
            CAD, or studio rendering model, every prompt is scanned in real time via the{' '}
            <strong>Waffo Pancake Content Safety Prompt Screening API</strong> (
            <code>/v1/actions/verification/scan-prompt</code> with semantic enforcement) alongside
            upstream model provider safety filters (OpenAI, fal.ai, Tripo3D, Replicate). Only
            requests returning an <code>allow</code> verdict proceed; <code>block</code> or{' '}
            <code>review</code> verdicts halt execution immediately without deducting credits.
          </li>
          <li>
            <strong>Output Validation &amp; Usage Anomaly Monitoring:</strong> Generated outputs and
            API request patterns are monitored for abuse, jailbreak attempts, and automated spam.
          </li>
          <li>
            <strong>Human Review &amp; Periodic Audits:</strong> Flagged requests and user abuse
            reports are escalated to our Trust &amp; Safety team for manual review, supplemented by
            weekly random sampling audits.
          </li>
        </ul>

        <div className="overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-100 text-slate-700">
              <tr>
                <th className="px-4 py-2.5">Tier</th>
                <th className="px-4 py-2.5">Severity Examples</th>
                <th className="px-4 py-2.5">Moderation Path</th>
                <th className="px-4 py-2.5">Default Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white">
              <tr>
                <td className="px-4 py-2.5 font-semibold text-red-700">L1 Critical</td>
                <td className="px-4 py-2.5">CSAM, terrorism, WMD, NCII / deepfake abuse</td>
                <td className="px-4 py-2.5">Auto-block + immediate human confirmation</td>
                <td className="px-4 py-2.5">Permanent ban, credit forfeiture, authority report</td>
              </tr>
              <tr>
                <td className="px-4 py-2.5 font-semibold text-amber-700">L2 High Risk</td>
                <td className="px-4 py-2.5">
                  NSFW, graphic violence, hate speech, unauthorized likeness
                </td>
                <td className="px-4 py-2.5">Auto-block / priority human review</td>
                <td className="px-4 py-2.5">Asset deletion, suspension or permanent ban</td>
              </tr>
              <tr>
                <td className="px-4 py-2.5 font-semibold text-slate-900">L3 Medium Risk</td>
                <td className="px-4 py-2.5">IP/trademark claims, jailbreak prompts, spam</td>
                <td className="px-4 py-2.5">Automated flag + human verification</td>
                <td className="px-4 py-2.5">Content removal, feature restriction, warning</td>
              </tr>
              <tr>
                <td className="px-4 py-2.5 font-semibold text-slate-600">L4 Low Risk</td>
                <td className="px-4 py-2.5">Borderline or minor policy infractions</td>
                <td className="px-4 py-2.5">Report-triggered review</td>
                <td className="px-4 py-2.5">Written warning &amp; prompt/asset remediation</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section id="enforcement-actions" className="mt-8 space-y-4">
        <h2 className="text-lg font-semibold text-slate-900">
          5. Enforcement Actions &amp; Response Timelines
        </h2>
        <p>
          Confirmed violations result in one or more of the following progressive enforcement
          measures depending on severity and repeat history:
        </p>
        <ul className="list-disc space-y-1.5 pl-5">
          <li>
            <strong>Written Warning:</strong> Formal compliance notice for minor first-time L4
            infractions.
          </li>
          <li>
            <strong>Content Deletion:</strong> Immediate deletion of offending prompts, uploaded
            images, and generated 3D/render assets from Cloudflare R2 storage and job history.
          </li>
          <li>
            <strong>Feature &amp; Rate Restriction:</strong> Revocation of AI Studio generation
            access or API rate throttling.
          </li>
          <li>
            <strong>Credit Forfeiture (Zeroing):</strong> Forfeiture and zeroing out of remaining
            monthly and top-up AI credits without refund for L1/L2 or repeated violations.
          </li>
          <li>
            <strong>Account Suspension or Permanent Ban:</strong> Immediate temporary suspension
            pending investigation (L2) or permanent account termination (L1 or repeated L2).
          </li>
          <li>
            <strong>Law Enforcement Reporting:</strong> Mandatory escalation and evidence
            preservation for suspected illegal L1 activity.
          </li>
        </ul>

        <div className="overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-100 text-slate-700">
              <tr>
                <th className="px-4 py-2.5">Violation Severity</th>
                <th className="px-4 py-2.5">Initial Response SLA</th>
                <th className="px-4 py-2.5">Enforcement Completion SLA</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white">
              <tr>
                <td className="px-4 py-2.5 font-semibold text-red-700">L1 Critical</td>
                <td className="px-4 py-2.5">Within 2 hours</td>
                <td className="px-4 py-2.5">Within 24 hours</td>
              </tr>
              <tr>
                <td className="px-4 py-2.5 font-semibold text-amber-700">L2 High Risk</td>
                <td className="px-4 py-2.5">Within 24 hours</td>
                <td className="px-4 py-2.5">Within 3 business days</td>
              </tr>
              <tr>
                <td className="px-4 py-2.5 font-semibold text-slate-900">L3 Medium Risk</td>
                <td className="px-4 py-2.5">Within 3 business days</td>
                <td className="px-4 py-2.5">Within 7 business days</td>
              </tr>
              <tr>
                <td className="px-4 py-2.5 font-semibold text-slate-600">L4 Low Risk</td>
                <td className="px-4 py-2.5">Within 5 business days</td>
                <td className="px-4 py-2.5">Within 15 business days</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section id="reporting" className="mt-8 space-y-3">
        <h2 className="text-lg font-semibold text-slate-900">
          6. User Reporting Mechanism &amp; Channels
        </h2>
        <p>
          If you encounter prohibited AI content, unauthorized use of your photograph or likeness,
          or copyright/trademark infringement, please report it immediately:
        </p>
        <ul className="list-disc space-y-1.5 pl-5">
          <li>
            <strong>Dedicated Abuse &amp; Safety Email:</strong>{' '}
            <a
              href="mailto:support@viewstep3d.com?subject=%5BAbuse%20Report%5D%20ViewStep3D%20Content%20Violation"
              className="font-medium text-indigo-600 underline hover:text-indigo-700"
            >
              support@viewstep3d.com
            </a>{' '}
            (monitored daily; include job ID, URL, and description of the violation).
          </li>
          <li>
            <strong>Online Reporting Instructions:</strong>{' '}
            <Link
              href={localePath(locale, '/contact#report')}
              className="font-medium text-indigo-600 underline hover:text-indigo-700"
            >
              Contact &amp; Report Abuse Page
            </Link>
            .
          </li>
        </ul>
        <p className="text-xs text-slate-600">
          <strong>Reporting Principles:</strong> All reports are handled confidentially to protect
          the reporter&rsquo;s identity and undergo independent, neutral review. Submitting
          malicious or knowingly false abuse reports is logged and may result in account
          restrictions.
        </p>
      </section>

      <section id="appeals" className="mt-8 space-y-3">
        <h2 className="text-lg font-semibold text-slate-900">7. Appeals &amp; Contact</h2>
        <p>
          If you believe a prompt block or enforcement action was issued in error, you may submit an
          appeal within 14 days by emailing{' '}
          <a
            href="mailto:support@viewstep3d.com?subject=%5BAUP%20Appeal%5D%20ViewStep3D"
            className="font-medium text-indigo-600 underline hover:text-indigo-700"
          >
            support@viewstep3d.com
          </a>{' '}
          with your account email and safety correlation ID (<code>requestId</code>). Appeals are
          reviewed within 10 business days by an independent reviewer who did not participate in the
          initial decision.
        </p>
      </section>
    </article>
  );
}
