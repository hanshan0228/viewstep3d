import type { Metadata } from 'next';
import { GoogleAnalytics } from '@/components/analytics/GoogleAnalytics';
import './globals.css';

export const metadata: Metadata = {
  title: 'ViewStep3D — Online STEP/STP 3D Viewer & AI 3D Studio',
  description:
    'Free browser-based STEP, STP, STL, OBJ, and GLB 3D CAD viewer & converter running locally via Open CASCADE WebAssembly.',
  verification: {
    other: {
      'msvalidate.01': 'AF4B4C558DAEBD8988667884454ECDB6',
    },
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased">
        <GoogleAnalytics />
        {children}
      </body>
    </html>
  );
}
