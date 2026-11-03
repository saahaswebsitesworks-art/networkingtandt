// -----------------------------------------------------------------------
// Networking Tours & Travels — fare calculator
//
// This file is now purely functional: it takes the vehicle rate data as a
// parameter instead of importing a hardcoded list, because rates are
// managed live from /admin/rates and stored in Neon Postgres (see
// lib/rates-store.js). See lib/default-rates.js for the original numbers
// you gave us, used only to seed the store the first time.
//
// Notes / assumptions baked into the math:
// - Airport, outstation & one-way are all tiered: distance up to the
//   minimum km is charged at the base ratePerKm, and any distance beyond
//   that minimum is charged at that section's own extraRatePerKm (set in
//   the admin rates editor). If extraRatePerKm isn't set on a vehicle yet
//   (older data), we fall back to the base ratePerKm so nothing breaks.
// - "add X rs per km + Y rs" on local packages is applied as: extra-km rate
//   (beyond the package km) + extra-hour rate (beyond the package hours) —
//   the standard convention cab operators use.
// - Outstation & one-way fares include the per-km rate + Driver Allowance
//   (DA). Toll, state tax, permits & parking are shown as "extra, pay as
//   applicable" since they vary trip to trip.
// - GST is added on top of every computed fare, at the rate configured in
//   admin settings (default 5%).
// -----------------------------------------------------------------------

export const TRIP_TYPES = [
  { id: 'airport', label: 'Airport Transfer' },
  { id: 'local', label: 'Local / Sightseeing' },
  { id: 'outstation', label: 'Outstation (Round Trip)' },
  { id: 'oneway', label: 'One Way Drop' },
  { id: 'group', label: 'Bus / Tempo Traveller (Enquiry)' },
];

// Airport service zone: a radius around MG Road (city centre). An airport
// trip whose pickup or drop lies beyond this radius is priced as a one-way drop.
export const AIRPORT_ZONE_CENTER = { lat: 12.9756, lng: 77.6066 }; // MG Road, Bengaluru
export const AIRPORT_ZONE_RADIUS_KM = 45;

// Straight-line (great-circle) distance in km between two {lat, lng} points.
export function haversineKm(a, b) {
  const R = 6371;
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/** True if any of the given points lies outside the MG Road airport zone. */
export function isOutsideAirportZone(points = []) {
  return points.some(
    (p) =>
      p && Number.isFinite(p.lat) && Number.isFinite(p.lng) &&
      haversineKm(AIRPORT_ZONE_CENTER, p) > AIRPORT_ZONE_RADIUS_KM
  );
}

/**
 * The trip type actually used for pricing. An "airport" trip with a pickup or
 * drop outside the MG Road zone is charged at one-way rates (when the vehicle
 * has them).
 */
export function effectiveTripType(tripType, outsideZone, vehicle) {
  if (tripType === 'airport' && outsideZone && (!vehicle || vehicle.oneWay)) {
    return 'oneway';
  }
  return tripType;
}

// Only vehicles explicitly flagged "enquiry only" in admin (mini buses /
// buses). Cabs may also list 'group' in tripTypes so they appear on the
// group-booking page — that must NOT hide their price.
export function isEnquiryVehicle(v) {
  return !!v?.enquiryOnly;
}

export function vehiclesForTripType(vehicles, tripType) {
  return Object.entries(vehicles || {})
    .filter(([, v]) => v.tripTypes?.includes(tripType))
    .map(([id, v]) => ({ id, ...v }));
}

const round = (n) => Math.round(n);

/**
 * Calculate a fare estimate.
 * params:
 *  - vehicles: the full { [id]: vehicleDef } map (from /api/rates)
 *  - vehicleId
 *  - tripType: airport | local | outstation | oneway | group
 *  - km: estimated total distance (number)
 *  - outsideZone: airport trip leaves the MG Road zone -> priced as one-way
 *  - days: number of days (outstation only, default 1)
 *  - localPackageIdx: index into vehicle.local.packages
 *  - gstRate: decimal GST rate, e.g. 0.05 for 5%
 */
export function calculatePrice({ vehicles, vehicleId, tripType: requestedTripType, km = 0, outsideZone = false, days = 1, localPackageIdx = 0, gstRate = 0.05 }) {
  const v = vehicles?.[vehicleId];
  if (!v) return { error: 'Unknown vehicle' };
  if (isEnquiryVehicle(v) || requestedTripType === 'group') {
    return { enquiryOnly: true, label: v.label };
  }
  const tripType = effectiveTripType(requestedTripType, outsideZone, v);

  const breakdown = [];
  let subtotal = 0;
  const safeKm = Math.max(0, Number(km) || 0);
  const safeDays = Math.max(1, Number(days) || 1);

  if (tripType === 'airport') {
    if (!v.airport) return { error: `${v.label} is not available for airport transfers` };
    if (v.airport.flat) {
      subtotal = v.airport.flat;
      breakdown.push({ label: `Airport transfer package (up to ${v.airport.minKm} km)`, amount: subtotal });
      const extraRate = v.airport.extraRatePerKm ?? v.local?.extraKmRate;
      if (safeKm > v.airport.minKm && extraRate) {
        const extraKm = safeKm - v.airport.minKm;
        const extraAmt = extraKm * extraRate;
        subtotal += extraAmt;
        breakdown.push({ label: `Extra ${extraKm} km x ₹${extraRate}/km`, amount: extraAmt });
      }
    } else {
      const baseKm = v.airport.minKm;
      const baseAmt = baseKm * v.airport.ratePerKm;
      if (safeKm > baseKm) {
        const extraKm = safeKm - baseKm;
        // Fall back to the base rate for vehicles saved before this field existed.
        const extraRate = v.airport.extraRatePerKm ?? v.airport.ratePerKm;
        const extraAmt = extraKm * extraRate;
        subtotal = baseAmt + extraAmt;
        breakdown.push({ label: `${baseKm} km x ₹${v.airport.ratePerKm}/km (minimum)`, amount: baseAmt });
        breakdown.push({ label: `Extra ${extraKm} km x ₹${extraRate}/km`, amount: extraAmt });
      } else {
        subtotal = baseAmt;
        breakdown.push({ label: `${baseKm} km x ₹${v.airport.ratePerKm}/km (min ${baseKm} km)`, amount: baseAmt });
      }
    }
  } else if (tripType === 'local') {
    if (!v.local?.packages?.length) return { error: `${v.label} is not available for local rentals` };
    const pkg = v.local.packages[localPackageIdx] || v.local.packages[0];
    subtotal = pkg.price;
    breakdown.push({ label: `${pkg.hrs} hrs / ${pkg.km} km package`, amount: pkg.price });
    if (safeKm > pkg.km) {
      const extraKm = safeKm - pkg.km;
      const extraAmt = extraKm * v.local.extraKmRate;
      subtotal += extraAmt;
      breakdown.push({ label: `Extra ${extraKm} km x ₹${v.local.extraKmRate}/km`, amount: extraAmt });
    }
    breakdown.push({ label: `Extra hour beyond ${pkg.hrs} hrs, if any: ₹${v.local.extraHrRate}/hr (charged as used)`, amount: null });
  } else if (tripType === 'outstation') {
    if (!v.outstation) return { error: `${v.label} is not available for outstation trips` };
    const totalMinKm = v.outstation.minKmPerDay * safeDays;
    const dayLabel = `${safeDays} day${safeDays > 1 ? 's' : ''}`;
    let fare;
    if (safeKm > totalMinKm) {
      const baseAmt = totalMinKm * v.outstation.ratePerKm;
      const extraKm = safeKm - totalMinKm;
      const extraRate = v.outstation.extraRatePerKm ?? v.outstation.ratePerKm;
      const extraAmt = extraKm * extraRate;
      fare = baseAmt + extraAmt;
      breakdown.push({
        label: `${totalMinKm} km x ₹${v.outstation.ratePerKm}/km (minimum for ${dayLabel})`,
        amount: baseAmt,
      });
      breakdown.push({ label: `Extra ${extraKm} km x ₹${extraRate}/km`, amount: extraAmt });
    } else {
      fare = totalMinKm * v.outstation.ratePerKm;
      breakdown.push({
        label: `${totalMinKm} km x ₹${v.outstation.ratePerKm}/km (min ${totalMinKm} km for ${dayLabel})`,
        amount: fare,
      });
    }
    const da = v.outstation.da * safeDays;
    subtotal = fare + da;
    breakdown.push({ label: `Driver Allowance (₹${v.outstation.da} x ${dayLabel})`, amount: da });
    breakdown.push({ label: 'Toll, state tax & parking — extra, pay as applicable', amount: null });
  } else if (tripType === 'oneway') {
    if (!v.oneWay) return { error: `${v.label} is not available for one-way drops` };
    let fare;
    if (safeKm > v.oneWay.minKm) {
      const baseAmt = v.oneWay.minKm * v.oneWay.ratePerKm;
      const extraKm = safeKm - v.oneWay.minKm;
      const extraRate = v.oneWay.extraRatePerKm ?? v.oneWay.ratePerKm;
      const extraAmt = extraKm * extraRate;
      fare = baseAmt + extraAmt;
      breakdown.push({
        label: `${v.oneWay.minKm} km x ₹${v.oneWay.ratePerKm}/km (minimum)`,
        amount: baseAmt,
      });
      breakdown.push({ label: `Extra ${extraKm} km x ₹${extraRate}/km`, amount: extraAmt });
    } else {
      fare = v.oneWay.minKm * v.oneWay.ratePerKm;
      breakdown.push({
        label: `${v.oneWay.minKm} km x ₹${v.oneWay.ratePerKm}/km (min ${v.oneWay.minKm} km)`,
        amount: fare,
      });
    }
    subtotal = fare + v.oneWay.da;
    breakdown.push({ label: `Driver Allowance`, amount: v.oneWay.da });
    breakdown.push({ label: 'Toll, state tax & parking — extra, pay as applicable', amount: null });
  } else {
    return { error: 'Unknown trip type' };
  }

  const gst = round(subtotal * gstRate);
  const total = round(subtotal + gst);

  return {
    breakdown,
    tripType, // effective trip type used for pricing (airport outside MG Road zone -> oneway)
    subtotal: round(subtotal),
    gstRate,
    gst,
    total,
  };
}

export function formatINR(n) {
  if (n === null || n === undefined || Number.isNaN(n)) return '—';
  return '₹' + Number(n).toLocaleString('en-IN');
}