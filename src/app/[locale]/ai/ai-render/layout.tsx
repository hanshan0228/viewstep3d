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
    '/ai/ai-render',
    `AI CAD Studio Render — Photorealistic 3D Product Renders | ${SITE_NAME}`,
    'Turn CAD screenshots and STEP models into 4K studio-lit product photography with AI materials and lighting presets.'
  );
}

export default function AiRenderLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
