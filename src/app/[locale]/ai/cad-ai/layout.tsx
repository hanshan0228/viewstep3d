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
  for (const loc of LOCALES) languages[loc] = absoluteLocaleUrl(loc, '/ai/cad-ai');
  languages['x-default'] = absoluteLocaleUrl('en', '/ai/cad-ai');

  return {
    title: `Parametric CAD AI Generator — Text to Millimeter STL | ${SITE_NAME}`,
    description:
      'Generate millimeter-accurate parametric 3D CAD parts from text. Tune live dimension sliders and export printable STL meshes.',
    keywords: ['cad ai', 'text to cad', 'parametric 3d ai', 'ai stl generator'],
    alternates: { canonical: absoluteLocaleUrl(locale, '/ai/cad-ai'), languages },
  };
}

export default function CadAiLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
