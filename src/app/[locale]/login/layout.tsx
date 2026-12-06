import React from 'react';
import type { Metadata } from 'next';
import { LOCALES, SITE_NAME, absoluteLocaleUrl, type Locale } from '@/config/site';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = (await params) as { locale: Locale };
  const languages: Record<string, string> = {};
  for (const loc of LOCALES) languages[loc] = absoluteLocaleUrl(loc, '/login');
  languages['x-default'] = absoluteLocaleUrl('en', '/login');

  return {
    title: `Sign In | ${SITE_NAME}`,
    description:
      'Sign in or create a free ViewStep3D account to manage your AI 3D credits, Pro plan, and CAD studio jobs.',
    alternates: { canonical: absoluteLocaleUrl(locale, '/login'), languages },
  };
}

export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
