import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { BLOG_POSTS, getBlogPost } from '@/config/blog';
import { LOCALES, SITE_NAME, SITE_URL, absoluteLocaleUrl, localePath, type Locale } from '@/config/site';
import { JsonLd } from '@/components/seo/JsonLd';

export function generateStaticParams() {
  const params: { locale: string; slug: string }[] = [];
  for (const locale of LOCALES) {
    for (const post of BLOG_POSTS) {
      params.push({ locale, slug: post.slug });
    }
  }
  return params;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = (await params) as { locale: Locale; slug: string };
  const post = getBlogPost(slug);
  if (!post) return {};
  return {
    title: `${post.title} | ViewStep3D`,
    description: post.description,
    alternates: {
      canonical: absoluteLocaleUrl(locale, `/blog/${slug}`),
    },
  };
}

const BLOG_CTA_COPY: Record<Locale, { title: string; subtitle: string; cta: string }> = {
  en: {
    title: 'Try Opening Your STEP / STP File Right Now',
    subtitle:
      '100% browser-based Open CASCADE WebAssembly viewer—zero uploads, instant STL/OBJ/GLB conversion.',
    cta: 'Open Free STEP Viewer →',
  },
  de: {
    title: 'STEP- / STP-Datei jetzt direkt im Browser öffnen',
    subtitle:
      '100% lokaler Open CASCADE WebAssembly Viewer — kein Upload, sofortige Konvertierung nach STL/OBJ/GLB.',
    cta: 'Kostenlosen STEP Viewer öffnen →',
  },
  ja: {
    title: '今すぐブラウザでSTEP / STPファイルを開いてみる',
    subtitle:
      'Open CASCADE WebAssemblyによる100%ローカル処理。アップロード不要でSTL/OBJ/GLBへ即変換。',
    cta: '無料STEPビューアを開く →',
  },
  zh: {
    title: '立即在浏览器免费打开您的 STEP / STP 图纸',
    subtitle:
      '基于 Open CASCADE WebAssembly 纯本地运行，图纸不上传服务器，支持秒转 STL/OBJ/GLB。',
    cta: '打开免费 STEP 查看器 →',
  },
  es: {
    title: 'Prueba abrir tu archivo STEP / STP ahora mismo',
    subtitle:
      'Visor 100% local en tu navegador con Open CASCADE WebAssembly — sin subidas, conversión instantánea a STL/OBJ/GLB.',
    cta: 'Abrir Visor STEP Gratis →',
  },
  fr: {
    title: 'Essayez d’ouvrir votre fichier STEP / STP dès maintenant',
    subtitle:
      'Visionneuse 100% locale via Open CASCADE WebAssembly — sans téléversement, export STL/OBJ/GLB instantané.',
    cta: 'Ouvrir la Visionneuse STEP →',
  },
};

export default async function BlogArticlePage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = (await params) as { locale: Locale; slug: string };
  const post = getBlogPost(slug);
  if (!post) notFound();
  const ctaCopy = BLOG_CTA_COPY[locale] || BLOG_CTA_COPY.en;

  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.description,
    datePublished: post.publishedAt,
    author: { '@type': 'Organization', name: SITE_NAME, url: SITE_URL },
    publisher: { '@type': 'Organization', name: SITE_NAME, url: SITE_URL },
    mainEntityOfPage: absoluteLocaleUrl(locale, `/blog/${slug}`),
  };

  return (
    <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <JsonLd data={articleSchema} />
      <div className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
        {post.category} · {post.publishedAt} · {post.readTime}
      </div>
      <h1 className="mt-3 text-3xl font-bold text-slate-900 sm:text-4xl">
        {post.title}
      </h1>
      <p className="mt-4 text-base text-slate-600">{post.description}</p>

      <div className="mt-8 space-y-8">
        {post.sections.map((sec, idx) => (
          <section key={idx}>
            <h2 className="text-xl font-bold text-slate-900">{sec.heading}</h2>
            <div className="mt-3 space-y-3 text-sm leading-relaxed text-slate-700">
              {sec.body.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          </section>
        ))}
      </div>

      <div className="mt-12 rounded-2xl border border-indigo-500/40 bg-indigo-50/70 p-6">
        <p className="text-base font-semibold text-slate-900">{ctaCopy.title}</p>
        <p className="mt-1 text-sm text-slate-600">{ctaCopy.subtitle}</p>
        <Link
          href={localePath(locale, '/step-viewer')}
          className="mt-4 inline-block rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500"
        >
          {ctaCopy.cta}
        </Link>
      </div>
    </article>
  );
}
