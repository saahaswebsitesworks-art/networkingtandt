'use client';

import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Image from 'next/image';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import VehicleCard, { getVehicleImage } from '@/components/VehicleCard';
import CabLoader from '@/components/CabLoader';
import {
  TRIP_TYPES,
  vehiclesForTripType,
  calculatePrice,
  formatINR,
  isEnquiryVehicle,
  AIRPORT_ZONE_RADIUS_KM,
} from '@/lib/pricing';
import { groupVehicles, getGroupLabel } from '@/lib/vehicleGrouping';
import { getRates, peekRates } from '@/lib/rates-client';

function SelectCarsInner() {
  const router = useRouter();
  const params = useSearchParams();
  const [rates, setRates] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const cardRefs = useRef(new Map());

  const tripType = params.get('tripType') || 'airport';
  const pickup = params.get('pickup') || '';
  const drop = params.get('drop') || '';
  const date = params.get('date') || '';
  const time = params.get('time') || '';
  const returnDate = params.get('returnDate') || '';
  const km = Number(params.get('km')) || 0;
  const outsideZone = params.get('zone') === 'out';
  const stops = (() => {
    try {
      return JSON.parse(params.get('stops') || '[]');
    } catch {
      return [];
    }
  })();

  const days = (() => {
    if (tripType !== 'outstation' || !date || !returnDate) return 1;
    const diff = Math.round((new Date(returnDate) - new Date(date)) / (1000 * 60 * 60 * 24));
    return diff > 0 ? diff + 1 : 1;
  })();

  useEffect(() => {
    // Rates are usually already cached (prefetched from the search form), so
    // this resolves instantly; otherwise the animated loader shows.
    const cached = peekRates();
    if (cached) {
      setRates(cached);
      setLoading(false);
      return;
    }
    getRates()
      .then(setRates)
      .catch(() => setLoadError(true))
      .finally(() => setLoading(false));
  }, []);

  const tripTypeLabel = TRIP_TYPES.find((t) => t.id === tripType)?.label || tripType;
  const onewayRate = tripType === 'airport' && outsideZone;

  // Regular cabs for this trip type, plus every group vehicle (mini bus / bus)
  // listed separately as "on enquiry" so customers can request a quote here.
  const { cabGroups, enquiryGroups } = useMemo(() => {
    if (!rates) return { cabGroups: [], enquiryGroups: [] };
    const cabs = vehiclesForTripType(rates.vehicles, tripType).filter((v) => !isEnquiryVehicle(v));
    const enquiry = Object.entries(rates.vehicles || {})
      .map(([id, v]) => ({ id, ...v }))
      .filter(isEnquiryVehicle)
      .sort((a, b) => (a.seats || 0) - (b.seats || 0));
    return { cabGroups: groupVehicles(cabs), enquiryGroups: groupVehicles(enquiry) };
  }, [rates, tripType]);
  const groups = [...cabGroups, ...enquiryGroups];

  useEffect(() => {
    router.prefetch('/booking');
  }, [router]);

  function handleSelect({ vehicleId, localPackageIdx, price }) {
    const next = new URLSearchParams(params.toString());
    next.set('vehicleId', vehicleId);
    next.set('localPackageIdx', String(localPackageIdx));
    router.push(`/booking?${next.toString()}`);
  }

  function handleStoryClick(baseId) {
    setSelectedId(baseId);
    const node = cardRefs.current.get(baseId);
    if (node) {
      node.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  return (
    <main>
      <Header />
      <div className="bg-mist">
        <div className="mx-auto max-w-5xl px-5 py-6">
          <button
            onClick={() => router.push('/')}
            className="focus-ring text-sm font-semibold text-route-teal hover:underline"
          >
            ← Modify search
          </button>
          <h1 className="mt-2 font-display text-2xl font-bold text-asphalt sm:text-3xl">
            {[pickup, ...stops, drop].filter(Boolean).join(' → ')}
          </h1>
          <p className="mt-1 text-sm text-asphalt/60">
            {tripTypeLabel} · {date} {time} {tripType === 'outstation' ? `· ${days} day(s)` : ''}
            {km ? ` · ${km} km` : ''}
          </p>
          {onewayRate && (
            <p className="mt-2 inline-flex rounded-full bg-route-teal/10 px-3 py-1 text-xs font-semibold text-route-teal">
              Beyond {AIRPORT_ZONE_RADIUS_KM} km of MG Road — priced at one-way drop rates
            </p>
          )}
        </div>
      </div>

      <div className="mx-auto max-w-5xl px-5 py-8">
        {loading ? (
          <CabLoader />
        ) : loadError || groups.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-black/10 bg-white p-10 text-center text-sm text-asphalt/50">
            {loadError
              ? 'We couldn’t load cabs right now. Please refresh, or call / WhatsApp us directly.'
              : 'No vehicles are configured for this trip type yet. Please call or WhatsApp us directly.'}
          </div>
        ) : (
          <>
            <div className="-mx-5 mb-6 flex gap-4 overflow-x-auto px-5 pb-2 [scrollbar-width:none]">
              {groups.map((group) => {
                const primary = group.variants[0];
                const storyPrice = calculatePrice({
                  vehicles: rates.vehicles,
                  vehicleId: primary.id,
                  tripType,
                  km,
                  outsideZone,
                  days,
                  localPackageIdx: 0,
                  gstRate: rates.settings?.gstRate,
                });
                const label = getGroupLabel(group);
                const active = selectedId === group.baseId;
                return (
                  <button
                    key={group.baseId}
                    type="button"
                    onClick={() => handleStoryClick(group.baseId)}
                    className="focus-ring flex shrink-0 flex-col items-center gap-1 rounded-xl"
                  >
                    <div
                      className={`relative h-16 w-16 shrink-0 overflow-hidden rounded-full border-2 bg-white p-1.5 shadow-sm transition ${
                        active ? 'border-route-teal' : 'border-black/10'
                      }`}
                    >
                      <Image src={getVehicleImage(primary)} alt={label} fill sizes="64px" className="object-contain p-1" />
                    </div>
                    <span
                      className={`max-w-[76px] truncate text-xs font-semibold ${
                        active ? 'text-route-teal' : 'text-asphalt/70'
                      }`}
                    >
                      {label}
                    </span>
                    <span className={`text-[11px] font-bold ${storyPrice?.enquiryOnly ? 'text-route-teal' : 'text-asphalt/80'}`}>
                      {storyPrice?.enquiryOnly ? 'Enquiry' : formatINR(storyPrice?.subtotal)}
                    </span>
                  </button>
                );
              })}
            </div>

            {[
              { key: 'cabs', title: cabGroups.length ? 'Available cabs' : null, list: cabGroups },
              {
                key: 'enquiry',
                title: 'Mini bus & bus — on enquiry',
                hint: 'Tell us your trip and we’ll call you back with the best quote.',
                list: enquiryGroups,
              },
            ]
              .filter((section) => section.list.length)
              .map((section, sIdx) => (
                <section key={section.key} className={sIdx > 0 ? 'mt-10' : ''}>
                  {section.title && (
                    <div className="mb-3 flex items-end justify-between gap-3">
                      <div>
                        <h2 className="font-display text-base font-bold text-asphalt">{section.title}</h2>
                        {section.hint && <p className="text-xs text-asphalt/50">{section.hint}</p>}
                      </div>
                      <span className="shrink-0 text-xs font-semibold text-asphalt/40">
                        {section.list.length} option{section.list.length > 1 ? 's' : ''}
                      </span>
                    </div>
                  )}
                  <div className="space-y-4">
                    {section.list.map((group, idx) => (
                      <div
                        key={group.baseId}
                        ref={(node) => {
                          if (node) cardRefs.current.set(group.baseId, node);
                        }}
                        className={`card-in rounded-2xl transition ${
                          selectedId === group.baseId ? 'ring-2 ring-route-teal ring-offset-2' : ''
                        }`}
                        style={{ animationDelay: `${Math.min(idx, 6) * 60}ms` }}
                      >
                        <VehicleCard
                          group={group}
                          vehicles={rates.vehicles}
                          tripType={tripType}
                          km={km}
                          outsideZone={outsideZone}
                          days={days}
                          gstRate={rates.settings?.gstRate}
                          onSelect={handleSelect}
                          priority={sIdx === 0 && idx < 2}
                        />
                      </div>
                    ))}
                  </div>
                </section>
              ))}
          </>
        )}
      </div>
      <Footer />
    </main>
  );
}

export default function SelectCarsPage() {
  return (
    <Suspense fallback={null}>
      <SelectCarsInner />
    </Suspense>
  );
}