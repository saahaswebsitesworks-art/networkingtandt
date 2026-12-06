'use client';

import { useEffect, useRef, useState } from 'react';
import { reverseGeocode, BLR_CENTER, getDevicePosition, TARGET_ACCURACY_M } from '@/lib/geo';

// MapLibre GL is loaded from a CDN only when the map is opened, so it adds
// nothing to the normal page load. The basemap is OpenFreeMap's "liberty"
// style: OpenStreetMap data as crisp vector tiles, with no API key, no billing
// account and no usage limits.
const MAPLIBRE_VERSION = '4.7.1';
const MAPLIBRE_CSS = `https://unpkg.com/maplibre-gl@${MAPLIBRE_VERSION}/dist/maplibre-gl.css`;
const MAPLIBRE_JS = `https://unpkg.com/maplibre-gl@${MAPLIBRE_VERSION}/dist/maplibre-gl.js`;
const MAP_STYLE = 'https://tiles.openfreemap.org/styles/liberty';

let maplibrePromise = null;
function loadMapLibre() {
  if (typeof window === 'undefined') return Promise.reject(new Error('no window'));
  if (window.maplibregl) return Promise.resolve(window.maplibregl);
  if (maplibrePromise) return maplibrePromise;
  maplibrePromise = new Promise((resolve, reject) => {
    if (!document.querySelector(`link[href="${MAPLIBRE_CSS}"]`)) {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = MAPLIBRE_CSS;
      document.head.appendChild(link);
    }
    const script = document.createElement('script');
    script.src = MAPLIBRE_JS;
    script.async = true;
    script.onload = () => resolve(window.maplibregl);
    script.onerror = () => {
      maplibrePromise = null;
      reject(new Error('Could not load the map'));
    };
    document.body.appendChild(script);
  });
  return maplibrePromise;
}

// GeoJSON polygon approximating a circle of `radius` metres around a point.
function circlePolygon(lat, lng, radius, steps = 64) {
  const coords = [];
  const dLat = radius / 111320;
  const dLng = radius / (111320 * Math.cos((lat * Math.PI) / 180));
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * 2 * Math.PI;
    coords.push([lng + dLng * Math.cos(a), lat + dLat * Math.sin(a)]);
  }
  return { type: 'Feature', geometry: { type: 'Polygon', coordinates: [coords] }, properties: {} };
}

const ZOOM_AREA = 15.5; // neighbourhood view
const ZOOM_EXACT = 17.5; // building-level view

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
      let p;
      try {
        p = await reverseGeocode(lat, lng);
      } catch {
        p = { address: `${lat.toFixed(5)}, ${lng.toFixed(5)}`, lat, lng };
      }
      if (id === reqRef.current && !cancelled) {
        setPlace(p);
        setResolving(false);
      }
    }

    loadMapLibre()
      .then((maplibregl) => {
        if (cancelled || !mapEl.current) return;
        const map = new maplibregl.Map({
          container: mapEl.current,
          style: MAP_STYLE,
          center: [start.lng, start.lat],
          zoom: start.address || start.accuracy ? ZOOM_EXACT : ZOOM_AREA,
          maxZoom: 19.5,
          pitchWithRotate: false,
          dragRotate: false,
          touchPitch: false,
          attributionControl: { compact: true },
        });
        map.touchZoomRotate.disableRotation();
        map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'bottom-left');
        map.on('moveend', () => {
          const c = map.getCenter();
          lookup(c.lat, c.lng);
        });
        let loaded = false;
        map.on('load', () => {
          loaded = true;
          map.addSource('accuracy', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
          map.addLayer({
            id: 'accuracy-fill',
            type: 'fill',
            source: 'accuracy',
            paint: { 'fill-color': '#2563EB', 'fill-opacity': 0.12 },
          });
          map.addLayer({
            id: 'accuracy-line',
            type: 'line',
            source: 'accuracy',
            paint: { 'line-color': '#2563EB', 'line-width': 1 },
          });
          if (start.accuracy) showAccuracy(start);
        });
        map.on('error', (e) => {
          // Tile hiccups are retried by MapLibre; only surface a failed style load.
          if (!loaded && !cancelled) setError('Could not load the map. Check your connection.');
          console.warn('Map error', e?.error);
        });
        mapRef.current = map;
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
    const src = mapRef.current?.getSource('accuracy');
    if (src) src.setData(circlePolygon(fix.lat, fix.lng, fix.accuracy));
  }

  function locateMe() {
    if (!mapRef.current || locating) return;
    setError('');
    setHint('Getting a precise GPS fix…');
    setLocating(true);
    getDevicePosition()
      .then((fix) => {
        mapRef.current?.flyTo({ center: [fix.lng, fix.lat], zoom: ZOOM_EXACT, duration: 800 });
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
        {/* Live address under the pin */}
        <div className="absolute left-3 right-3 top-3 z-[500] rounded-lg border border-black/15 bg-white px-3 py-2.5 shadow-sm">
          <p className="truncate text-sm text-asphalt">
            {resolving ? <span className="text-asphalt/50">Finding address…</span> : place?.address || '—'}
          </p>
        </div>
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
          className="disabled:opacity-60 focus-ring absolute bottom-10 right-3 z-[500] flex h-10 w-10 items-center justify-center rounded-full bg-white text-asphalt shadow-md"
        >
          <LocateIcon />
        </button>
        {hint && !error && (
          <div className="absolute left-3 right-3 top-[3.75rem] z-[500] rounded-lg bg-white/95 px-3 py-2 text-xs text-asphalt shadow">
            {hint}
          </div>
        )}
        {error && (
          <div className="absolute left-3 right-3 top-[3.75rem] z-[500] rounded-lg bg-white/95 px-3 py-2 text-xs text-red-600 shadow">
            {error}
          </div>
        )}
      </div>

      <div className="bg-white px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3">
        <button
          type="button"
          disabled={resolving || !place}
          onClick={() => onConfirm(place)}
          className="focus-ring w-full rounded-lg bg-route-teal py-3.5 text-base font-semibold text-white disabled:opacity-50"
        >
          Confirm Location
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
