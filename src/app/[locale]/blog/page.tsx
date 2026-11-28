import React from 'react';
import Link from 'next/link';
import { BLOG_POSTS } from '@/config/blog';
import { localePath, type Locale } from '@/config/site';

const BLOG_INDEX_COPY: Record<Locale, { heading: string; subheading: string }> = {
  en: {
    heading: 'CAD, STEP & 3D Printing Engineering Guides',
    subheading:
      'Practical tutorials on ISO 10303 STEP standards, mesh conversion, and browser WebAssembly CAD workflows.',
  },
  de: {
    heading: 'CAD-, STEP- & 3D-Druck-Ratgeber',
    subheading:
      'Praxisnahe Anleitungen zu ISO 10303 STEP-Dateien, STL-Konvertierung und lokalen Browser-CAD-Workflows.',
  },
  ja: {
    heading: 'CAD・STEP・3Dプリント技術ガイド',
    subheading:
      'ISO 10303 STEP規格、メッシュ変換、ブラウザ完結WebAssembly CADワークフローの実践チュートリアル。',
  },
  zh: {
    heading: 'CAD、STEP 与 3D 打印工程指南',
    subheading:
      '关于 ISO 10303 STEP 标准、网格格式转换与浏览器本地 WebAssembly CAD 工作流的实用教程。',
  },
  es: {
    heading: 'Guías de Ingeniería CAD, STEP e Impresión 3D',
    subheading:
      'Tutoriales prácticos sobre archivos STEP ISO 10303, conversión de mallas y flujos CAD en el navegador.',
  },
  fr: {
    heading: 'Guides d’Ingénierie CAO, STEP & Impression 3D',
    subheading:
      'Tutoriels pratiques sur les fichiers STEP ISO 10303, la conversion de maillages et la CAO WebAssembly.',
  },
};

export default async function BlogIndexPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = (await params) as { locale: Locale };
  const copy = BLOG_INDEX_COPY[locale] || BLOG_INDEX_COPY.en;

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-bold text-slate-900">{copy.heading}</h1>
      <p className="mt-2 text-sm text-slate-600">{copy.subheading}</p>

      <div className="mt-8 grid gap-6 md:grid-cols-3">
        {BLOG_POSTS.map((post) => (
          <Link
            key={post.slug}
            href={localePath(locale, `/blog/${post.slug}`)}
            className="rounded-2xl border border-slate-200 bg-white p-6 transition hover:border-indigo-500/60"
          >
            <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
              {post.category} · {post.readTime}
            </span>
            <h2 className="mt-2 text-lg font-semibold text-slate-900">
              {post.title}
            </h2>
            <p className="mt-2 text-sm text-slate-600">{post.description}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
