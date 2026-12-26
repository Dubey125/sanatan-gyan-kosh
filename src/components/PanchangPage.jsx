// src/components/PanchangPage.jsx
import React, { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Calendar,
  Sunrise,
  Sunset,
  Moon,
  Clock,
  Sparkles,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Compass,
  BookOpen,
  ArrowRight,
  Share2,
  Check,
} from 'lucide-react';
import {
  PRESET_LOCATIONS,
  computeDailyPanchang,
  getUpcomingVrats,
  getTodayDateString,
} from '../utils/panchangEngine';
import { CitySearchInput } from './CitySearchInput';

const AMANTA_REGIONS = [
  'maharashtra', 'महाराष्ट्र', 'gujarat', 'गुजरात',
  'karnataka', 'कर्नाटक', 'andhra pradesh', 'आंध्र प्रदेश',
  'telangana', 'तेलंगाना', 'tamil nadu', 'तमिलनाडु',
  'kerala', 'केरल', 'goa', 'गोवा',
];

function inferRegionalSystem(loc, fallbackSystem) {
  if (loc?.defaultSystem) return loc.defaultSystem;
  const region = `${loc?.state || ''} ${loc?.name || ''}`.toLowerCase();
  if (AMANTA_REGIONS.some((r) => region.includes(r))) return 'amanta';
  if (region.trim()) return 'purnimanta';
  return fallbackSystem;
}

function shiftDateStr(dateStr, deltaDays) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + deltaDays));
  return `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, '0')}-${String(
    dt.getUTCDate()
  ).padStart(2, '0')}`;
}

function formatHindiDate(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString('hi-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export function PanchangPage({ onSelectArticle }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const [copiedLink, setCopiedLink] = useState(false);

  const [dateStr, setDateStr] = useState(() => {
    const qDate = searchParams.get('date');
    return qDate && /^\d{4}-\d{2}-\d{2}$/.test(qDate) ? qDate : getTodayDateString();
  });

  const [location, setLocation] = useState(() => {
    const lat = parseFloat(searchParams.get('lat'));
    const lon = parseFloat(searchParams.get('lon'));
    const cityName = searchParams.get('city');
    if (cityName && Number.isFinite(lat) && Number.isFinite(lon)) {
      return {
        id: `url-${cityName}`,
        name: cityName,
        state: searchParams.get('state') || '',
        lat,
        lon,
        tz: parseFloat(searchParams.get('tz')) || 5.5,
      };
    }
    return PRESET_LOCATIONS[0];
  });

  const [system, setSystem] = useState(() => {
    const qSys = searchParams.get('sys');
    return qSys === 'amanta' || qSys === 'purnimanta' ? qSys : 'purnimanta';
  });

  // Keep URL synced so users can bookmark or share any village/date link
  useEffect(() => {
    setSearchParams(
      {
        date: dateStr,
        city: location.name,
        ...(location.state ? { state: location.state } : {}),
        lat: location.lat.toFixed(4),
        lon: location.lon.toFixed(4),
        tz: String(location.tz ?? 5.5),
        sys: system,
      },
      { replace: true }
    );
  }, [dateStr, location, system, setSearchParams]);

  const handleLocationChange = (newLoc) => {
    if (!newLoc) return;
    setLocation(newLoc);
    setSystem((prev) => inferRegionalSystem(newLoc, prev));
  };

  const handleCopyShareUrl = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      window.prompt('पंचांग लिंक कॉपी करें:', window.location.href);
    }
  };

  const panchang = useMemo(
    () => computeDailyPanchang({ dateStr, location, system }),
    [dateStr, location, system]
  );

  const upcomingVrats = useMemo(
    () => getUpcomingVrats({ startDateStr: dateStr, location, system, days: 30 }),
    [dateStr, location, system]
  );

  const todayStr = getTodayDateString();
  const tzVal = location.tz ?? 5.5;
  const tzText = `UTC${tzVal >= 0 ? `+${tzVal}` : tzVal}`;

  return (
    <div className="w-full max-w-6xl mx-auto px-3 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6 sm:space-y-8 font-hindi-body overflow-x-clip">
      {/* Header & Controls */}
      <section className="w-full min-w-0 rounded-2xl sm:rounded-3xl border border-stone-200 dark:border-slatebg-border bg-gradient-to-br from-parchment via-ivory to-amber-50/70 dark:from-slatebg-card dark:via-slatebg-deep dark:to-amber-950/20 p-4 sm:p-8 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
          <div className="min-w-0 flex-1 space-y-1.5">
            <div className="inline-flex max-w-full flex-wrap items-center gap-1.5 px-3 py-1 rounded-2xl sm:rounded-full text-xs font-bold bg-maroon/10 text-maroon dark:bg-amber-500/15 dark:text-amber-300">
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              <span className="break-words">
                दृक् सिद्धांत (लाहिड़ी अयनांश) • लाइव गणना
              </span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-serif font-bold text-ink dark:text-stone-50 break-words">
              दैनिक पंचांग एवं मुहूर्त
            </h1>
            <p className="text-sm text-stone-600 dark:text-stone-300 break-words">
              {formatHindiDate(dateStr)} ({panchang.vara}) • विक्रम संवत {panchang.vikramSamvat} • शक संवत {panchang.shakaSamvat}
            </p>
            <p className="text-xs text-stone-500 dark:text-stone-400 break-words">
              स्थान: <strong>{location.name}</strong>
              {location.state ? `, ${location.state}` : ''} ({location.lat.toFixed(2)}°N, {location.lon.toFixed(2)}°E • {tzText})
            </p>
          </div>

          <div className="w-full lg:w-auto flex flex-col items-stretch sm:items-start lg:items-end gap-2 shrink-0">
            <div className="grid grid-cols-2 sm:inline-flex p-1 rounded-xl bg-white dark:bg-slatebg-card border border-stone-200 dark:border-slate-700 gap-1">
              <button
                type="button"
                onClick={() => setSystem('purnimanta')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition text-center ${
                  system === 'purnimanta'
                    ? 'bg-maroon text-amber-50 dark:bg-amber-500 dark:text-slate-950'
                    : 'text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-slate-800'
                }`}
              >
                पूर्णिमांत (उत्तर भारत)
              </button>
              <button
                type="button"
                onClick={() => setSystem('amanta')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition text-center ${
                  system === 'amanta'
                    ? 'bg-maroon text-amber-50 dark:bg-amber-500 dark:text-slate-950'
                    : 'text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-slate-800'
                }`}
              >
                अमांत (दक्षिण/पश्चिम)
              </button>
            </div>

            <button
              type="button"
              onClick={handleCopyShareUrl}
              className="inline-flex w-full sm:w-auto items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-white dark:bg-slatebg-card border border-stone-300 dark:border-slate-700 text-xs font-semibold text-stone-700 dark:text-stone-200 hover:border-maroon dark:hover:border-amber-500 transition"
            >
              {copiedLink ? (
                <>
                  <Check className="w-3.5 h-3.5 shrink-0 text-emerald-600" />
                  <span>लिंक कॉपी हुआ</span>
                </>
              ) : (
                <>
                  <Share2 className="w-3.5 h-3.5 shrink-0 text-maroon dark:text-amber-400" />
                  <span>इस स्थान का लिंक शेयर करें</span>
                </>
              )}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end pt-3 border-t border-stone-200/80 dark:border-slate-800">
          <div className="min-w-0 md:col-span-7 space-y-1.5">
            <span className="text-xs font-semibold text-stone-600 dark:text-stone-300 flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 shrink-0 text-maroon dark:text-amber-400" /> तिथि चुनें
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setDateStr((d) => shiftDateStr(d, -1))}
                className="h-10 px-3 rounded-xl bg-white dark:bg-slatebg-card border border-stone-300 dark:border-slate-700 hover:border-maroon dark:hover:border-amber-500 inline-flex items-center gap-1 text-xs font-semibold transition"
              >
                <ChevronLeft className="w-4 h-4 shrink-0" />
                <span>पिछला</span>
              </button>

              <input
                type="date"
                value={dateStr}
                onChange={(e) => e.target.value && setDateStr(e.target.value)}
                className="h-10 min-w-0 max-w-full px-3 rounded-xl bg-white dark:bg-slatebg-card border border-stone-300 dark:border-slate-700 text-base sm:text-sm font-semibold text-ink dark:text-stone-100 focus:outline-none focus:border-maroon dark:focus:border-amber-500"
              />

              <button
                type="button"
                onClick={() => setDateStr((d) => shiftDateStr(d, 1))}
                className="h-10 px-3 rounded-xl bg-white dark:bg-slatebg-card border border-stone-300 dark:border-slate-700 hover:border-maroon dark:hover:border-amber-500 inline-flex items-center gap-1 text-xs font-semibold transition"
              >
                <span>अगला</span>
                <ChevronRight className="w-4 h-4 shrink-0" />
              </button>

              {dateStr !== todayStr && (
                <button
                  type="button"
                  onClick={() => setDateStr(todayStr)}
                  className="h-10 px-3 rounded-xl bg-maroon/10 text-maroon dark:bg-amber-500/15 dark:text-amber-300 text-xs font-bold hover:bg-maroon/20 transition"
                >
                  आज
                </button>
              )}
            </div>
          </div>

          <div className="min-w-0 md:col-span-5">
            <CitySearchInput
              label="गाँव / शहर / स्थान चुनें"
              value={location}
              onChange={handleLocationChange}
            />
          </div>
        </div>

        {panchang.vratTags.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 pt-1">
            {panchang.vratTags.map((v) => (
              <button
                key={v.name}
                type="button"
                onClick={() => onSelectArticle(v.articleId)}
                className="inline-flex max-w-full items-center gap-1.5 px-3 py-1.5 rounded-2xl sm:rounded-full bg-maroon text-amber-50 text-xs font-bold text-left hover:bg-maroon-dark transition break-words"
              >
                ✦ आज विशेष: {v.name} — विधि पढ़ें →
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Core 5 Angas */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="min-w-0 rounded-2xl border border-stone-200 dark:border-slatebg-border bg-white dark:bg-slatebg-card p-4 sm:p-5 space-y-1.5">
          <div className="text-xs font-bold uppercase tracking-wider text-maroon dark:text-amber-400 break-words">
            1. तिथि एवं मास (उदया तिथि)
          </div>
          <div className="text-xl font-serif font-bold text-ink dark:text-stone-50 break-words">
            {panchang.masa}, {panchang.paksha} {panchang.tithi}
          </div>
          <div className="text-xs text-stone-500 dark:text-stone-400 break-words">
            समाप्ति: {panchang.tithiEndTime} तक
          </div>
        </div>

        <div className="min-w-0 rounded-2xl border border-stone-200 dark:border-slatebg-border bg-white dark:bg-slatebg-card p-4 sm:p-5 space-y-1.5">
          <div className="text-xs font-bold uppercase tracking-wider text-maroon dark:text-amber-400 break-words">
            2. नक्षत्र
          </div>
          <div className="text-xl font-serif font-bold text-ink dark:text-stone-50 break-words">
            {panchang.nakshatra}
          </div>
          <div className="text-xs text-stone-500 dark:text-stone-400 break-words">
            समाप्ति: {panchang.nakshatraEndTime} तक
          </div>
        </div>

        <div className="min-w-0 rounded-2xl border border-stone-200 dark:border-slatebg-border bg-white dark:bg-slatebg-card p-4 sm:p-5 space-y-1.5">
          <div className="text-xs font-bold uppercase tracking-wider text-maroon dark:text-amber-400 break-words">
            3. योग • 4. करण • 5. वार
          </div>
          <div className="text-lg font-serif font-bold text-ink dark:text-stone-50 break-words">
            {panchang.yoga} योग • {panchang.karana}
          </div>
          <div className="text-xs text-stone-500 dark:text-stone-400 break-words">
            वार: {panchang.vara} • सूर्य राशि: {panchang.sunRashi} • चंद्र राशि: {panchang.moonRashi}
          </div>
        </div>
      </section>

      {/* Sunrise/Sunset & Muhurtas */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="min-w-0 lg:col-span-4 rounded-2xl border border-stone-200 dark:border-slatebg-border bg-parchment/60 dark:bg-slatebg-card p-4 sm:p-5 space-y-4">
          <h2 className="font-serif font-bold text-lg text-ink dark:text-amber-200 flex items-center gap-2">
            <Sunrise className="w-5 h-5 shrink-0 text-saffron dark:text-amber-400" />
            <span>सूर्य एवं चंद्र समय</span>
          </h2>
          <div className="space-y-2.5 text-sm">
            <div className="flex items-center justify-between gap-2 p-3 rounded-xl bg-white dark:bg-slate-900/70 min-w-0">
              <span className="inline-flex items-center gap-2 text-stone-600 dark:text-stone-300 min-w-0">
                <Sunrise className="w-4 h-4 shrink-0 text-amber-600" />
                <span className="truncate">सूर्योदय</span>
              </span>
              <strong className="font-mono text-ink dark:text-amber-200 shrink-0">
                {panchang.sunrise}
              </strong>
            </div>

            <div className="flex items-center justify-between gap-2 p-3 rounded-xl bg-white dark:bg-slate-900/70 min-w-0">
              <span className="inline-flex items-center gap-2 text-stone-600 dark:text-stone-300 min-w-0">
                <Sunset className="w-4 h-4 shrink-0 text-orange-600" />
                <span className="truncate">सूर्यास्त</span>
              </span>
              <strong className="font-mono text-ink dark:text-amber-200 shrink-0">
                {panchang.sunset}
              </strong>
            </div>

            <div className="flex items-center justify-between gap-2 p-3 rounded-xl bg-white dark:bg-slate-900/70 min-w-0">
              <span className="inline-flex items-center gap-2 text-stone-600 dark:text-stone-300 min-w-0">
                <Moon className="w-4 h-4 shrink-0 text-indigo-600 dark:text-indigo-400" />
                <span className="truncate">चंद्रोदय</span>
              </span>
              <strong className="font-mono text-ink dark:text-amber-200 shrink-0">
                {panchang.moonrise}
              </strong>
            </div>

            <div className="flex items-center justify-between gap-2 p-3 rounded-xl bg-white dark:bg-slate-900/70 min-w-0">
              <span className="inline-flex items-center gap-2 text-stone-600 dark:text-stone-300 min-w-0">
                <Moon className="w-4 h-4 shrink-0 text-slate-500 dark:text-slate-400" />
                <span className="truncate">चंद्रास्त</span>
              </span>
              <strong className="font-mono text-ink dark:text-amber-200 shrink-0">
                {panchang.moonset}
              </strong>
            </div>

            <div className="flex items-center justify-between gap-2 p-3 rounded-xl bg-white dark:bg-slate-900/70 min-w-0">
              <span className="inline-flex items-center gap-2 text-stone-600 dark:text-stone-300 min-w-0">
                <Clock className="w-4 h-4 shrink-0 text-maroon dark:text-amber-400" />
                <span className="truncate">दिनमान</span>
              </span>
              <strong className="text-xs font-semibold text-ink dark:text-stone-200 text-right shrink-0">
                {panchang.dayDurationText}
              </strong>
            </div>
          </div>
        </div>

        <div className="min-w-0 lg:col-span-8 rounded-2xl border border-stone-200 dark:border-slatebg-border bg-white dark:bg-slatebg-card p-4 sm:p-5 space-y-4">
          <h2 className="font-serif font-bold text-lg text-ink dark:text-amber-200 flex items-center gap-2">
            <Compass className="w-5 h-5 shrink-0 text-maroon dark:text-amber-400" />
            <span>शुभ मुहूर्त एवं वर्ज्य काल</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
            <div className="min-w-0 p-3.5 rounded-xl bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900">
              <div className="text-xs font-bold text-emerald-800 dark:text-emerald-300 break-words">
                ब्रह्म मुहूर्त (शुभ साधना काल)
              </div>
              <div className="font-mono font-bold text-ink dark:text-stone-100 mt-1 break-words">
                {panchang.muhurtas.brahma}
              </div>
            </div>

            <div className="min-w-0 p-3.5 rounded-xl bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900">
              <div className="text-xs font-bold text-emerald-800 dark:text-emerald-300 break-words">
                अभिजित मुहूर्त (सर्वोत्तम शुभ)
              </div>
              <div className="font-mono font-bold text-ink dark:text-stone-100 mt-1 break-words">
                {panchang.muhurtas.abhijit}
              </div>
            </div>

            <div className="min-w-0 p-3.5 rounded-xl bg-rose-50/80 dark:bg-rose-950/25 border border-rose-200 dark:border-rose-900/70">
              <div className="text-xs font-bold text-rose-800 dark:text-rose-300 flex items-center gap-1 break-words">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                <span>राहु काल (नए शुभ कार्य वर्ज्य)</span>
              </div>
              <div className="font-mono font-bold text-ink dark:text-stone-100 mt-1 break-words">
                {panchang.muhurtas.rahuKaal}
              </div>
            </div>

            <div className="min-w-0 p-3.5 rounded-xl bg-amber-50/80 dark:bg-amber-950/25 border border-amber-200 dark:border-amber-900/70">
              <div className="text-xs font-bold text-amber-900 dark:text-amber-300 break-words">
                यमगण्ड / गुलिक काल
              </div>
              <div className="text-xs font-mono font-semibold text-ink dark:text-stone-200 mt-1 space-y-0.5 break-words">
                <div>यमगण्ड: {panchang.muhurtas.yamaganda}</div>
                <div>गुलिक: {panchang.muhurtas.gulika}</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Day Choghadiya */}
      <section className="w-full min-w-0 rounded-2xl border border-stone-200 dark:border-slatebg-border bg-white dark:bg-slatebg-card p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-serif font-bold text-lg text-ink dark:text-amber-200 break-words">
            दिन का चौघड़िया (सूर्योदय से सूर्यास्त)
          </h2>
          <span className="text-xs text-stone-500 dark:text-stone-400">
            अमृत, शुभ और लाभ श्रेष्ठ माने जाते हैं
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {panchang.dayChoghadiya.map((slot, idx) => (
            <div
              key={idx}
              className={`min-w-0 p-3 rounded-xl border text-xs space-y-1 ${
                slot.tone === 'emerald'
                  ? 'bg-emerald-50/60 dark:bg-emerald-950/20 border-emerald-200/80 dark:border-emerald-900/60'
                  : slot.tone === 'sky'
                  ? 'bg-sky-50/60 dark:bg-sky-950/20 border-sky-200/80 dark:border-sky-900/60'
                  : 'bg-rose-50/50 dark:bg-rose-950/15 border-rose-200/70 dark:border-rose-900/50'
              }`}
            >
              <div className="flex items-center justify-between gap-2 font-bold">
                <span className="text-sm text-ink dark:text-stone-100 truncate">
                  {slot.name}
                </span>
                <span
                  className={`px-1.5 py-0.5 rounded text-[10px] shrink-0 ${
                    slot.tone === 'emerald'
                      ? 'bg-emerald-600/15 text-emerald-800 dark:text-emerald-300'
                      : slot.tone === 'sky'
                      ? 'bg-sky-600/15 text-sky-800 dark:text-sky-300'
                      : 'bg-rose-600/15 text-rose-800 dark:text-rose-300'
                  }`}
                >
                  {slot.quality}
                </span>
              </div>
              <div className="font-mono text-[11px] text-stone-600 dark:text-stone-400 break-words">
                {slot.range}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Next 30 Days Upcoming Vrats */}
      <section className="w-full min-w-0 rounded-2xl border border-stone-200 dark:border-slatebg-border bg-white dark:bg-slatebg-card p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-serif font-bold text-lg text-ink dark:text-amber-200 flex items-center gap-2 min-w-0">
            <Calendar className="w-5 h-5 shrink-0 text-maroon dark:text-amber-400" />
            <span className="break-words">आगामी 30 दिनों के प्रमुख व्रत एवं तिथियाँ</span>
          </h2>
          <button
            type="button"
            onClick={() => onSelectArticle('10-1')}
            className="text-xs font-bold text-maroon dark:text-amber-300 hover:underline inline-flex items-center gap-1 shrink-0"
          >
            <span>सभी त्योहार व व्रत (भाग 10)</span>
            <ArrowRight className="w-3.5 h-3.5 shrink-0" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {upcomingVrats.map((ev, idx) => (
            <div
              key={`${ev.dateStr}-${ev.name}-${idx}`}
              className="min-w-0 p-3.5 rounded-xl bg-parchment/55 dark:bg-slate-900/60 border border-stone-200/80 dark:border-slate-800 flex flex-col justify-between gap-2"
            >
              <div className="space-y-0.5 min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold text-sm text-maroon dark:text-amber-300 break-words">
                    {ev.name}
                  </span>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white dark:bg-slate-800 text-stone-600 dark:text-stone-300 shrink-0">
                    {ev.daysFromStart === 0
                      ? 'आज'
                      : `${ev.daysFromStart} दिन बाद`}
                  </span>
                </div>
                <div className="text-xs text-stone-700 dark:text-stone-300 break-words">
                  {formatHindiDate(ev.dateStr)} ({ev.vara})
                </div>
                <div className="text-[11px] text-stone-500 dark:text-stone-400 break-words">
                  {ev.masa} • {ev.paksha} {ev.tithi}
                </div>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-stone-200/70 dark:border-slate-800 text-[11px]">
                <button
                  type="button"
                  onClick={() => setDateStr(ev.dateStr)}
                  className="font-semibold text-stone-600 dark:text-stone-300 hover:text-maroon dark:hover:text-amber-300"
                >
                  इस दिन का पंचांग देखें
                </button>
                <button
                  type="button"
                  onClick={() => onSelectArticle(ev.articleId)}
                  className="font-bold text-maroon dark:text-amber-400 hover:underline"
                >
                  विधि पढ़ें →
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Deep-Link to Part 12 Theory */}
      <section className="w-full min-w-0 rounded-2xl bg-parchment/70 dark:bg-slatebg-card border border-stone-200 dark:border-slate-700 p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="min-w-0 flex-1 space-y-1">
          <div className="font-serif font-bold text-base text-maroon dark:text-amber-300 flex items-center gap-2">
            <BookOpen className="w-4 h-4 shrink-0" />
            <span className="break-words">पंचांग गणना का शास्त्रीय विज्ञान समझें (भाग 12)</span>
          </div>
          <p className="text-xs text-stone-600 dark:text-stone-400 break-words">
            तिथि, नक्षत्र, योग, करण, अयनांश और क्षेत्रीय पंचांग भेद के मूल सूत्र हमारे विश्वकोश में पढ़ें।
          </p>
        </div>
        <div className="flex flex-wrap gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onSelectArticle('12-1')}
            className="px-3.5 py-2 rounded-xl bg-maroon text-amber-50 text-xs font-semibold hover:bg-maroon-dark transition"
          >
            12.1 पाँच अंगों का विज्ञान →
          </button>
          <button
            type="button"
            onClick={() => onSelectArticle('12-3')}
            className="px-3.5 py-2 rounded-xl bg-white dark:bg-slate-800 border border-stone-300 dark:border-slate-700 text-xs font-semibold text-stone-800 dark:text-stone-200 hover:border-maroon dark:hover:border-amber-500 transition"
          >
            12.3 क्षेत्रीय पंचांग भेद →
          </button>
        </div>
      </section>

      <p className="text-[11px] text-stone-500 dark:text-stone-400 text-center break-words">
        नोट: यह गणना दृक् सिद्धांत (लाहिड़ी अयनांश) के खगोलीय सूत्रों पर आधारित है। विशेष धार्मिक अनुष्ठान या व्रत-निर्णय के लिए अपने स्थानीय पंचांग एवं पुरोहित से पुष्टि अवश्य करें।
      </p>
    </div>
  );
}