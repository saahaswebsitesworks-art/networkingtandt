// Free, keyless place search + driving-distance calculation, using
// OpenStreetMap's public services instead of a paid API:
//  - A curated list of Bengaluru localities (lib/bangalore-areas.js) for
//    instant, typo-tolerant suggestions that cover the whole city.
//  - Photon (photon.komoot.io) for Uber/Ola-style search-as-you-type over
//    every OSM place: shops, apartments, hospitals, tech parks, PGs, etc.
//  - Ola Maps Places Autocomplete — same place database the Ola app uses.
//  - Nominatim (nominatim.openstreetmap.org) as a last fallback for full
//    addresses when the other sources return little.
//  - Driving distance is computed server-side at /api/distance (OSRM/Valhalla)
//    so the browser never talks to a routing server directly.
//
// These OSM services are free and need no API key or billing account. They ARE
// shared public demo servers with a light usage policy (~1 request/second), so
// for a small business site this is fine; if traffic grows a lot you may want
// to self-host Nominatim/OSRM/Photon — see the README for notes on that.

import { searchLocalAreas } from './bangalore-areas';

const NOMINATIM_URL = 'https://nominatim.openstreetmap.org';
const PHOTON_URL = 'https://photon.komoot.io/api/';
const OLA_AUTOCOMPLETE_URL = 'https://api.olamaps.io/places/v1/autocomplete';

// Ola Maps API key (Krutrim → Ola Maps → Maps Credentials).
const OLA_MAPS_API_KEY = 'XopUkWlNiK1KbJBoPIWjbHHvw4MEeitczQYtS6Gi';

const OLA_ENABLED =
  Boolean(OLA_MAPS_API_KEY) && OLA_MAPS_API_KEY !== 'PASTE_YOUR_OLA_MAPS_KEY_HERE';

// Bengaluru city centre — used to rank nearby places first.
const BLR_CENTER = { lat: 12.9716, lng: 77.5946 };

// Bias Nominatim toward the Bengaluru metro area (soft preference, not a hard
// filter) so local streets rank above same-named places elsewhere in India.
// Format: left,top,right,bottom  (lon,lat,lon,lat).
const BLR_VIEWBOX = '77.30,13.35,77.95,12.65';

// Only the best few suggestions are shown, each with its full address.
const MAX_RESULTS = 2;

// Ambiguous-name landmarks that OSM/Nominatim can resolve to the wrong
// place (e.g. "Kempegowda" alone matches the city-centre bus station
// before the international airport 35km away). Pinning known-good
// coordinates for these means the correct option always appears, clearly
// labeled, instead of silently picking the wrong "Kempegowda".
const KNOWN_PLACES = [
  {
    // Our own office — not listed in Ola Maps / OpenStreetMap, so pin it.
    keywords: ['networking tours and travels', 'networking tours & travels', 'networking travels'],
    address:
      'Networking Tours & Travels, No 23 Saraipalya, Thanisandra Main Rd, Sinthan Nagar, Bharath Nagar, Manayata Tech Park, Thanisandra, Bengaluru, Karnataka 560077',
    lat: 13.0547,
    lng: 77.6309,
  },
  {
    keywords: ['kempegowda international airport', 'bengaluru airport', 'bangalore airport', 'blr airport', 'kia airport'],
    address: 'Kempegowda International Airport (BLR), Devanahalli, Bengaluru, Karnataka',
    lat: 13.1986,
    lng: 77.7066,
  },
  {
    keywords: ['majestic bus station', 'kempegowda bus station', 'kbs majestic'],
    address: 'Kempegowda Bus Station (Majestic), Bengaluru, Karnataka',
    lat: 12.9772,
    lng: 77.572,
  },
  {
    keywords: ['ksr bengaluru', 'bangalore city railway station', 'majestic railway station', 'krantivira sangolli rayanna'],
    address: 'KSR Bengaluru City Railway Station, Majestic, Bengaluru, Karnataka',
    lat: 12.9767,
    lng: 77.5713,
  },
];

function matchesKnownPlace(query, place) {
  const q = query.toLowerCase();
  return place.keywords.some((k) => k.includes(q) || q.includes(k.split(' ')[0]));
}

function isNear(a, b, tol = 0.008) {
  return Math.abs(a.lat - b.lat) < tol && Math.abs(a.lng - b.lng) < tol;
}

function normName(s) {
  return (s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
}

function hasCoords(p) {
  return p && Number.isFinite(p.lat) && Number.isFinite(p.lng);
}

// Straight-line distance in km (haversine).
function kmBetween(a, b) {
  const R = 6371;
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

// Results within this radius of the city centre count as "Bengaluru" and are
// listed first. Farther places (Mysuru, Ooty, Tirupati, Goa…) are still shown
// for outstation trips, just below the city results. Anything beyond MAX_KM
// (e.g. a same-named street in Patna) is dropped.
const LOCAL_KM = 60;
const MAX_KM = 1000;

const FETCH_TIMEOUT_MS = 2500;

// GET a JSON URL, giving up after FETCH_TIMEOUT_MS so one slow source never
// holds up the whole suggestion list. Returns null on any failure.
async function fetchJson(url) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    const res = await fetch(url, { headers: { Accept: 'application/json' }, signal: controller.signal });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

// People often type area names as one word ("newguddadahalli", "jpnagar",
// "hsrlayout", "80feet", "attibele checkpost"). Map search needs the spaces,
// so build an alternative query: split common prefixes/suffixes and digits
// glued to words, and expand short forms (NPS, KV, jn, stn…).
const GLUED_PREFIXES = ['new', 'old', 'upper', 'lower', 'east', 'west', 'north', 'south', 'hosa', 'hale', 'chikka', 'dodda'];
const GLUED_SUFFIXES = [
  'nagar', 'layout', 'road', 'street', 'colony', 'block', 'stage', 'phase', 'circle', 'junction',
  'extension', 'cross', 'post', 'gate', 'toll', 'plaza', 'station', 'stand', 'metro', 'bridge',
  'flyover', 'signal', 'school', 'college', 'university', 'hospital', 'market', 'mall', 'park',
];

// Common short forms people type for Bengaluru places. Expanded in the
// alternative query so e.g. "nps koramangala" finds National Public School.
const ABBREVIATIONS = {
  nps: 'national public school',
  dps: 'delhi public school',
  kv: 'kendriya vidyalaya',
  bgs: 'bgs national public school',
  univ: 'university',
  uni: 'university',
  clg: 'college',
  hosp: 'hospital',
  jn: 'junction',
  jnc: 'junction',
  jct: 'junction',
  stn: 'station',
  rly: 'railway',
  rd: 'road',
  ext: 'extension',
  opp: 'opposite',
  nr: 'near',
  blr: 'bengaluru',
  bangalore: 'bengaluru',
  ecity: 'electronic city',
  'e-city': 'electronic city',
};

function splitGluedWord(word) {
  const w = word.toLowerCase();
  for (const pre of GLUED_PREFIXES) {
    if (w.startsWith(pre) && w.length - pre.length >= 4) {
      return `${word.slice(0, pre.length)} ${splitGluedWord(word.slice(pre.length))}`;
    }
  }
  for (const suf of GLUED_SUFFIXES) {
    if (w.endsWith(suf) && w.length - suf.length >= 2) {
      return `${word.slice(0, w.length - suf.length)} ${word.slice(w.length - suf.length)}`;
    }
  }
  return word;
}

export function spacedQuery(q) {
  return q
    .replace(/(\d)([a-z]{3,})/gi, '$1 $2') // "80feet" -> "80 feet"
    .split(/\s+/)
    .map((w) => ABBREVIATIONS[w.toLowerCase()] || splitGluedWord(w))
    .join(' ');
}

// Build a readable "Name, Street, Area, City, State" label from a Photon
// feature, skipping empty and repeated parts.
function photonParts(props) {
  const street =
    props.street && props.housenumber ? `${props.housenumber} ${props.street}` : props.street;
  const parts = [
    props.name,
    street,
    props.locality,
    props.district,
    props.city,
    props.county,
    props.state,
  ];
  const seen = new Set();
  const out = [];
  for (const part of parts) {
    if (!part) continue;
    const key = part.toLowerCase().trim();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(part.trim());
  }
  return out;
}

// Photon: OSM search built for autocomplete. Finds POIs (shops, apartments,
// hospitals, offices...) from partial input, ranked nearest Bengaluru first.
async function searchPhoton(q) {
  const data = await fetchJson(
    `${PHOTON_URL}?q=${encodeURIComponent(q)}&limit=12&lang=en` +
      `&lat=${BLR_CENTER.lat}&lon=${BLR_CENTER.lng}`
  );
  return (data?.features || [])
    .filter((f) => (f.properties?.countrycode || '').toUpperCase() === 'IN')
    .map((f) => {
      const parts = photonParts(f.properties || {});
      return {
        address: parts.join(', '),
        name: parts[0],
        detail: parts.slice(1).join(', '),
        lat: f.geometry?.coordinates?.[1],
        lng: f.geometry?.coordinates?.[0],
      };
    })
    .filter((p) => p.address && hasCoords(p));
}

// Ola Maps Places Autocomplete — the same place database the Ola app uses:
// every road, building, shop, office and house address across Bengaluru.
async function searchOla(q) {
  if (!OLA_ENABLED) return [];
  const data = await fetchJson(
    `${OLA_AUTOCOMPLETE_URL}?input=${encodeURIComponent(q)}` +
      `&location=${BLR_CENTER.lat},${BLR_CENTER.lng}&api_key=${OLA_MAPS_API_KEY}`
  );
  return (data?.predictions || [])
    .map((p) => ({
      address: p.description,
      name: p.structured_formatting?.main_text,
      detail: p.structured_formatting?.secondary_text,
      lat: p.geometry?.location?.lat,
      lng: p.geometry?.location?.lng,
    }))
    .filter((p) => p.address && hasCoords(p));
}

// Nominatim: full-address geocoder. Used only as a fallback because it does
// not do partial-word matching and its policy discourages autocomplete use.
async function searchNominatim(q) {
  const data = await fetchJson(
    `${NOMINATIM_URL}/search?format=jsonv2&addressdetails=0&dedupe=1&limit=6` +
      `&countrycodes=in&viewbox=${BLR_VIEWBOX}&q=${encodeURIComponent(q)}`
  );
  return (Array.isArray(data) ? data : [])
    .map((d) => ({ address: d.display_name, lat: parseFloat(d.lat), lng: parseFloat(d.lon) }))
    .filter(hasCoords);
}

function placeName(p) {
  return normName(p.name || p.address.split(',')[0]);
}

// Add results to the list, skipping true duplicates only: the same address,
// the same name within ~2 km, or one name containing the other at (almost)
// the same spot. Different places on the same street — e.g. "D Street" and
// "No. 42, D Street" — are all kept, like Uber/Ola show them.
function mergeUnique(target, items) {
  for (const item of items) {
    const addr = normName(item.address);
    const name = placeName(item);
    const dup = target.some((t) => {
      if (normName(t.address) === addr) return true;
      const tName = placeName(t);
      if (tName === name && isNear(t, item, 0.02)) return true;
      return isNear(t, item, 0.001) && (tName.includes(name) || name.includes(tName));
    });
    if (!dup) target.push(item);
  }
  return target;
}

/**
 * Suggest places for a (possibly misspelled) query, Uber/Ola style. Combines:
 *   1. pinned landmarks (our office, airport, bus/rail stations),
 *   2. curated Bengaluru localities (instant + typo-tolerant),
 *   3. Ola Maps + Photon + Nominatim live results, Bengaluru first, then
 *      outstation places; far-away same-named places are dropped.
 * If the typed text finds little, it retries with words un-glued
 * ("newguddadahalli" -> "new guddadahalli") and with the first word dropped.
 * Curated entries carry `refine: true` so PlaceInput can fetch exact
 * coordinates when one is chosen.
 */
export async function searchPlaces(query) {
  const q = query?.trim().replace(/\s+/g, ' ');
  if (!q || q.length < 2) return [];

  const pinned = KNOWN_PLACES.filter((p) => matchesKnownPlace(q, p)).map((p) => ({
    address: p.address,
    lat: p.lat,
    lng: p.lng,
  }));

  // Curated localities: show more for short input, fewer once live results kick in.
  const local = searchLocalAreas(q, q.length >= 3 ? 3 : 6).map((a) => ({
    address: a.address,
    lat: a.lat,
    lng: a.lng,
    refine: true, // approximate centre — refine to precise coords on select
  }));

  let live = [];
  if (q.length >= 3) {
    const spaced = spacedQuery(q);
    const [ola, olaSpaced, photon] = await Promise.all([
      searchOla(q),
      spaced.toLowerCase() !== q.toLowerCase() ? searchOla(spaced) : [],
      searchPhoton(spaced),
    ]);
    // Interleave so the corrected query's best hits sit beside the original's.
    for (let i = 0; i < Math.max(ola.length, olaSpaced.length); i++) {
      if (olaSpaced[i]) live.push(olaSpaced[i]);
      if (ola[i]) live.push(ola[i]);
    }
    live.push(...photon);

    // Still thin? Try a full-address lookup, and the query without its first
    // word (helps when that word is a typo or a house/flat number).
    if (live.length < 4) {
      const words = spaced.split(' ');
      const [nominatim, olaShorter] = await Promise.all([
        searchNominatim(spaced),
        words.length >= 3 ? searchOla(words.slice(1).join(' ')) : [],
      ]);
      live.push(...olaShorter, ...nominatim);
    }
  }

  // Bengaluru results first, then outstation; drop anything absurdly far.
  const withKm = live
    .map((p) => ({ p, km: kmBetween(BLR_CENTER, p) }))
    .filter((x) => x.km <= MAX_KM);
  const city = withKm.filter((x) => x.km <= LOCAL_KM).map((x) => x.p);
  const outstation = withKm.filter((x) => x.km > LOCAL_KM).map((x) => x.p);

  const results = [];
  mergeUnique(results, pinned);
  mergeUnique(results, city);
  mergeUnique(results, local);
  mergeUnique(results, outstation);

  return rankByTypedLetters(q, results, pinned.length).slice(0, MAX_RESULTS);
}

// Letters and digits only, lower-cased: "New Gu" and "newgu" both -> "newgu".
const compact = (t) => (t || '').toLowerCase().replace(/[^a-z0-9]/g, '');

// How closely a result matches what was typed, ignoring spaces/punctuation:
//   3 — the place name starts with the typed letters ("newgu" -> New Guddadahalli)
//   2 — the place name contains them
//   1 — every typed word starts some word of the address
//   0 — anything else (still kept, just ranked last)
function letterMatchScore(q, p) {
  const typed = compact(q);
  const name = compact(p.name || p.address.split(',')[0]);
  if (name.startsWith(typed)) return 3;
  if (name.includes(typed)) return 2;
  const words = (p.address || '').toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
  const typedWords = q.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
  if (typedWords.every((w) => words.some((aw) => aw.startsWith(w)))) return 1;
  return 0;
}

// Stable sort by match score, so ties keep the Bengaluru-first order. Pinned
// landmarks (the first `pinnedCount` results) always stay on top.
function rankByTypedLetters(q, results, pinnedCount) {
  const pinned = results.slice(0, pinnedCount);
  const rest = results
    .slice(pinnedCount)
    .map((p, i) => ({ p, i, score: letterMatchScore(q, p) }))
    .sort((a, b) => b.score - a.score || a.i - b.i)
    .map((x) => x.p);
  return [...pinned, ...rest];
}

// Fetch precise coordinates for a curated locality when the user selects it.
// Falls back to the approximate curated centre if geocoding fails.
export async function refinePlace(entry) {
  try {
    const res = await fetch(
      `${NOMINATIM_URL}/search?format=jsonv2&addressdetails=0&limit=1` +
        `&countrycodes=in&viewbox=${BLR_VIEWBOX}&q=${encodeURIComponent(entry.address)}`,
      { headers: { Accept: 'application/json' } }
    );
    if (res.ok) {
      const data = await res.json();
      if (data[0]) return { lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon) };
    }
  } catch {
    // ignore — use the approximate centre below
  }
  return { lat: entry.lat, lng: entry.lng };
}

export async function geocodeAddress(address) {
  const results = await searchPlaces(address);
  if (!results.length) throw new Error('Could not locate that address');
  return results[0];
}

// Total driving distance in km for origin -> waypoints (in order) ->
// destination. Delegates to our server route (/api/distance), which tries
// Valhalla then OSRM and applies a small real-road buffer.
const routeKmCache = new Map();

export async function calcRouteKm(origin, destination, waypoints = []) {
  const points = [origin, ...waypoints, destination]
    .filter((p) => p && typeof p.lat === 'number' && typeof p.lng === 'number')
    .map((p) => ({ lat: p.lat, lng: p.lng }));

  if (points.length < 2) throw new Error('Please pick both a pickup and drop location');

  const key = points.map((p) => `${p.lat.toFixed(5)},${p.lng.toFixed(5)}`).join('|');
  if (routeKmCache.has(key)) return routeKmCache.get(key);

  const res = await fetch('/api/distance', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ points }),
  });

  const data = await res.json().catch(() => null);
  if (!res.ok || !data?.ok || typeof data.km !== 'number') {
    throw new Error(data?.error || 'Could not calculate distance for this route');
  }
  routeKmCache.set(key, data.km);
  return data.km;
}
// Turn coordinates (from the device's GPS or a map pin) into a readable
// address. Tries Ola Maps first, then OpenStreetMap Nominatim; if both fail
// the raw coordinates are used so the booking can still go ahead.
export async function reverseGeocode(lat, lng) {
  if (OLA_ENABLED) {
    const data = await fetchJson(
      `https://api.olamaps.io/places/v1/reverse-geocode?latlng=${lat},${lng}&api_key=${OLA_MAPS_API_KEY}`
    );
    const addr = data?.results?.[0]?.formatted_address;
    if (addr) return { address: addr, lat, lng };
  }
  const nom = await fetchJson(
    `${NOMINATIM_URL}/reverse?format=jsonv2&zoom=18&addressdetails=0&lat=${lat}&lon=${lng}`
  );
  if (nom?.display_name) return { address: nom.display_name, lat, lng };
  return { address: `${lat.toFixed(5)}, ${lng.toFixed(5)}`, lat, lng };
}

export { BLR_CENTER };

// Accuracy (metres) we treat as an exact pickup point.
export const TARGET_ACCURACY_M = 20;

// Get the device's position as precisely as possible. GPS fixes start coarse
// and tighten over a few seconds, so we watch the position and resolve as soon
// as a reading is within `targetAccuracy` metres, or after `maxWait` ms with
// the best reading seen so far. If high accuracy yields nothing at all (common
// on laptops), we fall back once to a network-based fix. Resolves with
// { lat, lng, accuracy }; rejects with the browser's GeolocationPositionError.
export function getDevicePosition({ targetAccuracy = TARGET_ACCURACY_M, maxWait = 20000 } = {}) {
  const geo = typeof navigator !== 'undefined' ? navigator.geolocation : null;
  if (!geo) return Promise.reject({ code: 0, message: 'unsupported' });

  const toFix = (pos) => ({
    lat: pos.coords.latitude,
    lng: pos.coords.longitude,
    accuracy: pos.coords.accuracy,
  });

  const precise = new Promise((resolve, reject) => {
    let best = null;
    let done = false;
    const finish = (fn, arg) => {
      if (done) return;
      done = true;
      geo.clearWatch(watchId);
      clearTimeout(timer);
      fn(arg);
    };
    const watchId = geo.watchPosition(
      (pos) => {
        const fix = toFix(pos);
        if (!best || fix.accuracy < best.accuracy) best = fix;
        if (fix.accuracy <= targetAccuracy) finish(resolve, fix);
      },
      (err) => {
        // Keep waiting on transient errors if we already have something.
        if (err.code === 1 || !best) finish(reject, err);
      },
      { enableHighAccuracy: true, timeout: maxWait, maximumAge: 0 }
    );
    const timer = setTimeout(() => {
      if (best) finish(resolve, best);
      else finish(reject, { code: 3, message: 'timeout' });
    }, maxWait);
  });

  return precise.catch((err) => {
    if (err?.code === 1) throw err; // PERMISSION_DENIED — retrying won't help
    return new Promise((resolve, reject) =>
      geo.getCurrentPosition((pos) => resolve(toFix(pos)), reject, {
        enableHighAccuracy: false,
        timeout: 15000,
        maximumAge: 5 * 60000,
      })
    );
  });
}
