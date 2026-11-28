import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  ShieldCheck,
  CheckCircle2,
  HelpCircle,
  ArrowRight,
  Wrench,
  AlertTriangle,
} from 'lucide-react';
import {
  LOCALES,
  SITE_NAME,
  absoluteLocaleUrl,
  localePath,
  type Locale,
} from '@/config/site';
import { getDictionary } from '@/config/i18n';
import { TOOLS, getToolBySlug } from '@/config/tools';
import { localizeTool } from '@/config/tools-i18n';
import { ModelViewer } from '@/components/viewer/ModelViewer';
import { JsonLd } from '@/components/seo/JsonLd';

export function generateStaticParams() {
  const params: { locale: string; toolSlug: string }[] = [];
  for (const locale of LOCALES) {
    for (const tool of TOOLS) {
      params.push({ locale, toolSlug: tool.slug });
    }
  }
  return params;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; toolSlug: string }>;
}): Promise<Metadata> {
  const { locale, toolSlug } = (await params) as {
    locale: Locale;
    toolSlug: string;
  };
  const rawTool = getToolBySlug(toolSlug);
  if (!rawTool) return {};
  const tool = localizeTool(rawTool, locale);

  const languages: Record<string, string> = {};
  for (const loc of LOCALES) {
    languages[loc] = absoluteLocaleUrl(loc, `/${tool.slug}`);
  }
  languages['x-default'] = absoluteLocaleUrl('en', `/${tool.slug}`);

  return {
    title: tool.title,
    description: tool.description,
    keywords: tool.keywords,
    alternates: {
      canonical: absoluteLocaleUrl(locale, `/${tool.slug}`),
      languages,
    },
    openGraph: {
      title: tool.title,
      description: tool.description,
      url: absoluteLocaleUrl(locale, `/${tool.slug}`),
      siteName: SITE_NAME,
      type: 'website',
    },
  };
}

export default async function ToolPage({
  params,
}: {
  params: Promise<{ locale: string; toolSlug: string }>;
}) {
  const { locale, toolSlug } = (await params) as {
    locale: Locale;
    toolSlug: string;
  };
  const rawTool = getToolBySlug(toolSlug);
  if (!rawTool) notFound();
  const tool = localizeTool(rawTool, locale);

  const dict = getDictionary(locale);

  const schemas = [
    {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: tool.h1,
      applicationCategory: 'UtilityApplication',
      operatingSystem: 'Web Browser',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      description: tool.description,
      url: absoluteLocaleUrl(locale, `/${tool.slug}`),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'HowTo',
      name: `How to use ${tool.h1}`,
      step: tool.howToSteps.map((s, idx) => ({
        '@type': 'HowToStep',
        position: idx + 1,
        text: s,
      })),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: tool.faqs.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a },
      })),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'Home',
          item: absoluteLocaleUrl(locale, '/'),
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: tool.h1,
          item: absoluteLocaleUrl(locale, `/${tool.slug}`),
        },
      ],
    },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <JsonLd data={schemas} />

      <div className="mx-auto max-w-3xl text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-700">
          <ShieldCheck className="h-3.5 w-3.5" />
          {dict.hero.privacyNote}
        </div>
        <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          {tool.h1}
        </h1>
        <p className="mt-3 text-base text-slate-600">{tool.subtitle}</p>
      </div>

      {(tool.slug === 'png-to-stl' || tool.slug === 'image-to-stl') && (
        <div className="mx-auto mt-6 max-w-3xl rounded-2xl border border-indigo-200 bg-indigo-50/70 p-4 text-xs leading-relaxed text-slate-700">
          <p className="font-semibold text-slate-900">
            Source Material &amp; Likeness Authorization Notice
          </p>
          <p className="mt-1">
            To convert a 2D PNG/JPG photo or sketch with AI, launch our{' '}
            <Link
              href={localePath(locale, '/ai/image-to-3d')}
              className="font-medium text-indigo-600 underline"
            >
              Image to 3D AI Generator
            </Link>
            . You may only upload images you own or have explicit consent from the copyright holder
            and depicted person(s) to use. Uploading unauthorized third-party portraits, NSFW,
            deepfakes, or NCII is strictly prohibited under our{' '}
            <Link
              href={localePath(locale, '/legal/acceptable-use-policy')}
              className="font-medium text-indigo-600 underline"
            >
              Acceptable Use Policy
            </Link>{' '}
            and{' '}
            <Link
              href={localePath(locale, '/legal/terms-of-service')}
              className="font-medium text-indigo-600 underline"
            >
              Terms of Service
            </Link>
            .
          </p>
        </div>
      )}

      <section className="mt-8">
        <ModelViewer
          locale={locale}
          dict={dict}
          acceptFormats={tool.acceptFormats}
          defaultExport={tool.defaultExport || 'stl'}
        />
      </section>

      {/* How To & Technical Highlights */}
      <section className="mt-16 grid gap-8 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-xl font-bold text-slate-900">
            {dict.sections.howToTitle}
          </h2>
          <ol className="mt-4 space-y-3 text-sm text-slate-700">
            {tool.howToSteps.map((step, i) => (
              <li key={i} className="flex gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-indigo-600/20 text-xs font-bold text-indigo-600">
                  {i + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-xl font-bold text-slate-900">
            {dict.sections.techTitle}
          </h2>
          <ul className="mt-4 space-y-3 text-sm text-slate-700">
            {tool.technicalHighlights.map((item, i) => (
              <li key={i} className="flex gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* CAD Software Compatibility & Troubleshooting (E-E-A-T Booster) */}
      <section className="mt-14 grid gap-8 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
            <Wrench className="h-5 w-5 text-indigo-600" />
            Compatible CAD &amp; Slicer Workflows
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Files exported from major engineering suites load directly without plugins:
          </p>
          <div className="mt-4 flex flex-wrap gap-2 text-xs">
            {[
              'SolidWorks (AP214/AP242)',
              'Autodesk Fusion 360',
              'Autodesk Inventor',
              'PTC Creo',
              'Siemens NX',
              'CATIA V5/V6',
              'FreeCAD',
              'Onshape',
              'Rhino 3D',
              'Bambu Studio / PrusaSlicer',
            ].map((sw) => (
              <span
                key={sw}
                className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-slate-700"
              >
                {sw}
              </span>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
            <AlertTriangle className="h-5 w-5 text-amber-600" />
            Common CAD Import Troubleshooting
          </h2>
          <ul className="mt-3 space-y-2.5 text-sm text-slate-700">
            <li>
              <strong className="text-slate-900">Model looks tiny or huge in slicer:</strong>{' '}
              STL has no unit metadata. Always verify dimensions in millimeters (mm) in the Inspector panel before exporting.
            </li>
            <li>
              <strong className="text-slate-900">Assembly shows only gray:</strong>{' '}
              Re-export from your CAD software using <code className="text-indigo-700">STEP AP214</code> or <code className="text-indigo-700">AP242</code> instead of AP203 to retain part colors.
            </li>
          </ul>
        </div>
      </section>

      {/* Structured Comparison Table (GEO / AI SEO friendly) */}
      <section className="mt-14">
        <h2 className="text-xl font-bold text-slate-900">
          {dict.sections.compareTitle}
        </h2>
        <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full text-left text-sm">
            <thead className="bg-white text-xs uppercase text-slate-600">
              <tr>
                <th className="px-4 py-3">Feature</th>
                <th className="px-4 py-3">STEP / STP (ISO 10303)</th>
                <th className="px-4 py-3">STL (Mesh)</th>
                <th className="px-4 py-3">GLB (glTF 2.0)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-slate-50 text-slate-700">
              <tr>
                <td className="px-4 py-3 font-medium text-slate-900">Geometry Type</td>
                <td className="px-4 py-3">Exact B-Rep NURBS Solids</td>
                <td className="px-4 py-3">Triangle Surface Mesh</td>
                <td className="px-4 py-3">Triangle Mesh + PBR</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium text-slate-900">Best Use Case</td>
                <td className="px-4 py-3">CNC, CAD Exchange, Tooling</td>
                <td className="px-4 py-3">3D Printing Slicers</td>
                <td className="px-4 py-3">Web, AR, E-Commerce</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium text-slate-900">Colors &amp; Units</td>
                <td className="px-4 py-3">Yes (AP214 / AP242)</td>
                <td className="px-4 py-3">No native units/color</td>
                <td className="px-4 py-3">Full PBR Materials</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* FAQ */}
      <section className="mt-14">
        <h2 className="flex items-center gap-2 text-xl font-bold text-slate-900">
          <HelpCircle className="h-5 w-5 text-indigo-600" />
          {dict.sections.faqTitle}
        </h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {tool.faqs.map((faq, i) => (
            <div
              key={i}
              className="rounded-xl border border-slate-200 bg-white p-5"
            >
              <h3 className="text-sm font-semibold text-slate-900">{faq.q}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {faq.a}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Related Internal Links */}
      <section className="mt-14">
        <h2 className="text-lg font-bold text-slate-900">
          {dict.sections.relatedTitle}
        </h2>
        <div className="mt-4 flex flex-wrap gap-3">
          {tool.relatedSlugs
            .map((s) => getToolBySlug(s))
            .filter(Boolean)
            .map((rel) => (
              <Link
                key={rel!.slug}
                href={localePath(locale, `/${rel!.slug}`)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-800 hover:border-indigo-500 hover:text-slate-950"
              >
                {rel!.h1}
                <ArrowRight className="h-3.5 w-3.5 text-indigo-600" />
              </Link>
            ))}
        </div>
      </section>
    </div>
  );
}
