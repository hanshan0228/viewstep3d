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
    '/lithophane-maker',
    `Free Online Lithophane Maker — Photo to 3D Print STL | ${SITE_NAME}`,
    'Turn any PNG or JPG photo into a 3D-printable lithophane STL locally in your browser. Adjust thickness in mm and download instantly.'
  );
}

export default function LithophaneLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
