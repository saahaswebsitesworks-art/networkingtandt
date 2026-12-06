'use client';

import { useEffect, useRef, useState } from 'react';
import { reverseGeocode, BLR_CENTER, getDevicePosition, TARGET_ACCURACY_M } from '@/lib/geo';

// Leaflet is loaded from a CDN only when the map is opened, so it adds
// nothing to the normal page load. Tiles come from OpenStreetMap (keyless).
const LEAFLET_VERSION = '1.9.4';
const LEAFLET_CSS = `https://unpkg.com/leaflet@${LEAFLET_VERSION}/dist/leaflet.css`;
const LEAFLET_JS = `https://unpkg.com/leaflet@${LEAFLET_VERSION}/dist/leaflet.js`;

let leafletPromise = null;
function loadLeaflet() {
  if (typeof window === 'undefined') return Promise.reject(new Error('no window'));
  if (window.L) return Promise.resolve(window.L);
  if (leafletPromise) return leafletPromise;
  leafletPromise = new Promise((resolve, reject) => {
    if (!document.querySelector(`link[href="${LEAFLET_CSS}"]`)) {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = LEAFLET_CSS;
      document.head.appendChild(link);
    }
    const script = document.createElement('script');
    script.src = LEAFLET_JS;
    script.async = true;
    script.onload = () => resolve(window.L);
    script.onerror = () => {
      leafletPromise = null;
      reject(new Error('Could not load the map'));
    };
    document.body.appendChild(script);
  });
  return leafletPromise;
}

/**
 * Full-screen "pick on map" sheet. The pin stays fixed in the centre; the
 * user drags the map under it, and the address under the pin is shown live.
 *
 * props:
 *  - title: header text, e.g. "Enter pickup location"
 *  - initial: { lat, lng, accuracy? } to centre on (defaults to Bengaluru);
 *    when `accuracy` is given, a circle shows the GPS uncertainty
 *  - hint: optional message shown over the map
 *  - onConfirm({ address, lat, lng })
 *  - onClose()
 */
export default function MapPicker({ title = 'Choose on map', initial, hint: initialHint, onConfirm, onClose }) {
  const mapEl = useRef(null);
  const mapRef = useRef(null);
  const reqRef = useRef(0);
  const circleRef = useRef(null);
  const [hint, setHint] = useState(initialHint || '');
  const [locating, setLocating] = useState(false);
  const [place, setPlace] = useState(null);
  const [resolving, setResolving] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    const start = initial && Number.isFinite(initial.lat) ? initial : BLR_CENTER;

    async function lookup(lat, lng) {
      const id = ++reqRef.current;
      setResolving(true);
      const p = await reverseGeocode(lat, lng);
      if (id === reqRef.current && !cancelled) {
        setPlace(p);
        setResolving(false);
      }
    }

    loadLeaflet()
      .then((L) => {
        if (cancelled || !mapEl.current) return;
        const map = L.map(mapEl.current, { zoomControl: false }).setView([start.lat, start.lng], start.accuracy ? 18 : 16);
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          maxZoom: 19,
          attribution: '&copy; OpenStreetMap contributors',
        }).addTo(map);
        L.control.zoom({ position: 'bottomright' }).addTo(map);
        map.on('moveend', () => {
          const c = map.getCenter();
          lookup(c.lat, c.lng);
        });
        mapRef.current = map;
        if (start.accuracy) showAccuracy(start);
        lookup(start.lat, start.lng);
      })
      .catch((e) => !cancelled && setError(e.message));

    return () => {
      cancelled = true;
      mapRef.current?.remove();
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Close on Escape and stop the page behind from scrolling.
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  // Draw (or move) the blue circle showing how far off the GPS fix may be.
  function showAccuracy(fix) {
    const L = window.L;
    const map = mapRef.current;
    if (!L || !map) return;
    circleRef.current?.remove();
    circleRef.current = L.circle([fix.lat, fix.lng], {
      radius: fix.accuracy,
      color: '#2563EB',
      weight: 1,
      fillOpacity: 0.12,
      interactive: false,
    }).addTo(map);
  }

  function locateMe() {
    if (!mapRef.current || locating) return;
    setError('');
    setHint('Getting a precise GPS fix…');
    setLocating(true);
    getDevicePosition()
      .then((fix) => {
        mapRef.current?.setView([fix.lat, fix.lng], 18);
        showAccuracy(fix);
        setHint(
          fix.accuracy > TARGET_ACCURACY_M
            ? `GPS is accurate to about ${Math.round(fix.accuracy)} m. Drag the map so the pin sits on your exact spot.`
            : ''
        );
      })
      .catch((err) => {
        setHint('');
        setError(
          err?.code === 1
            ? 'Location access is blocked. Please allow it in your browser settings.'
            : 'Could not get your location. Turn on device location and try again.'
        );
      })
      .finally(() => setLocating(false));
  }

  return (
    <div className="fixed inset-0 z-[1000] flex flex-col bg-white" role="dialog" aria-modal="true" aria-label={title}>
      <div className="flex items-center gap-3 border-b border-black/10 px-4 py-3">
        <button type="button" onClick={onClose} aria-label="Back" className="focus-ring rounded-lg p-1 text-asphalt">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M19 12H5M12 19l-7-7 7-7" />
          </svg>
        </button>
        <h2 className="flex-1 text-center text-base font-semibold text-asphalt pr-8">{title}</h2>
      </div>

      <div className="relative flex-1">
        <div ref={mapEl} className="absolute inset-0" />
        {/* Fixed centre pin */}
        <div className="pointer-events-none absolute left-1/2 top-1/2 z-[500] -translate-x-1/2 -translate-y-full">
          <svg width="36" height="36" viewBox="0 0 24 24" className="drop-shadow-md">
            <path fill="#E11D48" d="M12 2C8.1 2 5 5.1 5 9c0 5.2 7 13 7 13s7-7.8 7-13c0-3.9-3.1-7-7-7z" />
            <circle cx="12" cy="9" r="2.6" fill="#fff" />
          </svg>
        </div>
        <button
          type="button"
          onClick={locateMe}
          aria-label="Go to my location"
          disabled={locating}
          className="disabled:opacity-60 focus-ring absolute bottom-24 right-3 z-[500] flex h-10 w-10 items-center justify-center rounded-full bg-white text-asphalt shadow-md"
        >
          <LocateIcon />
        </button>
        {hint && !error && (
          <div className="absolute left-3 right-3 top-3 z-[500] rounded-lg bg-white px-3 py-2 text-sm text-asphalt shadow">
            {hint}
          </div>
        )}
        {error && (
          <div className="absolute left-3 right-3 top-3 z-[500] rounded-lg bg-white px-3 py-2 text-sm text-red-600 shadow">
            {error}
          </div>
        )}
      </div>

      <div className="border-t border-black/10 bg-white px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3">
        <p className="mb-3 min-h-[2.5rem] text-sm leading-snug text-asphalt">
          {resolving ? <span className="text-asphalt/50">Finding address…</span> : place?.address}
        </p>
        <button
          type="button"
          disabled={resolving || !place}
          onClick={() => onConfirm(place)}
          className="focus-ring w-full rounded-xl bg-route-teal py-3 text-sm font-semibold text-white disabled:opacity-50"
        >
          Confirm location
        </button>
      </div>
    </div>
  );
}

export function LocateIcon(props) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" {...props}>
      <circle cx="12" cy="12" r="3.5" />
      <circle cx="12" cy="12" r="7.5" />
      <path d="M12 1.5v3M12 19.5v3M1.5 12h3M19.5 12h3" strokeLinecap="round" />
    </svg>
  );
}
