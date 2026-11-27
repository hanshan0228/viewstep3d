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
  for (const loc of LOCALES) languages[loc] = absoluteLocaleUrl(loc, '/svg-to-stl');
  languages['x-default'] = absoluteLocaleUrl('en', '/svg-to-stl');

  return {
    title: `SVG to STL Converter Online Free — Extrude 2D Logos to 3D | ${SITE_NAME}`,
    description:
      'Free online SVG to STL converter. Upload any .svg logo or vector icon, extrude thickness in mm, and download 3D-printable STL locally.',
    keywords: ['svg to stl', 'svg to stl converter', 'convert svg to stl', '2d svg to 3d stl'],
    alternates: { canonical: absoluteLocaleUrl(locale, '/svg-to-stl'), languages },
  };
}

export default function SvgToStlLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
