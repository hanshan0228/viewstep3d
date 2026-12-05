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
  for (const loc of LOCALES) languages[loc] = absoluteLocaleUrl(loc, '/pricing');
  languages['x-default'] = absoluteLocaleUrl('en', '/pricing');

  return {
    title: `Pricing — Free Online STEP Viewer & AI 3D Credits | ${SITE_NAME}`,
    description:
      'Local STEP, STP, STL, OBJ, and GLB viewing and format conversion are 100% free forever. Flexible pay-as-you-go AI 3D packs and Pro studio plans.',
    alternates: { canonical: absoluteLocaleUrl(locale, '/pricing'), languages },
  };
}

export default function PricingLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
