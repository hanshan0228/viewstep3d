import type { MetadataRoute } from 'next';
import { LOCALES, absoluteLocaleUrl } from '@/config/site';
import { TOOLS } from '@/config/tools';
import { BLOG_POSTS } from '@/config/blog';

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const entries: MetadataRoute.Sitemap = [];

  // Pages with genuine 6-locale localization
  const localizedPaths = ['/', '/pricing', ...TOOLS.map((t) => `/${t.slug}`)];

  for (const path of localizedPaths) {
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

  // English-only high-value tools, AI pages & guides (avoid submitting untranslated duplicates)
  const englishOnlyPaths = [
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
