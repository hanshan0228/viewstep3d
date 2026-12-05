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
    '/svg-to-stl',
    `SVG to STL Converter Online Free — Extrude 2D Logos to 3D | ${SITE_NAME}`,
    'Free online SVG to STL converter. Upload any .svg logo or vector icon, extrude thickness in mm, and download 3D-printable STL locally.'
  );
}

export default function SvgToStlLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
