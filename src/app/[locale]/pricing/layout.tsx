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
    '/pricing',
    `Pricing — Free Online STEP Viewer & AI 3D Credits | ${SITE_NAME}`,
    'Local STEP, STP, STL, OBJ, and GLB viewing and format conversion are 100% free forever. Flexible pay-as-you-go AI 3D packs and Pro studio plans.'
  );
}

const PRICING_SCHEMA = {
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
  name: SITE_NAME,
  applicationCategory: 'DesignApplication',
  operatingSystem: 'Web Browser',
  url: `${SITE_URL}/pricing`,
  offers: [
    { '@type': 'Offer', name: 'Free CAD Tools', price: '0', priceCurrency: 'USD' },
    { '@type': 'Offer', name: 'Starter Pack (50 Credits)', price: '4.90', priceCurrency: 'USD' },
    { '@type': 'Offer', name: 'Pro Studio Monthly', price: '14.90', priceCurrency: 'USD' },
    { '@type': 'Offer', name: 'Studio Annual', price: '118.80', priceCurrency: 'USD' },
  ],
};

export default function PricingLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <JsonLd data={PRICING_SCHEMA} />
      {children}
    </>
  );
}
