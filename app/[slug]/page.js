import Image from 'next/image';
import { notFound } from 'next/navigation';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import JsonLd from '@/components/JsonLd';
import { ALL_SEO_PAGES, SERVICE_PAGES, ROUTE_PAGES, getSeoPage, bookingHref } from '@/lib/seo-pages';
import { BUSINESS, breadcrumbJsonLd, faqJsonLd, serviceJsonLd } from '@/lib/site';

// Only the slugs defined in lib/seo-pages.js exist — anything else is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return ALL_SEO_PAGES.map((p) => ({ slug: p.slug }));
}

export function generateMetadata({ params }) {
  const page = getSeoPage(params.slug);
  if (!page) return {};
  const path = `/${page.slug}`;
  return {
    title: page.title,
    description: page.description,
    alternates: { canonical: path },
    // Setting openGraph here replaces the root one, so re-attach the share image.
    openGraph: {
      title: page.title,
      description: page.description,
      url: path,
      type: 'website',
      siteName: 'Networking Tours & Travels',
      locale: 'en_IN',
      images: [{ url: '/opengraph-image', width: 1200, height: 630, alt: page.h1 }],
    },
    twitter: { card: 'summary_large_image', title: page.title, description: page.description, images: ['/twitter-image'] },
  };
}

const FLEET = [
  { name: 'Sedan', seats: '4+1 seats', img: '/images/sedan.webp', models: 'Swift Dzire, Etios or similar' },
  { name: 'SUV', seats: '6 seats', img: '/images/suv.webp', models: 'Ertiga, Innova or similar' },
  { name: 'Innova Crysta', seats: '6+1 seats', img: '/images/innovacrysta.webp', models: 'Premium 7 seater' },
  { name: 'Tempo Traveller', seats: '12 seats', img: '/images/tt.webp', models: 'AC & Non AC' },
];

const STEPS = [
  { t: 'Enter your trip', d: 'Pickup, drop, date and time — we calculate the distance for you.' },
  { t: 'Pick a vehicle', d: 'Compare fares for every car, GST included, before you confirm.' },
  { t: 'Ride & pay', d: 'Book at ₹0 and pay after the ride, or pay online in advance.' },
];

export default function SeoLandingPage({ params }) {
  const page = getSeoPage(params.slug);
  if (!page) notFound();

  const path = `/${page.slug}`;
  const ctaHref = bookingHref(page);
  const ctaLabel = page.book?.label || 'Check fare & book';
  const related = (page.kind === 'route' ? ROUTE_PAGES : SERVICE_PAGES).filter((p) => p.slug !== page.slug);
  const crumbs = [
    { name: 'Home', path: '/' },
    ...(page.kind === 'route' ? [{ name: 'Outstation Cabs', path: '/outstation-cabs-bangalore' }] : []),
    { name: page.h1, path },
  ];
  const phoneHref = `tel:${BUSINESS.phone}`;
  const waNumber = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || BUSINESS.phone).replace(/\D/g, '');
  const waHref = `https://wa.me/${waNumber}?text=${encodeURIComponent(`Hi, I'd like to book: ${page.h1}`)}`;

  return (
    <main>
      <JsonLd
        data={[
          serviceJsonLd({ name: page.h1, description: page.description, path, serviceType: page.serviceType }),
          breadcrumbJsonLd(crumbs),
          faqJsonLd(page.faqs),
        ]}
      />
      <Header />

      {/* Hero */}
      <section className="relative overflow-hidden bg-forest-gradient text-white">
        <div className="mx-auto max-w-5xl px-5 pb-12 pt-6 sm:pb-16 sm:pt-8">
          <nav aria-label="Breadcrumb" className="text-xs text-white/60">
            <ol className="flex flex-wrap items-center gap-1.5">
              {crumbs.map((c, i) => (
                <li key={c.path} className="flex items-center gap-1.5">
                  {i > 0 && <span aria-hidden="true">/</span>}
                  {i < crumbs.length - 1 ? (
                    <a href={c.path} className="hover:text-white hover:underline">
                      {c.name}
                    </a>
                  ) : (
                    <span aria-current="page" className="text-white/85">
                      {c.name}
                    </span>
                  )}
                </li>
              ))}
            </ol>
          </nav>
          <div className="mt-6 text-xs font-semibold uppercase tracking-wide text-route-green">{page.kicker}</div>
          <h1 className="mt-2 font-display text-3xl font-bold leading-tight tracking-tight [text-wrap:balance] sm:text-5xl">
            {page.h1}
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/80">{page.intro}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <a
              href={ctaHref}
              className="focus-ring rounded-full bg-amber px-7 py-3.5 font-display text-sm font-bold uppercase tracking-wide text-white shadow-sm transition hover:bg-amber-dark"
            >
              {ctaLabel}
            </a>
            <a
              href={phoneHref}
              className="focus-ring rounded-full border border-white/25 bg-white/10 px-6 py-3.5 text-sm font-bold text-white transition hover:bg-white/20"
            >
              Call 079756 30631
            </a>
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="focus-ring rounded-full border border-white/25 bg-white/10 px-6 py-3.5 text-sm font-bold text-white transition hover:bg-white/20"
            >
              WhatsApp us
            </a>
          </div>
        </div>
      </section>

      {/* Highlights */}
      <section className="mx-auto max-w-5xl px-5 py-12">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {page.highlights.map((h) => (
            <div key={h.t} className="rounded-2xl border border-black/5 bg-white p-5 shadow-sm">
              <div className="h-1 w-8 rounded-full bg-route-teal" />
              <h2 className="mt-3 font-display text-sm font-bold text-asphalt">{h.t}</h2>
              <p className="mt-1 text-sm leading-relaxed text-asphalt/60">{h.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Body copy */}
      <section className="mx-auto max-w-3xl px-5 pb-6">
        {page.sections.map((s) => (
          <div key={s.h} className="mb-10">
            <h2 className="font-display text-2xl font-bold text-asphalt">{s.h}</h2>
            {s.p?.map((para, i) => (
              <p key={i} className="mt-3 text-[15px] leading-relaxed text-asphalt/70">
                {para}
              </p>
            ))}
            {s.list && (
              <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                {s.list.map((item) => (
                  <li key={item} className="flex items-center gap-2 rounded-xl bg-mist px-4 py-2.5 text-sm font-medium text-asphalt/80">
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-route-teal" />
                    {item}
                  </li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </section>

      {/* Fleet */}
      {page.slug !== 'bus-rental-bangalore' && (
        <section className="bg-mist">
          <div className="mx-auto max-w-5xl px-5 py-12">
            <h2 className="font-display text-2xl font-bold text-asphalt">Choose your vehicle</h2>
            <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
              {FLEET.map((f) => (
                <div key={f.name} className="overflow-hidden rounded-2xl border border-black/5 bg-white shadow-sm">
                  <div className="relative h-28 bg-gradient-to-br from-mist to-white">
                    <Image src={f.img} alt={`${f.name} taxi in Bangalore`} fill sizes="(min-width:1024px) 240px, 45vw" className="object-contain p-3" />
                  </div>
                  <div className="p-4">
                    <h3 className="font-display text-sm font-bold text-asphalt">{f.name}</h3>
                    <p className="text-xs text-asphalt/55">
                      {f.seats} · {f.models}
                    </p>
                  </div>
                </div>
              ))}
            </div>
            <p className="mt-4 text-sm text-asphalt/60">
              Need more seats? See our{' '}
              <a href="/bus-rental-bangalore" className="font-semibold text-route-teal hover:underline">
                21, 33 & 50 seater bus rentals
              </a>{' '}
              or the full <a href="/fleet" className="font-semibold text-route-teal hover:underline">fleet</a>.
            </p>
          </div>
        </section>
      )}

      {/* How it works */}
      <section className="mx-auto max-w-5xl px-5 py-12">
        <h2 className="font-display text-2xl font-bold text-asphalt">How booking works</h2>
        <ol className="mt-6 grid gap-4 sm:grid-cols-3">
          {STEPS.map((s, i) => (
            <li key={s.t} className="rounded-2xl border border-black/5 bg-white p-5 shadow-sm">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-route-teal font-display text-sm font-bold text-white">
                {i + 1}
              </span>
              <h3 className="mt-3 font-display text-base font-bold text-asphalt">{s.t}</h3>
              <p className="mt-1 text-sm text-asphalt/60">{s.d}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* FAQ */}
      <section className="mx-auto max-w-3xl px-5 pb-12">
        <h2 className="font-display text-2xl font-bold text-asphalt">Frequently asked questions</h2>
        <div className="mt-5 divide-y divide-black/5 rounded-2xl border border-black/5 bg-white">
          {page.faqs.map((f) => (
            <details key={f.q} className="group px-5 py-4">
              <summary className="focus-ring flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-asphalt">
                <h3 className="text-[15px]">{f.q}</h3>
                <span className="shrink-0 text-route-teal transition group-open:rotate-45" aria-hidden="true">
                  ＋
                </span>
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-asphalt/65">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-5xl px-5 pb-12">
        <div className="flex flex-col items-start justify-between gap-4 rounded-2xl bg-route-gradient p-7 text-white sm:flex-row sm:items-center">
          <div>
            <h2 className="font-display text-xl font-bold">Ready to book?</h2>
            <p className="mt-1 text-sm text-white/85">See your exact fare in seconds — no advance payment needed.</p>
          </div>
          <a
            href={ctaHref}
            className="focus-ring shrink-0 rounded-full bg-white px-7 py-3 font-display text-sm font-bold uppercase tracking-wide text-route-teal transition hover:bg-white/90"
          >
            {ctaLabel}
          </a>
        </div>
      </section>

      {/* Internal links */}
      <section className="mx-auto max-w-5xl px-5 pb-16">
        <h2 className="font-display text-lg font-bold text-asphalt">
          {page.kind === 'route' ? 'More outstation routes from Bangalore' : 'More taxi services in Bangalore'}
        </h2>
        <div className="mt-4 flex flex-wrap gap-2">
          {related.map((r) => (
            <a
              key={r.slug}
              href={`/${r.slug}`}
              className="rounded-full border border-black/10 bg-white px-4 py-2 text-sm font-semibold text-asphalt/70 transition hover:border-route-teal/40 hover:text-route-teal"
            >
              {r.kind === 'route' ? `${r.navLabel} cab` : r.navLabel}
            </a>
          ))}
        </div>
      </section>

      <Footer />
    </main>
  );
}
