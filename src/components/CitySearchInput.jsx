import React, { useState, useEffect, useRef } from 'react';
import { MapPin, LocateFixed, Search, Loader2 } from 'lucide-react';
import { KUNDALI_CITIES } from '../utils/kundaliEngine';

function estimateTimezone(lat, lon, countryCode) {
  if (String(countryCode || '').toLowerCase() === 'in') return 5.5;
  if (String(countryCode || '').toLowerCase() === 'np') return 5.75;
  return Math.round((lon / 15) * 2) / 2;
}

export function CitySearchInput({ value, onChange, label = 'जन्म स्थान' }) {
  const [query, setQuery] = useState(`${value.name}, ${value.state}`);
  const [open, setOpen] = useState(false);
  const [remoteResults, setRemoteResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [locating, setLocating] = useState(false);
  const boxRef = useRef(null);

  useEffect(() => {
    setQuery(`${value.name}${value.state ? `, ${value.state}` : ''}`);
  }, [value.id, value.name, value.state]);

  useEffect(() => {
    const onOutside = (e) => {
      if (boxRef.current && !boxRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  // Local instant match
  const localMatches = KUNDALI_CITIES.filter((c) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      c.name.toLowerCase().includes(q) ||
      c.state.toLowerCase().includes(q) ||
      c.id.toLowerCase().includes(q)
    );
  }).slice(0, 8);

  // Debounced OpenStreetMap Nominatim lookup for any village/town/world city
  useEffect(() => {
    const q = query.trim();
    if (!open || q.length < 3) {
      setRemoteResults([]);
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&limit=6&q=${encodeURIComponent(
            q
          )}`,
          {
            signal: controller.signal,
            headers: { Accept: 'application/json' },
          }
        );
        if (!res.ok) throw new Error('nominatim failed');
        const data = await res.json();
        const mapped = (data || []).map((item) => {
          const addr = item.address || {};
          const cityName =
            addr.city ||
            addr.town ||
            addr.village ||
            addr.county ||
            item.display_name.split(',')[0];
          const stateName = addr.state || addr.country || '';
          const lat = parseFloat(item.lat);
          const lon = parseFloat(item.lon);
          return {
            id: `osm-${item.place_id}`,
            name: cityName,
            state: stateName,
            lat,
            lon,
            tz: estimateTimezone(lat, lon, addr.country_code),
          };
        });
        setRemoteResults(mapped);
      } catch {
        // Offline or cancelled; silently keep local matches
      } finally {
        setSearching(false);
      }
    }, 450);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, open]);

  const handleUseGPS = () => {
    if (!navigator.geolocation) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const tz = -new Date().getTimezoneOffset() / 60;
        onChange({
          id: 'custom-gps',
          name: 'वर्तमान स्थान (GPS)',
          state: `${pos.coords.latitude.toFixed(2)}°N, ${pos.coords.longitude.toFixed(2)}°E`,
          lat: pos.coords.latitude,
          lon: pos.coords.longitude,
          tz,
        });
        setOpen(false);
        setLocating(false);
      },
      () => setLocating(false),
      { timeout: 8000 }
    );
  };

  return (
    <div ref={boxRef} className="relative space-y-1">
      <div className="text-xs font-semibold text-stone-600 dark:text-stone-300 flex items-center justify-between">
        <span className="flex items-center gap-1">
          <MapPin className="w-3.5 h-3.5 text-maroon dark:text-amber-400" /> {label}
        </span>
        <button
          type="button"
          onClick={handleUseGPS}
          disabled={locating}
          className="text-[10px] font-bold text-maroon dark:text-amber-400 hover:underline inline-flex items-center gap-0.5"
        >
          <LocateFixed className="w-3 h-3" /> {locating ? '...' : 'GPS'}
        </button>
      </div>

      <div className="relative">
        <input
          type="text"
          value={query}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          placeholder="कोई भी गाँव / शहर खोजें (उदा. Jaunpur, Kashi)..."
          className="w-full h-10 pl-3 pr-8 rounded-xl bg-white dark:bg-slatebg-card border border-stone-300 dark:border-slate-700 text-sm focus:outline-none focus:border-maroon dark:focus:border-amber-500"
        />
        {searching ? (
          <Loader2 className="w-3.5 h-3.5 text-maroon dark:text-amber-400 animate-spin absolute right-2.5 top-1/2 -translate-y-1/2" />
        ) : (
          <Search className="w-3.5 h-3.5 text-stone-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        )}
      </div>

      {open && (
        <div className="absolute left-0 right-0 mt-1 rounded-xl bg-white dark:bg-slatebg-card border border-stone-200 dark:border-slate-700 shadow-xl z-40 max-h-60 overflow-y-auto divide-y divide-stone-100 dark:divide-slate-800">
          {remoteResults.length > 0 && (
            <div className="p-1">
              <div className="px-2.5 py-1 text-[10px] font-bold uppercase text-stone-400">
                लाइव मानचित्र परिणाम (गाँव / शहर / विश्व)
              </div>
              {remoteResults.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => {
                    onChange(c);
                    setOpen(false);
                  }}
                  className="w-full px-2.5 py-2 text-left text-xs rounded-lg hover:bg-parchment/80 dark:hover:bg-slate-800 flex items-center justify-between gap-2"
                >
                  <span className="font-semibold text-ink dark:text-stone-100 truncate">
                    {c.name}, <span className="font-normal text-stone-500">{c.state}</span>
                  </span>
                  <span className="text-[10px] font-mono text-stone-400 shrink-0">
                    UTC{c.tz >= 0 ? `+${c.tz}` : c.tz}
                  </span>
                </button>
              ))}
            </div>
          )}

          {localMatches.length > 0 && (
            <div className="p-1">
              <div className="px-2.5 py-1 text-[10px] font-bold uppercase text-stone-400">
                प्रमुख भारतीय नगर
              </div>
              {localMatches.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => {
                    onChange(c);
                    setOpen(false);
                  }}
                  className="w-full px-2.5 py-2 text-left text-xs rounded-lg hover:bg-parchment/80 dark:hover:bg-slate-800 flex items-center justify-between gap-2"
                >
                  <span className="font-semibold text-ink dark:text-stone-100 truncate">
                    {c.name}, <span className="font-normal text-stone-500">{c.state}</span>
                  </span>
                  <span className="text-[10px] font-mono text-stone-400 shrink-0">IST</span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}