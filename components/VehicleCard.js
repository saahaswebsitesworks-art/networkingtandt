'use client';

import { useMemo, useState } from 'react';
import Image from 'next/image';
import { calculatePrice, formatINR } from '@/lib/pricing';
import { seatLabel } from '@/lib/seat-label';
import { hasMultipleVariants, getGroupLabel, getVariantToggleLabel } from '@/lib/vehicleGrouping';

export const VEHICLE_IMAGE_MAP = {
  sedan: '/images/sedan.webp',
  suv: '/images/suv.webp',
  innova: '/images/innovacrysta.webp',
  innovacrysta: '/images/innovacrysta.webp',
  crysta: '/images/innovacrysta.webp',
  tt: '/images/tt.webp',
  traveller: '/images/tt.webp',
  tempo: '/images/tt.webp',
  bus: '/images/bus.webp',
};

export function getVehicleImage(vehicle) {
  const key = (vehicle.id || vehicle.type || vehicle.label || '').toLowerCase();
  const match = Object.keys(VEHICLE_IMAGE_MAP).find((k) => key.includes(k));
  return VEHICLE_IMAGE_MAP[match] || '/images/sedan.webp';
}

// (toggle-button labels are now derived per-vehicle via getVariantToggleLabel,
// so they stay correct even if an id doesn't match its label)

/**
 * VehicleCard now renders one logical vehicle "group" rather than a single
 * raw rate entry. For most vehicles (sedan, suv, innova, bus, ...) a group
 * has exactly one variant and the card behaves exactly as before.
 *
 * For Tempo Traveller, the group may contain both `tt_ac` and `tt_nonac`,
 * in which case an AC / Non-AC toggle is rendered and the selected variant
 * drives pricing, labels, and the id passed to onSelect.
 *
 * Props:
 *   group: { baseId: string, variants: Vehicle[] }  (from groupVehicles)
 *   vehicles: full raw vehicles array (unchanged, passed through to calculatePrice)
 *   tripType, km, days, gstRate, onSelect: unchanged
 */
function SeatIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  );
}
function BagIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <rect x="4" y="7" width="16" height="13" rx="2" />
      <path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2" />
    </svg>
  );
}
function SnowIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M12 2v20M4.9 4.9l14.2 14.2M2 12h20M4.9 19.1L19.1 4.9" />
    </svg>
  );
}

function Chip({ icon: Icon, children }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-mist px-2.5 py-1 text-[11px] font-semibold text-asphalt/70">
      {Icon && <Icon className="h-3.5 w-3.5 text-route-teal" />}
      {children}
    </span>
  );
}

function ToggleRow({ items, activeKey, onPick }) {
  return (
    <div className="mt-3 inline-flex flex-wrap gap-1 rounded-full bg-mist p-1">
      {items.map((it) => (
        <button
          key={it.key}
          type="button"
          onClick={() => onPick(it.key)}
          className={`focus-ring rounded-full px-3 py-1 text-xs font-semibold transition ${
            activeKey === it.key ? 'bg-white text-route-teal shadow-sm' : 'text-asphalt/55 hover:text-asphalt'
          }`}
        >
          {it.label}
        </button>
      ))}
    </div>
  );
}

// Full-width row of local packages (4 hrs / 40 km, 8 hrs / 80 km, ...), one
// equal-width radio box each, so it stays on one line even on small phones.
function PackageBar({ packages, activeIdx, onPick, name }) {
  return (
    <div role="radiogroup" aria-label="Choose package" className="grid gap-2" style={{ gridTemplateColumns: `repeat(${packages.length}, minmax(0, 1fr))` }}>
      {packages.map((p, idx) => {
        const selected = idx === activeIdx;
        return (
          <label
            key={idx}
            className={`flex cursor-pointer items-center gap-1.5 rounded-xl border-2 px-2 py-2 transition sm:gap-2 sm:px-3 ${
              selected ? 'border-route-teal bg-route-teal/5' : 'border-black/10 bg-white hover:border-route-teal/40'
            }`}
          >
            <input
              type="radio"
              name={name}
              checked={selected}
              onChange={() => onPick(idx)}
              className="h-4 w-4 shrink-0 accent-route-teal"
            />
            <span className="min-w-0 leading-tight">
              <span className={`block whitespace-nowrap text-sm font-bold ${selected ? 'text-route-teal' : 'text-asphalt'}`}>
                {p.hrs} hrs
              </span>
              <span className="block whitespace-nowrap text-[11px] text-asphalt/55">{p.km} km</span>
            </span>
          </label>
        );
      })}
    </div>
  );
}

export default function VehicleCard({ group, vehicles, tripType, km, outsideZone = false, days, gstRate, onSelect, priority = false }) {
  const variants = group.variants;
  const isMultiVariant = hasMultipleVariants(group);

  // Default to whichever variant is actually the AC one, by content
  // (getVariantToggleLabel reads the vehicle's label, not its id — this
  // stays correct even if an id/label pair is mismatched in the data).
  const defaultVariant = variants.find((v) => getVariantToggleLabel(v) === 'AC') || variants[0];
  const [selectedVariantId, setSelectedVariantId] = useState(defaultVariant.id);
  const selectedVehicle = variants.find((v) => v.id === selectedVariantId) || variants[0];

  const [localPackageIdx, setLocalPackageIdx] = useState(0);
  const imageSrc = getVehicleImage(selectedVehicle);

  const price = useMemo(
    () =>
      calculatePrice({
        vehicles,
        vehicleId: selectedVehicle.id,
        tripType,
        km,
        outsideZone,
        days,
        localPackageIdx,
        gstRate,
      }),
    [vehicles, selectedVehicle.id, tripType, km, outsideZone, days, localPackageIdx, gstRate]
  );

  const enquiry = !!price?.enquiryOnly;
  const variantType = getVariantToggleLabel(selectedVehicle);
  const isAc = variantType === 'AC' || (!enquiry && variantType !== 'Non-AC');

  return (
    <div className="group grid gap-4 rounded-2xl border border-black/5 bg-white p-4 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-route-teal/20 hover:shadow-ticket sm:grid-cols-[1fr_auto] sm:items-center sm:p-5">
      <div className="flex flex-1 gap-4">
        <div className="relative h-24 w-32 shrink-0 overflow-hidden rounded-xl bg-gradient-to-br from-mist to-white sm:h-28 sm:w-40">
          <Image
            src={imageSrc}
            alt={selectedVehicle.label}
            fill
            sizes="(min-width: 640px) 160px, 128px"
            priority={priority}
            className="object-contain p-2 transition duration-300 group-hover:scale-105"
          />
          {enquiry && (
            <span className="absolute left-1.5 top-1.5 rounded-full bg-asphalt/85 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
              Group
            </span>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <h3 className="font-display text-lg font-bold leading-tight text-asphalt">{getGroupLabel(group)}</h3>
          {selectedVehicle.subLabel && (
            <p className="mt-0.5 truncate text-sm text-asphalt/50">{selectedVehicle.subLabel}</p>
          )}

          <div className="mt-2 flex flex-wrap gap-1.5">
            {seatLabel(getGroupLabel(group), selectedVehicle.seats) ? (
              <Chip icon={SeatIcon}>{seatLabel(getGroupLabel(group), selectedVehicle.seats)}</Chip>
            ) : null}
            {selectedVehicle.bags ? <Chip icon={BagIcon}>{selectedVehicle.bags} bags</Chip> : null}
            {isAc ? <Chip icon={SnowIcon}>AC</Chip> : variantType === 'Non-AC' ? <Chip>Non-AC</Chip> : null}
          </div>

          {isMultiVariant && (
            <ToggleRow
              items={variants.map((v) => ({ key: v.id, label: getVariantToggleLabel(v) }))}
              activeKey={selectedVariantId}
              onPick={setSelectedVariantId}
            />
          )}

          {price?.error && <p className="mt-2 text-xs font-medium text-amber-dark">{price.error}</p>}
        </div>
      </div>

      {/* Local packages: full-width bar under the car (below price on desktop) */}
      {tripType === 'local' && !enquiry && selectedVehicle.local?.packages?.length > 1 && (
        <div className="sm:order-last sm:col-span-2">
          <PackageBar
            packages={selectedVehicle.local.packages}
            activeIdx={localPackageIdx}
            onPick={setLocalPackageIdx}
            name={`pkg-${group.baseId || selectedVehicle.id}`}
          />
        </div>
      )}

      <div className="flex shrink-0 items-center justify-between gap-3 border-t border-black/5 pt-3 sm:flex-col sm:items-end sm:self-start sm:border-0 sm:pt-0">
        {enquiry ? (
          <div className="sm:text-right">
            <span className="font-display text-xl font-extrabold text-route-teal">Enquiry</span>
            <span className="block text-[11px] text-asphalt/45">Best quote on call</span>
          </div>
        ) : price?.subtotal !== undefined ? (
          <div className="sm:text-right">
            <span className="font-display text-2xl font-extrabold tracking-tight text-asphalt">{formatINR(price.subtotal)}</span>
            <span className="block text-[11px] text-asphalt/45">+ GST · pay now or later</span>
          </div>
        ) : (
          <span />
        )}
        <button
          type="button"
          disabled={!!price?.error}
          onClick={() => onSelect({ vehicleId: selectedVehicle.id, localPackageIdx, price })}
          className={`focus-ring rounded-full px-6 py-2.5 text-sm font-bold text-white shadow-sm transition active:scale-[0.98] disabled:opacity-40 ${
            enquiry ? 'bg-route-teal hover:bg-route-teal/90' : 'bg-amber hover:bg-amber-dark'
          }`}
        >
          {enquiry ? 'Send Enquiry' : 'Select Cab'}
        </button>
      </div>
    </div>
  );
}
