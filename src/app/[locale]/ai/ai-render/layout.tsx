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
    '/ai/ai-render',
    `AI CAD Studio Render — Photorealistic 3D Product Renders | ${SITE_NAME}`,
    'Turn CAD screenshots and STEP models into 4K studio-lit product photography with AI materials and lighting presets.'
  );
}

const SCHEMA = {
  '@context': 'https://schema.org',
  '@type': 'WebApplication',
  name: 'AI CAD Studio Render',
  applicationCategory: 'DesignApplication',
  operatingSystem: 'Web Browser',
  url: `${SITE_URL}/ai/ai-render`,
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
};

export default function AiRenderLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <JsonLd data={SCHEMA} />
      {children}
    </>
  );
}
