'use client';

import { useEffect, useRef, useState } from 'react';
import { searchPlaces, refinePlace, reverseGeocode, getDevicePosition, TARGET_ACCURACY_M } from '@/lib/geo';
import MapPicker, { LocateIcon } from './MapPicker';

/**
 * Free-text input with a live, Uber/Ola-style address-suggestion dropdown
 * (Ola Maps + OpenStreetMap, debounced). Covers every road, building, shop and
 * office across Bengaluru, plus outstation places.
 *
 * props:
 *  - value: current text
 *  - onChange(text): fired on every keystroke (also clears the resolved place)
 *  - onPlaceSelect({ address, lat, lng } | null): fired when a suggestion is
 *    picked, or cleared when the user edits the text again
 *  - locationTools: false hides "Current Location" and the MAP buttons
 *    (e.g. for the drop field)
 */
export default function PlaceInput({
  value,
  onChange,
  onPlaceSelect,
  placeholder,
  required,
  className = 'ntt-input',
  mapTitle,
  locationTools = true, // show "Current Location" and the MAP buttons
}) {
  const [suggestions, setSuggestions] = useState([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false); // a search finished for the current text
  const [active, setActive] = useState(-1); // keyboard-highlighted row
  const [locating, setLocating] = useState(false);
  const [locError, setLocError] = useState('');
  const [mapOpen, setMapOpen] = useState(false);
  const [lastPlace, setLastPlace] = useState(null);
  const [mapHint, setMapHint] = useState('');
  const containerRef = useRef(null);
  const debounceRef = useRef(null);
  const requestIdRef = useRef(0);

  useEffect(() => {
    function handleClickOutside(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => () => clearTimeout(debounceRef.current), []);

  function handleChange(text) {
    onChange(text);
    onPlaceSelect?.(null);

    clearTimeout(debounceRef.current);
    const myRequestId = ++requestIdRef.current;
    setSearched(false);
    setActive(-1);

    if (text.trim().length < 2) {
      setSuggestions([]);
      setOpen(false);
      setLoading(false);
      return;
    }

    // Keep the previous suggestions on screen while the new ones load, so the
    // list updates smoothly as you type instead of flashing.
    setOpen(true);
    debounceRef.current = setTimeout(async () => {
      setLoading(true);
      try {
        const results = await searchPlaces(text);
        if (myRequestId !== requestIdRef.current) return; // a newer keystroke superseded this
        setSuggestions(results);
      } catch {
        if (myRequestId === requestIdRef.current) setSuggestions([]);
      } finally {
        if (myRequestId === requestIdRef.current) {
          setLoading(false);
          setSearched(true);
        }
      }
    }, 250);
  }

  function applyPlace(p) {
    requestIdRef.current++;
    clearTimeout(debounceRef.current);
    onChange(p.address);
    onPlaceSelect?.(p);
    setLastPlace(p);
    setSuggestions([]);
    setLoading(false);
    setOpen(false);
    setActive(-1);
  }

  function useCurrentLocation() {
    setLocError('');
    if (!navigator.geolocation) {
      setLocError('Location is not supported on this device.');
      return;
    }
    setLocating(true);
    getDevicePosition()
      .then(async ({ lat, lng, accuracy }) => {
        // Not precise enough for an exact pickup: open the map on the fix so
        // the user can drag the pin onto their exact spot.
        if (accuracy > TARGET_ACCURACY_M) {
          setLocating(false);
          setLastPlace({ lat, lng, accuracy });
          setMapHint(
            `GPS is accurate to about ${Math.round(accuracy)} m. Drag the map so the pin sits on your exact pickup spot.`
          );
          setOpen(false);
          setMapOpen(true);
          return;
        }
        let p;
        try {
          p = await reverseGeocode(lat, lng);
        } catch {
          p = { address: `${lat.toFixed(5)}, ${lng.toFixed(5)}`, lat, lng };
        }
        setLocating(false);
        applyPlace(p);
      })
      .catch((err) => {
        setLocating(false);
        setLocError(
          err?.code === 1
            ? 'Location access is blocked. Allow it in your browser settings, or pick on the map.'
            : 'Could not get your location. Turn on device location (Location Services) and try again, or pick on the map.'
        );
      });
  }

  function openMap() {
    setMapHint('');
    setOpen(false);
    setMapOpen(true);
  }

  // "MAP" on a suggestion: open the map centred on that place so the user can
  // nudge the pin onto the exact building/gate before confirming.
  async function openMapFor(s) {
    requestIdRef.current++;
    clearTimeout(debounceRef.current);
    setOpen(false);
    setLoading(false);
    setActive(-1);
    setMapHint('');
    let start = { address: s.address, lat: s.lat, lng: s.lng };
    if (s.refine) {
      try {
        start = { address: s.address, ...(await refinePlace(s)) };
      } catch {
        /* keep the approximate centre */
      }
    }
    setLastPlace(start);
    setMapOpen(true);
  }

  async function handleSelect(s) {
    requestIdRef.current++; // ignore any search still in flight
    clearTimeout(debounceRef.current);
    onChange(s.address);
    setOpen(false);
    setSuggestions([]);
    setLoading(false);
    setActive(-1);
    // Curated localities carry only an approximate centre; fetch precise
    // coordinates so the distance/fare is accurate.
    if (s.refine) {
      onPlaceSelect?.({ address: s.address, lat: s.lat, lng: s.lng });
      const precise = await refinePlace(s);
      onPlaceSelect?.({ address: s.address, lat: precise.lat, lng: precise.lng });
      setLastPlace({ address: s.address, ...precise });
    } else {
      onPlaceSelect?.({ address: s.address, lat: s.lat, lng: s.lng });
      setLastPlace(s);
    }
  }

  function handleKeyDown(e) {
    if (e.key === 'Escape') {
      setOpen(false);
      return;
    }
    if (!open || suggestions.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((i) => (i + 1) % suggestions.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((i) => (i <= 0 ? suggestions.length - 1 : i - 1));
    } else if (e.key === 'Enter' && active >= 0) {
      e.preventDefault();
      handleSelect(suggestions[active]);
    } else if (e.key === 'Escape') {
      setOpen(false);
    }
  }

  const showEmpty = searched && !loading && suggestions.length === 0;

  return (
    <div ref={containerRef} className="relative">
      <input
        value={value}
        onChange={(e) => handleChange(e.target.value)}
        onFocus={() => setOpen(true)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        required={required}
        autoComplete="off"
        className={className}
      />
      {open && (locationTools || loading || showEmpty || suggestions.length > 0) && (
        <div className="absolute z-20 mt-1 max-h-80 w-full overflow-auto rounded-xl border border-black/10 bg-white shadow-lg">
          {/* Current location + pick-on-map, always at the top */}
          {locationTools && (
          <div className="flex items-stretch border-b border-black/10">
            <button
              type="button"
              onClick={useCurrentLocation}
              disabled={locating}
              className="flex flex-1 items-center gap-3 px-3 py-3 text-left hover:bg-mist disabled:opacity-70"
            >
              <LocateIcon className="shrink-0 text-asphalt/50" />
              <span className="text-sm font-medium text-asphalt">
                {locating ? 'Getting precise location…' : 'Current Location'}
              </span>
            </button>
            <button
              type="button"
              onClick={openMap}
              className="my-2 border-l border-black/10 px-3 text-xs font-semibold tracking-wide text-route-teal hover:bg-mist"
            >
              MAP
            </button>
          </div>
          )}
          {locError && <div className="px-3 py-2 text-xs text-red-600">{locError}</div>}
          {loading && suggestions.length === 0 && (
            <div className="px-3 py-2 text-xs text-asphalt/40">Searching…</div>
          )}
          {showEmpty && (
            <div className="px-3 py-2 text-xs text-asphalt/60">
              No matches yet. Try adding the area name, e.g. &ldquo;D Street, New Guddadahalli&rdquo;.
            </div>
          )}
          {suggestions.map((s, i) => {
            const [first, ...rest] = s.address.split(', ');
            const name = s.name || first;
            const detail = s.name ? s.detail : rest.join(', ');
            return (
              <div
                key={`${s.address}-${i}`}
                onMouseEnter={() => setActive(i)}
                className={`flex items-stretch border-b border-black/5 last:border-b-0 ${
                  i === active ? 'bg-mist' : 'hover:bg-mist'
                }`}
              >
                <button
                  type="button"
                  onClick={() => handleSelect(s)}
                  className="flex min-w-0 flex-1 items-center gap-3 px-3 py-2.5 text-left"
                >
                  <PinIcon className="mt-0.5 shrink-0 self-start text-asphalt/40" />
                  <span className="min-w-0">
                    <span className="block text-sm font-medium text-asphalt">{name}</span>
                    {detail && (
                      <span className="block break-words text-xs leading-snug text-asphalt/60">{detail}</span>
                    )}
                  </span>
                </button>
                {locationTools && (
                <button
                  type="button"
                  onClick={() => openMapFor(s)}
                  aria-label={`Adjust ${name} on map`}
                  className="my-2 shrink-0 border-l border-black/10 px-3 text-xs font-semibold tracking-wide text-route-teal hover:bg-white"
                >
                  MAP
                </button>
                )}
              </div>
            );
          })}
        </div>
      )}
      {mapOpen && (
        <MapPicker
          title="Move map to adjust location"
          initial={lastPlace}
          hint={mapHint}
          onClose={() => setMapOpen(false)}
          onConfirm={(p) => {
            setMapOpen(false);
            applyPlace(p);
          }}
        />
      )}
    </div>
  );
}

function PinIcon(props) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M12 2C8.1 2 5 5.1 5 9c0 5.2 7 13 7 13s7-7.8 7-13c0-3.9-3.1-7-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z" />
    </svg>
  );
}
