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
    '/ai/cad-ai',
    `Parametric CAD AI Generator — Text to Millimeter STL | ${SITE_NAME}`,
    'Generate millimeter-accurate parametric 3D CAD parts from text. Tune live dimension sliders and export printable STL meshes.'
  );
}

const SCHEMA = {
  '@context': 'https://schema.org',
  '@type': 'WebApplication',
  name: 'Parametric CAD AI Generator',
  applicationCategory: 'DesignApplication',
  operatingSystem: 'Web Browser',
  url: `${SITE_URL}/ai/cad-ai`,
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
};

export default function CadAiLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <JsonLd data={SCHEMA} />
      {children}
    </>
  );
}
