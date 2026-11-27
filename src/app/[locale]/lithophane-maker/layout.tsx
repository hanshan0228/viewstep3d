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
  for (const loc of LOCALES) languages[loc] = absoluteLocaleUrl(loc, '/lithophane-maker');
  languages['x-default'] = absoluteLocaleUrl('en', '/lithophane-maker');

  return {
    title: `Free Online Lithophane Maker — Photo to 3D Print STL | ${SITE_NAME}`,
    description:
      'Turn any PNG or JPG photo into a 3D-printable lithophane STL locally in your browser. Adjust thickness in mm and download instantly.',
    keywords: ['lithophane maker', 'image to lithophane', 'photo to 3d print stl', '3d lithophane generator'],
    alternates: { canonical: absoluteLocaleUrl(locale, '/lithophane-maker'), languages },
  };
}

export default function LithophaneLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
