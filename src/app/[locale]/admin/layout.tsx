import React from 'react';
import type { Metadata } from 'next';
import { SITE_NAME } from '@/config/site';

export const metadata: Metadata = {
  title: `Admin | ${SITE_NAME}`,
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
