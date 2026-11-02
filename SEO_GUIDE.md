# SEO guide — Networking Tours & Travels

## Already done in the website

**Technical SEO**
- Favicon set (`app/favicon.ico`, `app/icon.png`, `app/apple-icon.png`) and installable web-app manifest.
- `sitemap.xml` (all public pages) and `robots.txt` (blocks admin, API, booking and cab-list pages).
- Canonical URL on every page, pointing at `https://www.networkingtoursandtravels.com`.
- Unique title and meta description on every page; Open Graph / Twitter share image for WhatsApp, Facebook, LinkedIn and X previews.
- Structured data (JSON-LD): TaxiService/LocalBusiness (name, address, phone, hours, geo), WebSite, Service, BreadcrumbList and FAQPage.
- `noindex` on private pages (admin, booking, cab list, my bookings).
- Landing pages are pre-rendered as static HTML (fast, fully crawlable); images use Next.js optimisation and lazy loading.

**On-page SEO**
- Homepage H1 now targets "Taxi Service in Bangalore"; FAQ marked up for rich results.
- 6 service pages: `/airport-taxi-bangalore`, `/local-taxi-bangalore`, `/outstation-cabs-bangalore`, `/one-way-taxi-bangalore`, `/tempo-traveller-bangalore`, `/bus-rental-bangalore`.
- 11 route pages: `/bangalore-to-mysore-cab`, `-coorg-`, `-ooty-`, `-chikmagalur-`, `-tirupati-`, `-chennai-`, `-hyderabad-`, `-munnar-`, `-murudeshwar-`, `-adiyogi-chikkaballapur-`, `-nandi-hills-`.
- Internal links between homepage, services, routes and footer.
- Page copy lives in `lib/seo-pages.js`. Add a new route by adding one entry to `ROUTES` — it's added to the sitemap and footer automatically (also add it to `ROUTE_LINKS` in `components/Footer.js`).

## To do after deploying (one-time setup)

1. **Google Search Console** — add the domain property `networkingtoursandtravels.com`, verify (DNS, or put the HTML-tag code in the `GOOGLE_SITE_VERIFICATION` env var on Vercel and redeploy), then submit `https://www.networkingtoursandtravels.com/sitemap.xml`.
2. **Bing Webmaster Tools** — import from Search Console (one click), or use `BING_SITE_VERIFICATION`.
3. **Check rich results** — test a few pages at https://search.google.com/test/rich-results.
4. **Footer review link** — `components/Footer.js` still has `REPLACE_WITH_GOOGLE_PLACE_ID` in the "★ 4.9 rated" link. Replace it with your real Google Place ID (find it at https://developers.google.com/maps/documentation/places/web-service/place-id).
5. **Social profiles** — add your Google Business Profile, Instagram, Facebook and Justdial URLs to `sameAs` in `lib/site.js`.
6. **Map pin** — confirm the latitude/longitude in `lib/site.js` matches your Google Maps pin.

## Off-page SEO (ongoing — this is what moves local rankings most)

**Google Business Profile (most important)**
- Category: *Taxi service*; add secondary categories *Car rental agency*, *Tour operator*, *Bus charter*.
- Name, address and phone **exactly** as on the website: `Networking Tours & Travels`, `No 23 Saraipalya, Thanisandra Main Rd, … Bengaluru, Karnataka 560077`, `079756 30631`.
- Website link: `https://www.networkingtoursandtravels.com`. Set hours to 24 hours.
- Add services (Airport taxi, Outstation cabs, Tempo traveller…) and link each to its page on the site.
- Upload real photos of cars, drivers and the office every month; post offers/updates weekly.
- **Reviews:** after every trip, send customers the review link on WhatsApp. Reply to every review, mentioning the service and area naturally ("Thanks for choosing our airport taxi from Hebbal!").

**Citations / directory listings** (same name, address, phone everywhere)
- Justdial, Sulekha, IndiaMART, TradeIndia, Yellow Pages India, Bing Places, Apple Business Connect, Facebook Page, Instagram business profile, LinkedIn company page.
- Travel sites: TripAdvisor (as a transport provider), Thrillophilia/WanderOn-style supplier listings where possible.

**Links & mentions**
- Ask corporate clients near Manyata Tech Park, hotels, PGs, wedding halls and event planners to list you as a preferred transport partner with a link.
- Partner with local travel bloggers / YouTubers for Bangalore weekend-trip content linking to the route pages.
- Answer travel questions on Quora / Reddit (r/bangalore) honestly, linking to the relevant route page only when it genuinely helps.

**Measure**
- Search Console → *Performance*: watch impressions and clicks for "taxi service in bangalore", "airport taxi bangalore", "bangalore to mysore cab", etc.
- Google Business Profile → *Performance*: calls, website clicks and direction requests.
