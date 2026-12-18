import type { Metadata } from 'next';
import { LOCALES, SITE_NAME, absoluteLocaleUrl, type Locale } from '@/config/site';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = (await params) as { locale: Locale };
  const languages: Record<string, string> = {};
  for (const loc of LOCALES) {
    languages[loc] = absoluteLocaleUrl(loc, '/pricing');
  }
  languages['x-default'] = absoluteLocaleUrl('en', '/pricing');
  return {
    title: `Pricing | ${SITE_NAME}`,
    description:
      'Local STEP/STP viewing and conversion is 100% free forever. Flexible credit packs and Pro plans for AI 3D generation and studio rendering.',
    alternates: {
      canonical: absoluteLocaleUrl(locale, '/pricing'),
      languages,
    },
  };
}

export default function PricingLayout({ children }: { children: React.ReactNode }) {
  return children;
}
