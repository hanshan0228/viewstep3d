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
    '/ai/image-to-3d',
    `Image to 3D Model Free — 2D Image to 3D Print AI | ${SITE_NAME}`,
    'Free AI 2D image to 3D model generator. Convert any photo into a 3D print STL or textured GLB mesh in your browser.'
  );
}

const SCHEMA = {
  '@context': 'https://schema.org',
  '@type': 'WebApplication',
  name: 'Image to 3D AI Generator',
  applicationCategory: 'DesignApplication',
  operatingSystem: 'Web Browser',
  url: `${SITE_URL}/ai/image-to-3d`,
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
};

export default function ImageTo3dLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <JsonLd data={SCHEMA} />
      {children}
    </>
  );
}
