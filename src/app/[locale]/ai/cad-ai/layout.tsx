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
    '/ai/cad-ai',
    `Parametric CAD AI Generator — Text to Millimeter STL | ${SITE_NAME}`,
    'Generate millimeter-accurate parametric 3D CAD parts from text. Tune live dimension sliders and export printable STL meshes.'
  );
}

export default function CadAiLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
