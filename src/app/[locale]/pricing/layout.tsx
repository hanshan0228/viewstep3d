import React from 'react';
import type { Metadata } from 'next';
import { SITE_NAME, buildEnglishOnlyMetadata, type Locale } from '@/config/site';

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

export default function PricingLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
