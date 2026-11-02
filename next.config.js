/** @type {import('next').NextConfig} */

// Static images/icons rarely change, so let browsers and Vercel's CDN keep
// them for 30 days (and serve a stale copy while revalidating after that).
const LONG_CACHE = 'public, max-age=2592000, stale-while-revalidate=86400';

const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  compress: true,

  images: {
    // next/image serves AVIF where supported, otherwise WebP.
    formats: ['image/avif', 'image/webp'],
    // Card/thumbnail sizes actually used on the site — fewer variants to generate.
    imageSizes: [64, 128, 160, 256, 320],
    minimumCacheTTL: 60 * 60 * 24 * 30,
  },

  async headers() {
    return [
      { source: '/images/:path*', headers: [{ key: 'Cache-Control', value: LONG_CACHE }] },
      { source: '/icon-:size.png', headers: [{ key: 'Cache-Control', value: LONG_CACHE }] },
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        ],
      },
    ];
  },
};

module.exports = nextConfig;
