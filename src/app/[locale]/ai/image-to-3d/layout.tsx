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
  for (const loc of LOCALES) languages[loc] = absoluteLocaleUrl(loc, '/ai/image-to-3d');
  languages['x-default'] = absoluteLocaleUrl('en', '/ai/image-to-3d');

  return {
    title: `Image to 3D Model Free — AI 3D Model Generator | ${SITE_NAME}`,
    description:
      'Free AI 3D model generator & 2D image to 3D converter. Turn any photo into a 3D printable STL or textured GLB mesh in your browser.',
    keywords: [
      'image to 3d',
      'image to 3d model',
      'image to 3d model free',
      'ai 3d model generator',
      'ai 3d model generator free',
      '2d image to 3d model',
      'image to 3d print',
      'image to 3d ai',
    ],
    alternates: { canonical: absoluteLocaleUrl(locale, '/ai/image-to-3d'), languages },
  };
}

export default function ImageTo3dLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
