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
  for (const loc of LOCALES) languages[loc] = absoluteLocaleUrl(loc, '/3d-print-calculator');
  languages['x-default'] = absoluteLocaleUrl('en', '/3d-print-calculator');

  return {
    title: `3D Print Cost & Filament Calculator Free Online | ${SITE_NAME}`,
    description:
      'Free 3D print calculator. Estimate filament weight from volume, electricity cost, machine depreciation, and selling price in seconds.',
    keywords: ['3d print calculator', '3d print cost calculator', 'filament cost calculator'],
    alternates: { canonical: absoluteLocaleUrl(locale, '/3d-print-calculator'), languages },
  };
}

export default function CalculatorLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
