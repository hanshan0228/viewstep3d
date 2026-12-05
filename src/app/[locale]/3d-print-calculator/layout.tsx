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
    '/3d-print-calculator',
    `3D Print Cost & Filament Calculator Free Online | ${SITE_NAME}`,
    'Free 3D print calculator. Estimate filament weight from volume, electricity cost, machine depreciation, and selling price in seconds.'
  );
}

export default function CalculatorLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
