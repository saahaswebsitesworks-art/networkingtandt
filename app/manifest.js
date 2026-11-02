import { BUSINESS, DEFAULT_DESCRIPTION } from '@/lib/site';

export default function manifest() {
  return {
    name: BUSINESS.name,
    short_name: BUSINESS.shortName,
    description: DEFAULT_DESCRIPTION,
    start_url: '/',
    display: 'standalone',
    background_color: '#F5F3EC',
    theme_color: '#14432B',
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
  };
}
