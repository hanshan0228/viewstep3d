import React from 'react';
import type { Metadata } from 'next';
import { SITE_NAME } from '@/config/site';

export const metadata: Metadata = {
  title: `Dashboard | ${SITE_NAME}`,
  robots: { index: false, follow: false },
};

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
