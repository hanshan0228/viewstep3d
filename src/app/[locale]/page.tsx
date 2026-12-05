import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ShieldCheck, Cpu, Layers, Sparkles, ArrowRight } from 'lucide-react';
import {
  LOCALES,
  SITE_NAME,
  SITE_URL,
  absoluteLocaleUrl,
  localePath,
  type Locale,
} from '@/config/site';
import { getDictionary } from '@/config/i18n';
import { TOOLS } from '@/config/tools';
import { LazyModelViewer } from '@/components/viewer/LazyModelViewer';
import { JsonLd } from '@/components/seo/JsonLd';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = (await params) as { locale: Locale };
  const dict = getDictionary(locale);
  const languages: Record<string, string> = {};
  for (const loc of LOCALES) {
    languages[loc] = absoluteLocaleUrl(loc, '/');
  }
  languages['x-default'] = absoluteLocaleUrl('en', '/');

  return {
    title: `${dict.hero.title} | ${SITE_NAME}`,
    description: dict.hero.subtitle,
    alternates: {
      canonical: absoluteLocaleUrl(locale, '/'),
      languages,
    },
    openGraph: {
      title: dict.hero.title,
      description: dict.hero.subtitle,
      url: absoluteLocaleUrl(locale, '/'),
      siteName: SITE_NAME,
      type: 'website',
    },
  };
}

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = (await params) as { locale: Locale };
  const dict = getDictionary(locale);

  const schemas = [
    {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: SITE_NAME,
      url: SITE_URL,
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: dict.hero.title,
      applicationCategory: 'DesignApplication',
      operatingSystem: 'Web Browser',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      description: dict.hero.subtitle,
      url: absoluteLocaleUrl(locale, '/'),
    },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <JsonLd data={schemas} />

      {/* Hero */}
      <section className="mx-auto max-w-3xl text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3 py-1 text-xs font-medium text-indigo-700">
          <ShieldCheck className="h-3.5 w-3.5" />
          {dict.hero.badge}
        </div>
        <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-5xl">
          {dict.hero.title}
        </h1>
        <p className="mt-4 text-base text-slate-600 sm:text-lg">
          {dict.hero.subtitle}
        </p>
      </section>

      {/* Interactive Viewer */}
      <section className="mt-8">
        <LazyModelViewer locale={locale} dict={dict} />
      </section>

      {/* Value Props */}
      <section className="mt-16 grid gap-6 md:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <ShieldCheck className="h-6 w-6 text-emerald-600" />
          <h2 className="mt-3 text-lg font-semibold text-slate-900">
            Zero-Upload CAD Privacy
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Powered by Open CASCADE compiled to WebAssembly. Your proprietary .step and .stp drawings stay inside your browser tab.
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <Cpu className="h-6 w-6 text-indigo-600" />
          <h2 className="mt-3 text-lg font-semibold text-slate-900">
            Instant Format Conversion
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Tessellate B-Rep STEP assemblies into 3D-printable STL, Wavefront OBJ, or web-ready GLB directly on your device.
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <Sparkles className="h-6 w-6 text-violet-400" />
          <h2 className="mt-3 text-lg font-semibold text-slate-900">
            AI 3D &amp; Studio Rendering
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Turn 2D photos into printable STL meshes or transform plain CAD viewports into studio-lit product renders in seconds.
          </p>
        </div>
      </section>

      {/* pSEO Tools Grid */}
      <section className="mt-16">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-2xl font-bold text-slate-900">
            <Layers className="h-5 w-5 text-indigo-600" />
            {dict.sections.relatedTitle}
          </h2>
        </div>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {TOOLS.map((tool) => (
            <Link
              key={tool.slug}
              href={localePath(locale, `/${tool.slug}`)}
              className="group rounded-xl border border-slate-200 bg-white p-4 transition hover:border-indigo-500/60 hover:bg-white"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
                  {tool.mode}
                </span>
                <ArrowRight className="h-4 w-4 text-zinc-600 transition group-hover:translate-x-0.5 group-hover:text-indigo-600" />
              </div>
              <h3 className="mt-2 text-sm font-semibold text-slate-900">
                {tool.h1}
              </h3>
              <p className="mt-1 line-clamp-2 text-xs text-slate-600">
                {tool.description}
              </p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
