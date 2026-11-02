import Script from 'next/script';
import { Space_Grotesk, Inter } from 'next/font/google';
import './globals.css';
import FloatingContact from '@/components/FloatingContact';
import JsonLd from '@/components/JsonLd';
import { SITE_URL, BUSINESS, DEFAULT_DESCRIPTION, localBusinessJsonLd, websiteJsonLd } from '@/lib/site';

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-display',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-body',
  display: 'swap',
});

const DEFAULT_TITLE = 'Taxi Service in Bangalore | Airport Cab, Outstation & Local Taxi — Networking Tours & Travels';

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: DEFAULT_TITLE,
    template: '%s | Networking Tours & Travels',
  },
  description: DEFAULT_DESCRIPTION,
  applicationName: BUSINESS.name,
  keywords: [
    'taxi service in Bangalore',
    'cab booking Bangalore',
    'airport taxi Bangalore',
    'Bangalore airport cab',
    'outstation cabs Bangalore',
    'one way taxi Bangalore',
    'local taxi Bangalore',
    'tempo traveller on rent Bangalore',
    'mini bus on rent Bangalore',
    'Innova Crysta for rent Bangalore',
    'taxi near Manyata Tech Park',
    'cab service Thanisandra',
  ],
  authors: [{ name: BUSINESS.name }],
  creator: BUSINESS.name,
  publisher: BUSINESS.name,
  category: 'travel',
  alternates: { canonical: '/' },
  formatDetection: { telephone: true, email: true, address: true },
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    siteName: BUSINESS.name,
    url: '/',
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
  },
  twitter: {
    card: 'summary_large_image',
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1, 'max-video-preview': -1 },
  },
  // Paste the verification codes from Google Search Console / Bing Webmaster
  // Tools into these env vars on Vercel (meta-tag method).
  verification: {
    ...(process.env.GOOGLE_SITE_VERIFICATION ? { google: process.env.GOOGLE_SITE_VERIFICATION } : {}),
    ...(process.env.BING_SITE_VERIFICATION ? { other: { 'msvalidate.01': process.env.BING_SITE_VERIFICATION } } : {}),
  },
};

export const viewport = {
  themeColor: '#14432B',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }) {
  return (
    <html lang="en-IN" className={`${spaceGrotesk.variable} ${inter.variable}`}>
      <head>
        <link rel="preconnect" href="https://www.googletagmanager.com" />
      </head>
      <body className="font-body antialiased">
        <JsonLd data={[localBusinessJsonLd(), websiteJsonLd()]} />
        {/* Google tag (gtag.js) — Google Ads conversion tracking */}
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-2ZVPM1XYD7"
          strategy="afterInteractive"
        />
        <Script id="google-tag-init" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-2ZVPM1XYD7');
            gtag('config', 'AW-18042899918');
          `}
        </Script>

        {children}
        <FloatingContact />
      </body>
    </html>
  );
}