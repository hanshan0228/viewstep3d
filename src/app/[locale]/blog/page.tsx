import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { BLOG_POSTS } from '@/config/blog';
import { SITE_NAME, buildEnglishOnlyMetadata, localePath, type Locale } from '@/config/site';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = (await params) as { locale: Locale };
  return buildEnglishOnlyMetadata(
    locale,
    '/blog',
    `CAD, STEP & 3D Printing Engineering Guides | ${SITE_NAME}`,
    'Practical engineering tutorials on ISO 10303 STEP AP203/AP214/AP242 standards, 3MF vs. STL slicing, and browser WebAssembly CAD workflows.'
  );
}

export default async function BlogIndexPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = (await params) as { locale: Locale };

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-bold text-slate-900">
        CAD, STEP &amp; 3D Printing Engineering Guides
      </h1>
      <p className="mt-2 text-sm text-slate-600">
        Practical tutorials on ISO 10303 STEP standards, mesh conversion, and browser WebAssembly CAD workflows.
      </p>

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
