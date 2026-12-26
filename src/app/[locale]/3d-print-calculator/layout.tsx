import React from 'react';
import type { Metadata } from 'next';
import { SITE_NAME, SITE_URL, buildEnglishOnlyMetadata, type Locale } from '@/config/site';
import { JsonLd } from '@/components/seo/JsonLd';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = (await params) as { locale: Locale };
  return buildEnglishOnlyMetadata(
    locale,
    '/3d-print-calculator',
    `3D Print Cost & Filament Calculator Free Online | ${SITE_NAME}`,
    'Free 3D print calculator. Estimate filament weight from volume, electricity cost, machine depreciation, and selling price in seconds.'
  );
}

const SCHEMA = {
  '@context': 'https://schema.org',
  '@type': 'WebApplication',
  name: '3D Print Cost & Filament Calculator',
  applicationCategory: 'UtilityApplication',
  operatingSystem: 'Web Browser',
  url: `${SITE_URL}/3d-print-calculator`,
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
};

export default function CalculatorLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <JsonLd data={SCHEMA} />
      {children}
    </>
  );
}
