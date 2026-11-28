import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL('https://viewstep3d.com'),
  title: 'ViewStep3D — Online STEP/STP 3D Viewer & AI 3D Studio',
  description:
    'Free browser-based STEP, STP, STL, OBJ, and GLB 3D CAD viewer & converter running locally via Open CASCADE WebAssembly.',
  openGraph: {
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'ViewStep3D — Free Online STEP, STP & CAD 3D Viewer',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    images: ['/og-image.png'],
  },
  icons: {
    icon: [
      { url: '/icon.svg', type: 'image/svg+xml' },
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/icon-192.png', type: 'image/png', sizes: '192x192' },
    ],
    apple: '/apple-touch-icon.png',
  },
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
        {children}
      </body>
    </html>
  );
}
