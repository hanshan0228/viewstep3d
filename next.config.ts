import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  images: {
    unoptimized: true,
  },
  headers: async () => [
    {
      source: '/wasm/:path*',
      headers: [
        {
          key: 'Cache-Control',
          value: 'public, max-age=31536000, immutable',
        },
      ],
    },
    {
      source: '/:locale(en|zh|de|ja|es|fr)',
      headers: [
        {
          key: 'Cache-Control',
          value: 'public, max-age=300, s-maxage=86400, stale-while-revalidate=604800',
        },
      ],
    },
    {
      source: '/:locale(en|zh|de|ja|es|fr)/:slug((?!admin|dashboard|login).*)',
      headers: [
        {
          key: 'Cache-Control',
          value: 'public, max-age=300, s-maxage=86400, stale-while-revalidate=604800',
        },
      ],
    },
  ],
};

export default nextConfig;
