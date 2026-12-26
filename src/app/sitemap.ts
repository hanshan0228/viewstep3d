import type { MetadataRoute } from 'next';
import { LOCALES, absoluteLocaleUrl } from '@/config/site';
import { TOOLS } from '@/config/tools';
import { BLOG_POSTS } from '@/config/blog';

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const entries: MetadataRoute.Sitemap = [];

  // Only the homepage has bespoke 6-locale marketing copy; emit reciprocal hreflang for it.
  const homeLanguages: Record<string, string> = {};
  for (const loc of LOCALES) {
    homeLanguages[loc] = absoluteLocaleUrl(loc, '/');
  }
  homeLanguages['x-default'] = absoluteLocaleUrl('en', '/');

  for (const loc of LOCALES) {
    entries.push({
      url: absoluteLocaleUrl(loc, '/'),
      lastModified: now,
      changeFrequency: 'daily',
      priority: loc === 'en' ? 1.0 : 0.9,
      alternates: { languages: homeLanguages },
    });
  }

  // Canonical English tool pages (non-English tool routes are noindex + canonical to en)
  for (const tool of TOOLS) {
    entries.push({
      url: absoluteLocaleUrl('en', `/${tool.slug}`),
      lastModified: now,
      changeFrequency: 'weekly',
      priority: tool.slug === 'step-viewer' || tool.slug === 'step-to-stl' ? 1.0 : 0.85,
    });
  }

  // English-only high-value utilities, AI pages, pricing & engineering guides
  const englishOnlyPaths = [
    '/pricing',
    '/svg-to-stl',
    '/lithophane-maker',
    '/3d-print-calculator',
    '/ai/cad-ai',
    '/ai/image-to-3d',
    '/ai/ai-render',
    '/blog',
    ...BLOG_POSTS.map((p) => `/blog/${p.slug}`),
  ];

  for (const path of englishOnlyPaths) {
    entries.push({
      url: absoluteLocaleUrl('en', path),
      lastModified: now,
      changeFrequency: 'weekly',
      priority: path.startsWith('/blog/') ? 0.7 : 0.9,
    });
  }

  return entries;
}
