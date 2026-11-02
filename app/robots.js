import { SITE_URL } from '@/lib/site';

export default function robots() {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        // Private / transactional pages — no search value, keep them out.
        disallow: ['/admin', '/api/', '/booking', '/select-cars', '/my-bookings'],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
