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
    '/svg-to-stl',
    `SVG to STL Converter Online Free — Extrude 2D Logos to 3D | ${SITE_NAME}`,
    'Free online SVG to STL converter. Upload any .svg logo or vector icon, extrude thickness in mm, and download 3D-printable STL locally.'
  );
}

const SCHEMA = {
  '@context': 'https://schema.org',
  '@type': 'WebApplication',
  name: 'Free Online SVG to STL Converter',
  applicationCategory: 'UtilityApplication',
  operatingSystem: 'Web Browser',
  url: `${SITE_URL}/svg-to-stl`,
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
};

export default function SvgToStlLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <JsonLd data={SCHEMA} />
      {children}
    </>
  );
}
