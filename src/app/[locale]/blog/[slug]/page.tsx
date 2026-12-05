import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { BLOG_POSTS, getBlogPost } from '@/config/blog';
import {
  LOCALES,
  SITE_NAME,
  SITE_URL,
  absoluteLocaleUrl,
  buildEnglishOnlyMetadata,
  localePath,
  type Locale,
} from '@/config/site';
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
  return buildEnglishOnlyMetadata(
    locale,
    `/blog/${slug}`,
    `${post.title} | ${SITE_NAME}`,
    post.description
  );
}

export default async function BlogArticlePage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = (await params) as { locale: Locale; slug: string };
  const post = getBlogPost(slug);
  if (!post) notFound();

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

        {post.table && (
          <section>
            <h2 className="text-xl font-bold text-slate-900">{post.table.title}</h2>
            <div className="mt-3 overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-white text-xs uppercase text-slate-600">
                  <tr>
                    {post.table.headers.map((h) => (
                      <th key={h} className="px-4 py-3">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-slate-50 text-slate-700">
                  {post.table.rows.map((row) => (
                    <tr key={row[0]}>
                      {row.map((cell, ci) => (
                        <td
                          key={ci}
                          className={
                            ci === 0 ? 'px-4 py-3 font-medium text-slate-900' : 'px-4 py-3'
                          }
                        >
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </div>

      <div className="mt-12 rounded-2xl border border-indigo-500/40 bg-indigo-50/70 p-6">
        <p className="text-base font-semibold text-slate-900">
          {post.ctaTitle || 'Try Opening Your STEP / STP File Right Now'}
        </p>
        <p className="mt-1 text-sm text-slate-600">
          {post.ctaDescription ||
            '100% browser-based Open CASCADE WebAssembly viewer—zero uploads, instant STL/OBJ/GLB conversion.'}
        </p>
        <Link
          href={localePath(locale, post.ctaHref || '/step-viewer')}
          className="mt-4 inline-block rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500"
        >
          {post.ctaLabel || 'Open Free STEP Viewer →'}
        </Link>
      </div>
    </article>
  );
}
