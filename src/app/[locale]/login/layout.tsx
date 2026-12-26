import React from 'react';
import type { Metadata } from 'next';
import { SITE_NAME, absoluteLocaleUrl } from '@/config/site';

export const metadata: Metadata = {
  title: `Sign In | ${SITE_NAME}`,
  description:
    'Sign in or create a free ViewStep3D account to manage your AI 3D credits, Pro plan, and CAD studio jobs.',
  alternates: { canonical: absoluteLocaleUrl('en', '/login') },
  robots: { index: false, follow: false },
};

export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
