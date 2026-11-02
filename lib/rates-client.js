'use client';

// Browser-side cache for /api/rates.
//
// The home page warms this up in the background, so by the time the user
// taps "Explore Cabs" the rates are usually already in memory and the cab
// list renders instantly. A short sessionStorage copy also makes back/forward
// navigation and the booking page instant. Admin edits show up within
// MAX_AGE_MS (or on a fresh tab).

const KEY = 'ntt_rates_v1';
const MAX_AGE_MS = 5 * 60 * 1000;

let memory = null; // { at, data }
let inflight = null;

function readSession() {
  try {
    const raw = sessionStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && parsed.data ? parsed : null;
  } catch {
    return null;
  }
}

function fresh(entry) {
  return entry && Date.now() - entry.at < MAX_AGE_MS;
}

/** Returns cached rates synchronously if we have fresh ones, else null. */
export function peekRates() {
  if (fresh(memory)) return memory.data;
  if (typeof window === 'undefined') return null;
  const s = readSession();
  if (fresh(s)) {
    memory = s;
    return s.data;
  }
  return null;
}

export function getRates() {
  const cached = peekRates();
  if (cached) return Promise.resolve(cached);
  if (inflight) return inflight;

  inflight = fetch('/api/rates')
    .then((r) => {
      if (!r.ok) throw new Error('Could not load rates');
      return r.json();
    })
    .then((data) => {
      memory = { at: Date.now(), data };
      try {
        sessionStorage.setItem(KEY, JSON.stringify(memory));
      } catch {
        // storage full / disabled — memory cache still works
      }
      return data;
    })
    .finally(() => {
      inflight = null;
    });
  return inflight;
}

/** Fire-and-forget warm-up, e.g. from the search form. */
export function prefetchRates() {
  getRates().catch(() => {});
}
