// Content for the SEO landing pages served by app/[slug]/page.js.
//
// Two kinds of page:
//   - SERVICE pages (airport taxi, local rental, outstation, one-way, tempo
//     traveller, bus rental) targeting "<service> in Bangalore" searches.
//   - ROUTE pages ("Bangalore to Mysore cab" etc.) for popular outstation trips.
//
// Fares are deliberately NOT hard-coded here — rates are live and editable in
// /admin/rates, so each page sends visitors to the booking form for an exact,
// up-to-date quote instead of showing a number that could go stale.

const PHONE_DISPLAY = '079756 30631';

/* ------------------------------------------------------------------ */
/* Service pages                                                        */
/* ------------------------------------------------------------------ */

export const SERVICE_PAGES = [
  {
    slug: 'airport-taxi-bangalore',
    kind: 'service',
    navLabel: 'Airport Taxi',
    serviceType: 'Airport transfer',
    title: 'Airport Taxi in Bangalore — KIA Pickup & Drop Cab Booking',
    description:
      'Book a Bangalore airport taxi to or from Kempegowda International Airport (T1 & T2). Sedan, SUV, Innova Crysta & Tempo Traveller. Upfront fares incl. GST, 24x7, pay after ride.',
    h1: 'Airport Taxi in Bangalore',
    kicker: 'Kempegowda International Airport · T1 & T2',
    intro:
      'Doorstep airport pickup and drop from anywhere in Bengaluru to Kempegowda International Airport (BLR), round the clock. See your fare upfront, book in under a minute and pay after the ride.',
    book: { tripType: 'airport', drop: 'Kempegowda International Airport (BLR), Devanahalli, Bengaluru, Karnataka' },
    highlights: [
      { t: '24x7 airport transfers', d: 'Early-morning departures and late-night arrivals covered every day.' },
      { t: 'Flight-aware pickups', d: 'Share your flight number — we plan around delays and early landings.' },
      { t: 'No surge pricing', d: 'The same transparent fare at 3 AM as at 3 PM, GST included.' },
      { t: 'Pay after ride', d: 'Book at ₹0, or pay 25% / 100% online — your choice.' },
    ],
    sections: [
      {
        h: 'Reliable cabs to and from Bangalore airport',
        p: [
          'Kempegowda International Airport sits about 35–45 km from most of the city, and the drive can take anywhere from 45 minutes to two hours depending on traffic on Ballari Road, Hebbal flyover and the airport expressway. Our drivers know these roads and plan your pickup with enough buffer that you reach check-in on time — without paying for an hour of waiting.',
          'Based in Thanisandra next to Manyata Tech Park, we are minutes from the airport road, which makes us especially quick for pickups in Hebbal, Hennur, Yelahanka, Jakkur, Nagavara, RT Nagar and the rest of North Bengaluru. We also cover every other part of the city, from Whitefield and Electronic City to Jayanagar and Rajajinagar.',
        ],
      },
      {
        h: 'Airport pickup made simple',
        p: [
          'Arriving in Bengaluru? Add your flight number in the booking notes and your driver will be at the arrival area when you land. You get the driver’s name and number before pickup, and every cab is GPS-tracked for the whole trip.',
          'Travelling in a group or with lots of luggage? Choose an Innova Crysta or a 12 seater Tempo Traveller for family arrivals, sports teams and corporate delegations.',
        ],
      },
      {
        h: 'How airport taxi fares work',
        p: [
          'Airport transfers are priced on distance with a minimum chargeable kilometre slab, and the fare you see already includes 5% GST. Longer airport trips from the outskirts are automatically charged at our one-way drop rates so you never pay more than you should. Enter your pickup address on the booking form to see the exact fare for every vehicle before you confirm.',
        ],
      },
    ],
    faqs: [
      {
        q: 'How much is a taxi from Bangalore city to the airport?',
        a: 'It depends on your pickup point and vehicle. Enter your pickup address on our booking form to see an instant fare for sedan, SUV, Innova Crysta and Tempo Traveller, with GST included.',
      },
      {
        q: 'Do you provide airport pickup at night?',
        a: 'Yes. Our airport taxi service runs 24x7, including early-morning flights and late-night arrivals at both Terminal 1 and Terminal 2.',
      },
      {
        q: 'What happens if my flight is delayed?',
        a: 'Share your flight number when you book. We track arrivals and adjust the pickup time, so a delay doesn’t mean a missed cab.',
      },
      {
        q: 'Do I need to pay in advance for an airport cab?',
        a: 'No. You can book at ₹0 and pay the driver by cash or UPI after the ride, or pay 25% or 100% online if you prefer.',
      },
    ],
  },
  {
    slug: 'local-taxi-bangalore',
    kind: 'service',
    navLabel: 'Local Cab Rental',
    serviceType: 'Hourly car rental with driver',
    title: 'Local Taxi & Hourly Cab Rental in Bangalore — 4, 8 & 12 Hour Packages',
    description:
      'Hire a cab with driver in Bangalore by the hour. 4hr/40km, 8hr/80km and 12hr/120km local packages in sedan, SUV & Innova Crysta. Multiple stops, GST included, pay after ride.',
    h1: 'Local Taxi & Hourly Cab Rental in Bangalore',
    kicker: 'Chauffeur-driven · 4 / 8 / 12 hour packages',
    intro:
      'Keep a chauffeur-driven cab with you for meetings, shopping, hospital visits or a day out in Bengaluru. Pick an hourly package, add as many stops as you like and pay after the ride.',
    book: { tripType: 'local' },
    highlights: [
      { t: 'Hourly packages', d: '4 hrs / 40 km, 8 hrs / 80 km and 12 hrs / 120 km options.' },
      { t: 'Unlimited stops', d: 'The cab waits for you between stops within your package.' },
      { t: 'Clear extra charges', d: 'Extra km and extra hours at the published per-km / per-hour rate.' },
      { t: 'Verified drivers', d: 'Local drivers who know Bengaluru’s roads and parking.' },
    ],
    sections: [
      {
        h: 'A cab at your disposal, for as long as you need',
        p: [
          'App cabs are great for one trip, but a day of back-to-back meetings at Manyata, Outer Ring Road and MG Road quickly turns into waiting for rides and paying surge fares. With an hourly local rental, one car and one driver stay with you the whole time, ready to leave when you are.',
          'Local packages are popular for corporate visits, wedding errands, family shopping trips to Commercial Street and Chickpet, hospital appointments and sightseeing at Lalbagh, Cubbon Park, Bangalore Palace and ISKCON.',
        ],
      },
      {
        h: 'Choose the right car',
        p: [
          'Sedans such as Swift Dzire and Toyota Etios are ideal for up to 4 passengers. Ertiga and Innova SUVs suit families of 6, and the Innova Crysta adds extra comfort for executives and guests. Larger groups can hire a 12 seater Tempo Traveller for the day.',
        ],
      },
    ],
    faqs: [
      {
        q: 'What local rental packages do you offer in Bangalore?',
        a: 'We offer 4 hours / 40 km, 8 hours / 80 km and 12 hours / 120 km packages, depending on the vehicle. Pick a package on the booking page to see the exact price.',
      },
      {
        q: 'What if I exceed the package hours or kilometres?',
        a: 'Extra kilometres and extra hours are charged at the per-km and per-hour rates shown for your vehicle before you book — nothing hidden.',
      },
      {
        q: 'Can I make multiple stops on a local rental?',
        a: 'Yes. The cab stays with you for the package duration, so you can stop as many times as you need within Bengaluru.',
      },
    ],
  },
  {
    slug: 'outstation-cabs-bangalore',
    kind: 'service',
    navLabel: 'Outstation Cabs',
    serviceType: 'Outstation taxi',
    title: 'Outstation Cabs from Bangalore — Round Trip Taxi Booking',
    description:
      'Book outstation cabs from Bangalore to Mysore, Coorg, Ooty, Chikmagalur, Tirupati, Chennai & more. Round-trip taxi with driver allowance, per-day pricing, GST included, pay after ride.',
    h1: 'Outstation Cabs from Bangalore',
    kicker: 'Round trips across South India',
    intro:
      'Weekend getaways, temple trips, family functions or business travel — book a round-trip outstation taxi from Bengaluru with an experienced highway driver and clear per-day pricing.',
    book: { tripType: 'outstation' },
    highlights: [
      { t: 'Round-trip pricing', d: 'Per-km rate with a daily minimum, plus driver allowance.' },
      { t: 'Multi-day trips', d: 'Keep the same car and driver for your whole holiday.' },
      { t: 'Add stops', d: 'Plan up to five stops on the way — all in one booking.' },
      { t: 'Highway-ready cars', d: 'Clean, well-maintained sedans, SUVs and Innova Crysta.' },
    ],
    sections: [
      {
        h: 'Road trips from Bangalore, done right',
        p: [
          'Bengaluru is the perfect base for a road trip: Mysuru and Srirangapatna are a short drive down the expressway, the coffee hills of Coorg and Chikmagalur are a day away, and Ooty, Munnar, Tirupati, Chennai and Hyderabad are all within easy reach by car.',
          'Our outstation drivers are experienced on ghat roads and long highway stretches, and the car stays with you throughout the trip — so you can stop at a viewpoint, change plans or add a day without hunting for local transport.',
        ],
      },
      {
        h: 'How outstation fares are calculated',
        p: [
          'Outstation trips are charged per kilometre for the full round trip, with a minimum chargeable distance per day, plus a daily driver allowance. GST is included in the fare you see. Toll, state entry tax/permits and parking are paid as applicable during the trip. Enter your route and dates on the booking form to see the exact fare before you confirm.',
        ],
      },
    ],
    faqs: [
      {
        q: 'How are outstation cab charges calculated?',
        a: 'Round trips are billed per km for the total distance, with a minimum chargeable distance per day, plus a daily driver allowance and GST. Toll, state tax and parking are extra as applicable.',
      },
      {
        q: 'Can I add stops on my outstation trip?',
        a: 'Yes. You can add up to five stops on the booking form and the distance is calculated automatically for your full route.',
      },
      {
        q: 'Who pays for the driver’s food and stay?',
        a: 'The daily driver allowance covers the driver’s food and stay, so there is nothing extra to arrange.',
      },
    ],
  },
  {
    slug: 'one-way-taxi-bangalore',
    kind: 'service',
    navLabel: 'One Way Taxi',
    serviceType: 'One-way taxi',
    title: 'One Way Taxi from Bangalore — Drop Cabs, Pay One Side Only',
    description:
      'One way drop taxi from Bangalore to any city — pay only for the one-way distance, not the return. Sedan, SUV & Innova Crysta, transparent fares incl. GST, pay after ride.',
    h1: 'One Way Taxi from Bangalore',
    kicker: 'Drop cabs · no return fare',
    intro:
      'Moving cities, heading home for the weekend or catching a train from another town? With our one-way drop taxi you pay only for the distance you actually travel.',
    book: { tripType: 'oneway' },
    highlights: [
      { t: 'Pay one side only', d: 'No return-journey charges on drop trips.' },
      { t: 'Transparent fares', d: 'Per-km fare with driver allowance and GST shown upfront.' },
      { t: 'Door to door', d: 'Pickup from your home or office, drop at your destination.' },
      { t: 'Any city', d: 'Drops across Karnataka, Tamil Nadu, Andhra Pradesh, Kerala and beyond.' },
    ],
    sections: [
      {
        h: 'Why choose a one-way drop?',
        p: [
          'Most outstation taxis charge for the round trip, even when you only need to go one way. Our one-way drop service is priced for the single journey, so a Bangalore to Chennai, Mysore or Tirupati drop costs far less than booking a return car you will never use.',
          'One-way drops are also a smart choice for long airport transfers from the outskirts of Bengaluru, for relocating with luggage, and for reaching a connecting flight or train from another city.',
        ],
      },
      {
        h: 'One-way fare details',
        p: [
          'One-way trips are charged per kilometre with a minimum chargeable distance, plus driver allowance and GST. Toll, state tax and parking are extra as applicable. The booking form shows your exact fare once you enter pickup and drop.',
        ],
      },
    ],
    faqs: [
      {
        q: 'Is a one-way taxi cheaper than a round trip?',
        a: 'Yes, for drop journeys. You pay only for the one-way distance plus driver allowance and GST, instead of paying for the cab’s return journey.',
      },
      {
        q: 'Which cities do you cover for one-way drops?',
        a: 'We do one-way drops from Bangalore to any city — popular ones include Mysore, Chennai, Tirupati, Hyderabad, Coimbatore and Mangalore.',
      },
    ],
  },
  {
    slug: 'tempo-traveller-bangalore',
    kind: 'service',
    navLabel: 'Tempo Traveller',
    serviceType: 'Tempo Traveller rental',
    title: 'Tempo Traveller on Rent in Bangalore — 12 Seater AC & Non AC',
    description:
      'Hire a 12 seater Tempo Traveller in Bangalore for airport transfers, local trips and outstation tours. AC & Non AC, push-back seats, experienced drivers. Book online or call.',
    h1: 'Tempo Traveller on Rent in Bangalore',
    kicker: '12 seater · AC & Non AC',
    intro:
      'Travel together in a spacious 12 seater Tempo Traveller — ideal for family trips, temple tours, office outings and airport pickups for groups.',
    book: { tripType: 'outstation' },
    highlights: [
      { t: '12 comfortable seats', d: 'Push-back seats with room for luggage.' },
      { t: 'AC & Non AC', d: 'Choose the variant that suits your trip and budget.' },
      { t: 'Every trip type', d: 'Airport, local hourly and outstation round trips.' },
      { t: 'Experienced drivers', d: 'Drivers used to long routes and ghat roads.' },
    ],
    sections: [
      {
        h: 'Group travel without the hassle',
        p: [
          'Splitting a group across three cabs means three drivers, three bills and constant phone calls to stay together. A Tempo Traveller keeps everyone in one vehicle, with space for bags, snacks and the conversations that make a trip memorable.',
          'Our Tempo Travellers are popular for Bangalore to Tirupati, Mysore, Coorg and Ooty trips, for wedding guest transfers, college tours and corporate team outings.',
        ],
      },
    ],
    faqs: [
      {
        q: 'How many people fit in a Tempo Traveller?',
        a: 'Our Tempo Travellers seat 12 passengers comfortably, plus the driver.',
      },
      {
        q: 'Can I book a Tempo Traveller for an airport pickup?',
        a: 'Yes. Choose Airport Transfer on the booking form and select Tempo Traveller to see the fare for your group.',
      },
    ],
  },
  {
    slug: 'bus-rental-bangalore',
    kind: 'service',
    navLabel: 'Mini Bus & Bus Rental',
    serviceType: 'Bus rental',
    title: 'Mini Bus & Bus on Rent in Bangalore — 21, 33 & 50 Seater',
    description:
      'Rent a 21 seater or 33 seater mini bus, or a 50 seater bus in Bangalore for weddings, corporate events, school trips and tours. AC & Non AC. Send an enquiry for the best quote.',
    h1: 'Mini Bus & Bus on Rent in Bangalore',
    kicker: '21 · 33 · 50 seaters · AC & Non AC',
    intro:
      'Moving a big group? Hire a 21 or 33 seater mini bus or a 50 seater bus with an experienced driver, for local events or outstation tours. Tell us your plan and we’ll call back with the best quote.',
    book: { href: '/group-booking', label: 'Send a group enquiry' },
    highlights: [
      { t: '21 & 33 seater mini buses', d: 'AC and Non AC options for mid-size groups.' },
      { t: '50 seater buses', d: 'For weddings, conferences and large tours.' },
      { t: 'Custom quotes', d: 'Pricing tailored to your route, dates and group size.' },
      { t: 'Quick response', d: 'Our team calls you back quickly with availability.' },
    ],
    sections: [
      {
        h: 'Buses for every occasion',
        p: [
          'Wedding guest transfers, corporate offsites, school and college excursions, pilgrimage tours and sports team travel — our mini buses and buses are matched to your group size so you never pay for empty seats.',
          'Because every group trip is different, bus rentals are quoted on enquiry. Share your pickup, destination, dates and number of passengers, and we’ll send you a clear, all-inclusive quote.',
        ],
      },
    ],
    faqs: [
      {
        q: 'What bus sizes are available on rent?',
        a: 'We offer 21 seater and 33 seater mini buses (AC and Non AC) and 50 seater buses.',
      },
      {
        q: 'How do I get a price for a bus rental?',
        a: 'Send an enquiry with your route, dates and group size, or call us on ' + PHONE_DISPLAY + '. We’ll call back with a quote.',
      },
    ],
  },
];

/* ------------------------------------------------------------------ */
/* Route pages                                                          */
/* ------------------------------------------------------------------ */

const ROUTES = [
  {
    city: 'Mysore',
    drop: 'Mysuru, Karnataka',
    km: 145,
    time: '3 – 3.5 hours',
    via: 'the Bengaluru–Mysuru Expressway (NH 275)',
    sights: ['Mysore Palace', 'Chamundi Hills', 'Brindavan Gardens', 'Srirangapatna', 'St. Philomena’s Church'],
    note: 'The expressway has made Mysuru an easy day trip — leave early, see the palace and Chamundi Hills, and be back in Bengaluru the same night. During Dasara the city is at its most spectacular, and cabs get booked out early.',
  },
  {
    city: 'Coorg',
    drop: 'Madikeri, Kodagu, Karnataka',
    km: 265,
    time: '5.5 – 6 hours',
    via: 'Mysuru and Kushalnagar',
    sights: ['Abbey Falls', 'Raja’s Seat', 'Dubare Elephant Camp', 'Namdroling Monastery, Bylakuppe', 'Talakaveri'],
    note: 'Coorg’s coffee estates and misty hills are best explored with your own car, since the main sights are spread out around Madikeri, Kushalnagar and Virajpet.',
  },
  {
    city: 'Ooty',
    drop: 'Ooty, Tamil Nadu',
    km: 270,
    time: '6.5 – 7 hours',
    via: 'Mysuru, Bandipur and Mudumalai',
    sights: ['Ooty Lake', 'Government Botanical Garden', 'Doddabetta Peak', 'Pykara Falls', 'Coonoor'],
    note: 'The route passes through Bandipur and Mudumalai forests, which are closed to traffic at night, so plan to cross the forest stretch in daylight. The final climb has 36 hairpin bends — our drivers handle ghat roads every week.',
  },
  {
    city: 'Chikmagalur',
    drop: 'Chikkamagaluru, Karnataka',
    km: 245,
    time: '5 – 5.5 hours',
    via: 'Hassan (NH 75)',
    sights: ['Mullayanagiri', 'Baba Budangiri', 'Hebbe Falls', 'Kudremukh', 'Coffee estates'],
    note: 'Karnataka’s coffee country is perfect for a long weekend. Combine it with Belur and Halebidu temples on the way for a richer trip.',
  },
  {
    city: 'Tirupati',
    drop: 'Tirupati, Andhra Pradesh',
    km: 250,
    time: '5 – 5.5 hours',
    via: 'Kolar, Mulbagal and Chittoor',
    sights: ['Tirumala Venkateswara Temple', 'Sri Kalahasti', 'Kanipakam', 'Talakona Falls'],
    note: 'One of our most-booked pilgrimage routes. Many families leave Bengaluru late at night to reach Tirumala early for darshan; Andhra Pradesh state permit and tolls are paid as applicable.',
  },
  {
    city: 'Chennai',
    drop: 'Chennai, Tamil Nadu',
    km: 345,
    time: '6 – 7 hours',
    via: 'Hosur, Krishnagiri and Vellore (NH 48)',
    sights: ['Marina Beach', 'Kapaleeshwarar Temple', 'Mahabalipuram', 'Golden Temple, Vellore (on the way)'],
    note: 'A smooth highway drive and a popular one-way drop for relocations, airport connections and business trips.',
  },
  {
    city: 'Hyderabad',
    drop: 'Hyderabad, Telangana',
    km: 575,
    time: '9 – 10 hours',
    via: 'Anantapur and Kurnool (NH 44)',
    sights: ['Charminar', 'Golconda Fort', 'Ramoji Film City', 'Lepakshi (short detour)'],
    note: 'A long but easy highway run — ideal as a one-way drop or a multi-day round trip with a stop at Lepakshi or Puttaparthi.',
  },
  {
    city: 'Munnar',
    drop: 'Munnar, Kerala',
    km: 475,
    time: '9 – 10 hours',
    via: 'Hosur, Salem and Udumalpet',
    sights: ['Tea Museum', 'Eravikulam National Park', 'Mattupetty Dam', 'Top Station'],
    note: 'Kerala’s tea hills are worth the drive — plan at least three days so you can enjoy Munnar without rushing. Kerala state permit is paid as applicable.',
  },
  {
    city: 'Murudeshwar',
    drop: 'Murudeshwar, Karnataka',
    km: 490,
    time: '9 – 10 hours',
    via: 'Shivamogga',
    sights: ['Murudeshwar Shiva statue & temple', 'Netrani Island', 'Gokarna', 'Jog Falls (on the way)'],
    note: 'Pair the coastal temple town with Jog Falls and Gokarna’s beaches for a classic Karnataka road trip.',
  },
  {
    city: 'Isha Adiyogi Chikkaballapur',
    slugCity: 'adiyogi-chikkaballapur',
    drop: 'Adiyogi, Chikkaballapura, Karnataka',
    km: 60,
    time: '1.5 hours',
    via: 'NH 44 past the airport',
    sights: ['Adiyogi statue', 'Nandi Hills', 'Bhoga Nandeeshwara Temple'],
    note: 'An easy half-day trip from North Bengaluru — combine it with sunrise at Nandi Hills for a full morning out. An hourly local package or a short round trip works well.',
  },
  {
    city: 'Nandi Hills',
    drop: 'Nandi Hills, Chikkaballapura, Karnataka',
    km: 60,
    time: '1.5 hours',
    via: 'NH 44 past the airport',
    sights: ['Sunrise point', 'Tipu’s Drop', 'Bhoga Nandeeshwara Temple', 'Adiyogi (nearby)'],
    note: 'Leave Bengaluru before dawn to catch the famous sunrise above the clouds. Pickups from Hebbal, Yelahanka and Thanisandra are especially quick.',
  },
];

function routeSlug(r) {
  return `bangalore-to-${r.slugCity || r.city.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-cab`;
}

export const ROUTE_PAGES = ROUTES.map((r) => {
  const slug = routeSlug(r);
  return {
    slug,
    kind: 'route',
    city: r.city,
    navLabel: `Bangalore to ${r.city}`,
    serviceType: 'Outstation taxi',
    title: `Bangalore to ${r.city} Cab — Taxi Booking, Round Trip & One Way`,
    description: `Book a Bangalore to ${r.city} cab (~${r.km} km, ${r.time}). Sedan, SUV, Innova Crysta & Tempo Traveller for round trips or one-way drops. Fare incl. GST, pay after ride.`,
    h1: `Bangalore to ${r.city} Cab`,
    kicker: `≈ ${r.km} km · ${r.time} by road`,
    intro: `Book a comfortable, chauffeur-driven taxi from Bengaluru to ${r.city} — round trip or one-way drop — with a verified driver, live GPS tracking and a transparent fare before you confirm.`,
    book: { tripType: 'outstation', pickup: 'Bangalore, Karnataka', drop: r.drop },
    highlights: [
      { t: 'Distance', d: `About ${r.km} km from Bengaluru by road.` },
      { t: 'Travel time', d: `${r.time}, depending on traffic and stops.` },
      { t: 'Route', d: `Via ${r.via}.` },
      { t: 'Trip options', d: 'Round trip with the same driver, or one-way drop.' },
    ],
    sections: [
      {
        h: `Bangalore to ${r.city} by taxi`,
        p: [
          `The drive from Bengaluru to ${r.city} covers roughly ${r.km} km via ${r.via} and usually takes ${r.time}. ${r.note}`,
          `Choose a sedan for up to 4 travellers, an Ertiga/Innova or Innova Crysta for families of 6–7, or a 12 seater Tempo Traveller for larger groups. Every booking includes a verified driver and a clean, well-maintained car.`,
        ],
      },
      {
        h: `Places to visit in and around ${r.city}`,
        list: r.sights,
      },
      {
        h: `Bangalore to ${r.city} taxi fare`,
        p: [
          `Round-trip fares are calculated per km with a daily minimum plus driver allowance; one-way drops are charged only for the one-way distance. GST is included in the fare shown. Toll, state tax and parking are extra as applicable. Enter your pickup address and travel dates on the booking form to see the exact fare for every vehicle.`,
        ],
      },
    ],
    faqs: [
      {
        q: `How far is ${r.city} from Bangalore by road?`,
        a: `${r.city} is about ${r.km} km from Bengaluru by road, a drive of around ${r.time} via ${r.via}.`,
      },
      {
        q: `How much is a Bangalore to ${r.city} cab?`,
        a: `The fare depends on the vehicle, trip type (round trip or one-way) and number of days. Enter your trip on our booking form for an instant fare including GST.`,
      },
      {
        q: `Can I book a one-way taxi from Bangalore to ${r.city}?`,
        a: `Yes. Choose One Way Drop on the booking form to pay only for the one-way distance.`,
      },
      {
        q: `Do I have to pay in advance?`,
        a: `No. You can book at ₹0 and pay the driver by cash or UPI after your trip, or pay 25% / 100% online.`,
      },
    ],
  };
});

export const ALL_SEO_PAGES = [...SERVICE_PAGES, ...ROUTE_PAGES];

export function getSeoPage(slug) {
  return ALL_SEO_PAGES.find((p) => p.slug === slug) || null;
}

/** Booking-form link pre-filled for a page. */
export function bookingHref(page) {
  if (page.book?.href) return page.book.href;
  const q = new URLSearchParams();
  if (page.book?.tripType) q.set('tripType', page.book.tripType);
  if (page.book?.pickup) q.set('pickup', page.book.pickup);
  if (page.book?.drop) q.set('drop', page.book.drop);
  const qs = q.toString();
  return `/${qs ? `?${qs}` : ''}#book`;
}
