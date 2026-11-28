import type { MetadataRoute } from 'next';
import { LOCALES, absoluteLocaleUrl } from '@/config/site';
import { TOOLS } from '@/config/tools';
import { BLOG_POSTS } from '@/config/blog';

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const entries: MetadataRoute.Sitemap = [];

  const staticPaths = [
    '/',
    '/ai/cad-ai',
    '/ai/image-to-3d',
    '/ai/ai-render',
    '/3d-print-calculator',
    '/lithophane-maker',
    '/svg-to-stl',
    '/pricing',
    '/blog',
    '/contact',
    '/legal/privacy-policy',
    '/legal/terms-of-service',
    '/legal/acceptable-use-policy',
    '/legal/refund-policy',
    ...TOOLS.map((t) => `/${t.slug}`),
    ...BLOG_POSTS.map((p) => `/blog/${p.slug}`),
  ];

  for (const path of staticPaths) {
    const languages: Record<string, string> = {};
    for (const loc of LOCALES) {
      languages[loc] = absoluteLocaleUrl(loc, path);
    }
    languages['x-default'] = absoluteLocaleUrl('en', path);

    for (const loc of LOCALES) {
      entries.push({
        url: absoluteLocaleUrl(loc, path),
        lastModified: now,
        changeFrequency: path === '/' ? 'daily' : 'weekly',
        priority: path === '/' || path === '/step-viewer' ? 1.0 : 0.8,
        alternates: { languages },
      });
    }
  }

  return entries;
}
