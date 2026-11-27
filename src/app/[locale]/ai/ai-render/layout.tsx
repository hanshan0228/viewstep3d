import React from 'react';
import type { Metadata } from 'next';
import { LOCALES, SITE_NAME, absoluteLocaleUrl, type Locale } from '@/config/site';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = (await params) as { locale: Locale };
  const languages: Record<string, string> = {};
  for (const loc of LOCALES) languages[loc] = absoluteLocaleUrl(loc, '/ai/ai-render');
  languages['x-default'] = absoluteLocaleUrl('en', '/ai/ai-render');

  return {
    title: `AI CAD Studio Render — Photorealistic 3D Product Renders | ${SITE_NAME}`,
    description:
      'Turn CAD screenshots and STEP models into 4K studio-lit product photography with AI materials and lighting presets.',
    keywords: ['ai cad render', '3d model ai rendering', 'step file photorealistic render'],
    alternates: { canonical: absoluteLocaleUrl(locale, '/ai/ai-render'), languages },
  };
}

export default function AiRenderLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
