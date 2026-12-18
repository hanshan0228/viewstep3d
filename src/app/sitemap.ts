import type { MetadataRoute } from 'next';
import { LOCALES, absoluteLocaleUrl } from '@/config/site';
import { TOOLS } from '@/config/tools';
import { BLOG_POSTS } from '@/config/blog';

export default function sitemap(): MetadataRoute.Sitemap {
  const defaultLastMod = new Date('2026-12-18T00:00:00Z');
  const entries: MetadataRoute.Sitemap = [];

  const localizedPaths = [
    '/',
    '/ai/cad-ai',
    '/ai/image-to-3d',
    '/ai/ai-render',
    '/3d-print-calculator',
    '/lithophane-maker',
    '/svg-to-stl',
    '/pricing',
    ...TOOLS.map((t) => `/${t.slug}`),
  ];

  for (const path of localizedPaths) {
    const languages: Record<string, string> = {};
    for (const loc of LOCALES) {
      languages[loc] = absoluteLocaleUrl(loc, path);
    }
    languages['x-default'] = absoluteLocaleUrl('en', path);

    for (const loc of LOCALES) {
      entries.push({
        url: absoluteLocaleUrl(loc, path),
        lastModified: defaultLastMod,
        changeFrequency: path === '/' ? 'daily' : 'weekly',
        priority: path === '/' || path === '/step-viewer' ? 1.0 : 0.8,
        alternates: { languages },
      });
    }
  }

  // English-only editorial, support, and legal pages: emit single canonical URL without fake locale duplicates
  const englishOnlyStatic: { path: string; lastMod?: string; priority: number }[] = [
    { path: '/blog', priority: 0.7 },
    { path: '/contact', priority: 0.5 },
    { path: '/legal/privacy-policy', priority: 0.3 },
    { path: '/legal/terms-of-service', priority: 0.3 },
    { path: '/legal/acceptable-use-policy', priority: 0.3 },
    { path: '/legal/refund-policy', priority: 0.3 },
    ...BLOG_POSTS.map((p) => ({
      path: `/blog/${p.slug}`,
      lastMod: p.publishedAt,
      priority: 0.7,
    })),
  ];

  for (const item of englishOnlyStatic) {
    entries.push({
      url: absoluteLocaleUrl('en', item.path),
      lastModified: item.lastMod ? new Date(item.lastMod) : defaultLastMod,
      changeFrequency: 'monthly',
      priority: item.priority,
    });
  }

  return entries;
}
