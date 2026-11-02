// Single source of truth for SEO: site URL, business NAP (name / address /
// phone) and the structured data (JSON-LD) Google reads. Keep the NAP here
// identical to the Google Business Profile and every directory listing.

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://www.networkingtoursandtravels.com').replace(/\/$/, '');

export const BUSINESS = {
  name: 'Networking Tours & Travels',
  shortName: 'Networking Tours',
  tagline: 'Taxi Services Bangalore',
  phone: process.env.NEXT_PUBLIC_BUSINESS_PHONE || '+917975630631',
  email: process.env.NEXT_PUBLIC_BUSINESS_EMAIL || 'networkingtoursandtravels@gmail.com',
  address: {
    streetAddress: 'No 23 Saraipalya, Thanisandra Main Rd, Sinthan Nagar, Bharath Nagar, near Manyata Tech Park',
    addressLocality: 'Bengaluru',
    addressRegion: 'Karnataka',
    postalCode: '560077',
    addressCountry: 'IN',
  },
  geo: { latitude: 13.0547, longitude: 77.6309 },
  logo: '/images/logo.webp',
  // Add your real profile URLs here (Google Business Profile, Instagram,
  // Facebook, Justdial…). They're used as `sameAs` in structured data.
  sameAs: [],
};

export const DEFAULT_DESCRIPTION =
  'Book airport taxi, local cab rental, outstation cabs, one-way drops and tempo travellers in Bangalore. Verified drivers, transparent fares incl. GST, pay after your ride. Call 079756 30631.';

export function absoluteUrl(path = '/') {
  return `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`;
}

export function localBusinessJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': ['TaxiService', 'LocalBusiness'],
    '@id': `${SITE_URL}/#business`,
    name: BUSINESS.name,
    alternateName: BUSINESS.tagline,
    url: SITE_URL,
    logo: absoluteUrl(BUSINESS.logo),
    image: absoluteUrl(BUSINESS.logo),
    telephone: BUSINESS.phone,
    email: BUSINESS.email,
    priceRange: '₹₹',
    currenciesAccepted: 'INR',
    paymentAccepted: 'Cash, UPI, Credit Card, Debit Card, Net Banking',
    address: { '@type': 'PostalAddress', ...BUSINESS.address },
    geo: { '@type': 'GeoCoordinates', ...BUSINESS.geo },
    openingHoursSpecification: {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
      opens: '00:00',
      closes: '23:59',
    },
    areaServed: [
      { '@type': 'City', name: 'Bengaluru' },
      { '@type': 'State', name: 'Karnataka' },
    ],
    ...(BUSINESS.sameAs.length ? { sameAs: BUSINESS.sameAs } : {}),
  };
}

export function websiteJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${SITE_URL}/#website`,
    url: SITE_URL,
    name: BUSINESS.name,
    publisher: { '@id': `${SITE_URL}/#business` },
    inLanguage: 'en-IN',
  };
}

export function faqJsonLd(faqs) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };
}

export function breadcrumbJsonLd(items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: it.name,
      item: absoluteUrl(it.path),
    })),
  };
}

export function serviceJsonLd({ name, description, path, serviceType }) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name,
    description,
    serviceType,
    url: absoluteUrl(path),
    provider: { '@id': `${SITE_URL}/#business` },
    areaServed: { '@type': 'City', name: 'Bengaluru' },
  };
}
