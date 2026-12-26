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
    '/lithophane-maker',
    `Free Online Lithophane Maker — Photo to 3D Print STL | ${SITE_NAME}`,
    'Turn any PNG or JPG photo into a 3D-printable lithophane STL locally in your browser. Adjust thickness in mm and download instantly.'
  );
}

const SCHEMA = {
  '@context': 'https://schema.org',
  '@type': 'WebApplication',
  name: 'Free Online Lithophane Maker',
  applicationCategory: 'UtilityApplication',
  operatingSystem: 'Web Browser',
  url: `${SITE_URL}/lithophane-maker`,
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
};

export default function LithophaneLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <JsonLd data={SCHEMA} />
      {children}
    </>
  );
}
