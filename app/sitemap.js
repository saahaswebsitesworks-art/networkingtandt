import { SITE_URL } from '@/lib/site';
import { SERVICE_PAGES, ROUTE_PAGES } from '@/lib/seo-pages';

export default function sitemap() {
  const now = new Date();
  const entry = (path, priority, changeFrequency = 'monthly') => ({
    url: `${SITE_URL}${path}`,
    lastModified: now,
    changeFrequency,
    priority,
  });

  return [
    entry('/', 1.0, 'weekly'),
    ...SERVICE_PAGES.map((p) => entry(`/${p.slug}`, 0.9)),
    ...ROUTE_PAGES.map((p) => entry(`/${p.slug}`, 0.8)),
    entry('/fleet', 0.7),
    entry('/group-booking', 0.7),
    entry('/terms', 0.3, 'yearly'),
    entry('/privacy', 0.3, 'yearly'),
    entry('/cancellation-policy', 0.3, 'yearly'),
  ];
}
