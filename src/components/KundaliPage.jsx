// src/components/KundaliPage.jsx
import React, { useState, useMemo, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Sparkles,
  User,
  Calendar,
  Clock,
  Printer,
  Compass,
  Layers,
  CheckCircle2,
  AlertCircle,
  BookOpen,
  Heart,
  Flame,
  Star,
  Share2,
  Check,
} from 'lucide-react';
import { RASHIS, generateJanamKundali } from '../utils/kundaliEngine';
import { computeAshtakootaMilan } from '../utils/kundaliMilan';
import { CitySearchInput } from './CitySearchInput';

const NORTH_COORDS = [
  { house: 1, rx: 200, ry: 80, px: 200, py: 122 },
  { house: 2, rx: 100, ry: 34, px: 100, py: 62 },
  { house: 3, rx: 38, ry: 95, px: 54, py: 122 },
  { house: 4, rx: 100, ry: 185, px: 100, py: 218 },
  { house: 5, rx: 38, ry: 285, px: 54, py: 312 },
  { house: 6, rx: 100, ry: 355, px: 100, py: 380 },
  { house: 7, rx: 200, ry: 282, px: 200, py: 322 },
  { house: 8, rx: 300, ry: 355, px: 300, py: 380 },
  { house: 9, rx: 362, ry: 285, px: 346, py: 312 },
  { house: 10, rx: 300, ry: 185, px: 300, py: 218 },
  { house: 11, rx: 362, ry: 95, px: 346, py: 122 },
  { house: 12, rx: 300, ry: 34, px: 300, py: 62 },
];

const SOUTH_GRID = [
  [11, 0, 1, 2],
  [10, -1, -1, 3],
  [9, -1, -1, 4],
  [8, 7, 6, 5],
];

const EMPTY_PERSON = {
  name: '',
  dateStr: '',
  timeStr: '',
  city: null,
};

const SINGLE_TABS = [
  { id: 'chart', label: 'लग्न, नवमांश (D9) व अवकहड़ा' },
  { id: 'planets', label: 'नवग्रह स्पष्ट स्थिति' },
  { id: 'life', label: 'संपूर्ण पराशरी जीवन विश्लेषण' },
  { id: 'dasha', label: 'विंशोत्तरी दशा (प्रत्यंतर सहित)' },
  { id: 'yogas', label: 'योग, दोष एवं परिहार' },
];

const isValidDateStr = (s) => /^\d{4}-\d{2}-\d{2}$/.test(String(s || ''));
const isValidTimeStr = (s) => /^\d{2}:\d{2}$/.test(String(s || ''));
const isValidCity = (c) =>
  Boolean(c && c.name && Number.isFinite(c.lat) && Number.isFinite(c.lon));

function readCityFromParams(params, prefix) {
  const cityName = params.get(`${prefix}city`);
  const lat = parseFloat(params.get(`${prefix}lat`));
  const lon = parseFloat(params.get(`${prefix}lon`));
  if (cityName && Number.isFinite(lat) && Number.isFinite(lon)) {
    const parsedTz = parseFloat(params.get(`${prefix}tz`));
    return {
      id: `url-${prefix}${cityName}`,
      name: cityName,
      state: params.get(`${prefix}state`) || '',
      lat,
      lon,
      tz: Number.isFinite(parsedTz) ? parsedTz : 5.5,
    };
  }
  return null;
}

function readPersonFromParams(params, prefix) {
  const rawDob = params.get(`${prefix}dob`);
  const rawTob = params.get(`${prefix}tob`);
  const city = readCityFromParams(params, prefix);
  if (!isValidDateStr(rawDob) || !isValidTimeStr(rawTob) || !city) {
    return null;
  }
  const rawName = params.get(`${prefix}name`);
  return {
    name: rawName ? rawName.trim() : '',
    dateStr: rawDob,
    timeStr: rawTob,
    city,
  };
}

function writePersonParams(out, prefix, person) {
  if (!person || !isValidCity(person.city)) return;
  out[`${prefix}name`] = person.name?.trim() || 'जातक';
  out[`${prefix}dob`] = person.dateStr;
  out[`${prefix}tob`] = person.timeStr;
  out[`${prefix}city`] = person.city.name;
  if (person.city.state) out[`${prefix}state`] = person.city.state;
  out[`${prefix}lat`] = person.city.lat.toFixed(4);
  out[`${prefix}lon`] = person.city.lon.toFixed(4);
  out[`${prefix}tz`] = String(person.city.tz ?? 5.5);
}

function formatPlanetChip(p) {
  let tag = p.short;
  if (p.isRetro && p.key !== 'rahu' && p.key !== 'ketu') tag += '*';
  if (p.isCombust) tag += '^';
  return tag;
}

function VedicChartCard({ houses, title, centerLabel, styleType }) {
  const byRashiIdx = useMemo(() => {
    const map = {};
    for (const h of houses) map[h.rashiIdx] = h;
    return map;
  }, [houses]);

  return (
    <div className="min-w-0 rounded-2xl border border-stone-200 dark:border-slatebg-border bg-parchment/60 dark:bg-slatebg-card p-4 sm:p-5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-serif font-bold text-base text-maroon dark:text-amber-300">
          {title}
        </h3>
        <span className="text-[11px] text-stone-500 dark:text-stone-400">
          {styleType === 'south' ? 'दक्षिण भारतीय' : 'उत्तर भारतीय'}
        </span>
      </div>

      {styleType === 'north' ? (
        <svg viewBox="0 0 400 400" className="w-full max-w-[340px] mx-auto select-none">
          <rect
            x="6"
            y="6"
            width="388"
            height="388"
            rx="10"
            className="fill-ivory dark:fill-slate-900 stroke-maroon dark:stroke-amber-500"
            strokeWidth="2.5"
          />
          <line x1="6" y1="6" x2="394" y2="394" className="stroke-maroon/75 dark:stroke-amber-500/70" strokeWidth="1.8" />
          <line x1="394" y1="6" x2="6" y2="394" className="stroke-maroon/75 dark:stroke-amber-500/70" strokeWidth="1.8" />
          <polygon
            points="200,6 394,200 200,394 6,200"
            fill="none"
            className="stroke-maroon/80 dark:stroke-amber-500/75"
            strokeWidth="1.8"
          />
          <text
            x="200"
            y="204"
            textAnchor="middle"
            className="fill-stone-400/60 dark:fill-stone-500/50 text-[11px] font-serif"
          >
            {centerLabel}
          </text>
          {NORTH_COORDS.map((coord, idx) => {
            const h = houses[idx];
            if (!h) return null;
            const planetText = h.planets.map(formatPlanetChip).join(' ');
            return (
              <g key={coord.house}>
                <text
                  x={coord.rx}
                  y={coord.ry}
                  textAnchor="middle"
                  className="fill-stone-500 dark:fill-stone-400 text-[12px] font-bold font-mono"
                >
                  {h.rashiNum}
                </text>
                {planetText && (
                  <text
                    x={coord.px}
                    y={coord.py}
                    textAnchor="middle"
                    className="fill-maroon dark:fill-amber-300 text-[13px] font-bold"
                  >
                    {planetText}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      ) : (
        <div className="max-w-[340px] mx-auto aspect-square grid grid-cols-4 grid-rows-4 border-2 border-maroon dark:border-amber-500 rounded-xl overflow-hidden bg-ivory dark:bg-slate-900">
          {SOUTH_GRID.flatMap((row, rI) =>
            row.map((rashiIdx, cI) => {
              if (rashiIdx === -1) {
                if (rI === 1 && cI === 1) {
                  return (
                    <div
                      key="center"
                      className="col-span-2 row-span-2 flex flex-col items-center justify-center text-center p-2 border border-maroon/20 dark:border-amber-500/20"
                    >
                      <span className="font-serif font-bold text-sm text-maroon dark:text-amber-300">
                        {centerLabel}
                      </span>
                      <span className="text-[10px] text-stone-500 mt-0.5">
                        स्थिर राशि चक्र
                      </span>
                    </div>
                  );
                }
                return null;
              }

              const h = byRashiIdx[rashiIdx];
              const isLagna = h?.house === 1;
              return (
                <div
                  key={`${rI}-${cI}`}
                  className={`border border-maroon/40 dark:border-amber-500/35 p-1.5 flex flex-col justify-between ${
                    isLagna ? 'bg-amber-500/15 dark:bg-amber-500/10' : ''
                  }`}
                >
                  <div className="flex items-center justify-between text-[9px] text-stone-500 dark:text-stone-400">
                    <span>{RASHIS[rashiIdx].name}</span>
                    {isLagna && (
                      <span className="font-bold text-maroon dark:text-amber-300">लग्न</span>
                    )}
                  </div>
                  <div className="text-[11px] font-bold text-maroon dark:text-amber-300 leading-tight text-center">
                    {h?.planets?.map(formatPlanetChip).join(' ') || ''}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      <p className="text-[10px] text-center text-stone-500 dark:text-stone-400">
        संकेत: * = वक्री (Retrograde) • ^ = अस्त (Combust)
      </p>
    </div>
  );
}

export function KundaliPage({ onSelectArticle }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const [copiedLink, setCopiedLink] = useState(false);

  const [mode, setMode] = useState(() =>
    searchParams.get('mode') === 'milan' ? 'milan' : 'single'
  );
  const [chartStyle, setChartStyle] = useState(() =>
    searchParams.get('style') === 'south' ? 'south' : 'north'
  );
  const [activeTab, setActiveTab] = useState(() => {
    const t = searchParams.get('tab');
    return SINGLE_TABS.some((item) => item.id === t) ? t : 'chart';
  });

  // Only pre-fill if opened via a shared URL; otherwise start blank
  const initialSingle = useMemo(
    () => readPersonFromParams(searchParams, ''),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );
  const [name, setName] = useState(() => initialSingle?.name || '');
  const [dateStr, setDateStr] = useState(() => initialSingle?.dateStr || '');
  const [timeStr, setTimeStr] = useState(() => initialSingle?.timeStr || '');
  const [city, setCity] = useState(() => initialSingle?.city || null);
  const [submitted, setSubmitted] = useState(() =>
    initialSingle
      ? { ...initialSingle, name: initialSingle.name || 'जातक' }
      : null
  );
  const [formError, setFormError] = useState('');
  const [expandedDasha, setExpandedDasha] = useState(null);

  const initialBoy = useMemo(
    () => readPersonFromParams(searchParams, 'b_'),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );
  const initialGirl = useMemo(
    () => readPersonFromParams(searchParams, 'g_'),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );
  const [boyForm, setBoyForm] = useState(() => initialBoy || EMPTY_PERSON);
  const [girlForm, setGirlForm] = useState(() => initialGirl || EMPTY_PERSON);
  const [milanSubmitted, setMilanSubmitted] = useState(() =>
    initialBoy && initialGirl
      ? {
          boy: { ...initialBoy, name: initialBoy.name || 'वर' },
          girl: { ...initialGirl, name: initialGirl.name || 'वधू' },
        }
      : null
  );
  const [milanError, setMilanError] = useState('');

  const syncUrl = useCallback(
    ({ nextMode, nextStyle, nextTab, nextSingle, nextMilan }) => {
      const m = nextMode ?? mode;
      const out = { mode: m };

      if (m === 'milan') {
        const pair = nextMilan !== undefined ? nextMilan : milanSubmitted;
        if (pair?.boy && pair?.girl) {
          writePersonParams(out, 'b_', pair.boy);
          writePersonParams(out, 'g_', pair.girl);
        }
      } else {
        const person = nextSingle !== undefined ? nextSingle : submitted;
        if (person) {
          out.tab = nextTab ?? activeTab;
          out.style = nextStyle ?? chartStyle;
          writePersonParams(out, '', person);
        }
      }
      setSearchParams(out, { replace: true });
    },
    [mode, activeTab, chartStyle, submitted, milanSubmitted, setSearchParams]
  );

  const kundali = useMemo(
    () => (submitted ? generateJanamKundali(submitted) : null),
    [submitted]
  );

  const milanResult = useMemo(() => {
    if (!milanSubmitted) return null;
    const bK = generateJanamKundali(milanSubmitted.boy);
    const gK = generateJanamKundali(milanSubmitted.girl);
    return {
      boy: bK,
      girl: gK,
      report: computeAshtakootaMilan(bK, gK),
    };
  }, [milanSubmitted]);

  const hasActiveResult =
    mode === 'single' ? Boolean(kundali) : Boolean(milanResult);

  const handleModeSwitch = (nextMode) => {
    setMode(nextMode);
    setFormError('');
    setMilanError('');
    syncUrl({ nextMode });
  };

  const handleTabSwitch = (nextTab) => {
    setActiveTab(nextTab);
    syncUrl({ nextTab });
  };

  const handleStyleSwitch = (nextStyle) => {
    setChartStyle(nextStyle);
    syncUrl({ nextStyle });
  };

  const handleGenerateSingle = (e) => {
    e.preventDefault();
    if (!isValidDateStr(dateStr) || !isValidTimeStr(timeStr) || !isValidCity(city)) {
      setFormError('कृपया जन्म तिथि, जन्म समय और सूची से जन्म स्थान चुनें।');
      return;
    }
    setFormError('');
    const nextSingle = {
      name: name.trim() || 'जातक',
      dateStr,
      timeStr,
      city,
    };
    setSubmitted(nextSingle);
    setExpandedDasha(null);
    syncUrl({ nextMode: 'single', nextSingle });
  };

  const handleGenerateMilan = (e) => {
    e.preventDefault();
    const boyOk =
      isValidDateStr(boyForm.dateStr) &&
      isValidTimeStr(boyForm.timeStr) &&
      isValidCity(boyForm.city);
    const girlOk =
      isValidDateStr(girlForm.dateStr) &&
      isValidTimeStr(girlForm.timeStr) &&
      isValidCity(girlForm.city);

    if (!boyOk || !girlOk) {
      setMilanError('कृपया वर और वधू दोनों की जन्म तिथि, जन्म समय और जन्म स्थान चुनें।');
      return;
    }
    setMilanError('');
    const nextMilan = {
      boy: { ...boyForm, name: boyForm.name.trim() || 'वर' },
      girl: { ...girlForm, name: girlForm.name.trim() || 'वधू' },
    };
    setMilanSubmitted(nextMilan);
    syncUrl({ nextMode: 'milan', nextMilan });
  };

  const handleShareChartUrl = async () => {
    if (!hasActiveResult) return;
    const shareUrl = window.location.href;
    const shareTitle =
      mode === 'milan'
        ? `${milanResult.boy.meta.name} एवं ${milanResult.girl.meta.name} — कुंडली मिलान (${milanResult.report.totalScore}/36)`
        : `${kundali.meta.name} की वैदिक जन्म कुंडली — सनातन ज्ञान कोष`;

    if (navigator.share) {
      try {
        await navigator.share({ title: shareTitle, url: shareUrl });
        return;
      } catch {
        // Fallback to clipboard
      }
    }

    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      window.prompt('कुंडली लिंक कॉपी करें:', shareUrl);
    }
  };

  return (
    <div className="w-full max-w-6xl mx-auto px-3 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6 sm:space-y-8 font-hindi-body overflow-x-clip">
      {/* Top Banner & Mode Switcher */}
      <section className="w-full min-w-0 rounded-2xl sm:rounded-3xl border border-stone-200 dark:border-slatebg-border bg-gradient-to-br from-parchment via-ivory to-amber-50/70 dark:from-slatebg-card dark:via-slatebg-deep dark:to-amber-950/20 p-4 sm:p-8 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
          <div className="min-w-0 flex-1 space-y-1.5">
            <div className="inline-flex max-w-full flex-wrap items-center gap-1.5 px-3 py-1 rounded-2xl sm:rounded-full text-xs font-bold bg-maroon/10 text-maroon dark:bg-amber-500/15 dark:text-amber-300">
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              <span className="break-words">
                VSOP87 / NOVAS खगोलीय इंजन • True Lahiri Ayanamsa (±1′ सटीकता)
              </span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-serif font-bold text-ink dark:text-stone-50 break-words">
              {mode === 'single'
                ? 'वैदिक जन्म कुंडली एवं पराशरी जीवन विश्लेषण'
                : 'अष्टकूट कुंडली मिलान (36 गुण विचार)'}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2 print:hidden shrink-0">
            <div className="inline-flex p-1 rounded-xl bg-white dark:bg-slatebg-card border border-stone-200 dark:border-slate-700">
              <button
                type="button"
                onClick={() => handleModeSwitch('single')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition ${
                  mode === 'single'
                    ? 'bg-maroon text-amber-50 dark:bg-amber-500 dark:text-slate-950'
                    : 'text-stone-600 dark:text-stone-300'
                }`}
              >
                जन्म कुंडली
              </button>
              <button
                type="button"
                onClick={() => handleModeSwitch('milan')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1 transition ${
                  mode === 'milan'
                    ? 'bg-maroon text-amber-50 dark:bg-amber-500 dark:text-slate-950'
                    : 'text-stone-600 dark:text-stone-300'
                }`}
              >
                <Heart className="w-3.5 h-3.5 shrink-0" />
                <span>कुंडली मिलान (36 गुण)</span>
              </button>
            </div>

            {hasActiveResult && (
              <>
                <button
                  type="button"
                  onClick={handleShareChartUrl}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white dark:bg-slatebg-card border border-stone-300 dark:border-slate-700 text-xs font-semibold text-stone-700 dark:text-stone-200 hover:border-maroon dark:hover:border-amber-500 transition"
                >
                  {copiedLink ? (
                    <>
                      <Check className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                      <span>लिंक कॉपी हुआ</span>
                    </>
                  ) : (
                    <>
                      <Share2 className="w-4 h-4 shrink-0 text-maroon dark:text-amber-400" />
                      <span>लिंक शेयर करें</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white dark:bg-slatebg-card border border-stone-300 dark:border-slate-700 text-xs font-semibold text-stone-700 dark:text-stone-200 hover:border-maroon dark:hover:border-amber-500 transition"
                >
                  <Printer className="w-4 h-4 shrink-0 text-maroon dark:text-amber-400" />
                  <span>प्रिंट / PDF</span>
                </button>
              </>
            )}
          </div>
        </div>

        {/* FORM: Individual Kundali */}
        {mode === 'single' ? (
          <form
            onSubmit={handleGenerateSingle}
            className="space-y-3 pt-3 border-t border-stone-200/80 dark:border-slate-800 print:hidden"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              <label className="space-y-1 min-w-0">
                <span className="text-xs font-semibold text-stone-600 dark:text-stone-300 flex items-center gap-1">
                  <User className="w-3.5 h-3.5 shrink-0 text-maroon dark:text-amber-400" /> नाम
                </span>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="अपना नाम लिखें"
                  className="w-full h-10 px-3 rounded-xl bg-white dark:bg-slatebg-card border border-stone-300 dark:border-slate-700 text-base sm:text-sm focus:outline-none focus:border-maroon dark:focus:border-amber-500"
                />
              </label>

              <label className="space-y-1 min-w-0">
                <span className="text-xs font-semibold text-stone-600 dark:text-stone-300 flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 shrink-0 text-maroon dark:text-amber-400" /> जन्म तिथि
                </span>
                <input
                  type="date"
                  required
                  value={dateStr}
                  onChange={(e) => {
                    setDateStr(e.target.value);
                    if (formError) setFormError('');
                  }}
                  className="w-full h-10 px-3 rounded-xl bg-white dark:bg-slatebg-card border border-stone-300 dark:border-slate-700 text-base sm:text-sm focus:outline-none focus:border-maroon dark:focus:border-amber-500"
                />
              </label>

              <label className="space-y-1 min-w-0">
                <span className="text-xs font-semibold text-stone-600 dark:text-stone-300 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 shrink-0 text-maroon dark:text-amber-400" /> जन्म समय
                </span>
                <input
                  type="time"
                  required
                  value={timeStr}
                  onChange={(e) => {
                    setTimeStr(e.target.value);
                    if (formError) setFormError('');
                  }}
                  className="w-full h-10 px-3 rounded-xl bg-white dark:bg-slatebg-card border border-stone-300 dark:border-slate-700 text-base sm:text-sm focus:outline-none focus:border-maroon dark:focus:border-amber-500"
                />
              </label>

              <div className="min-w-0">
                <CitySearchInput
                  value={city}
                  onChange={(c) => {
                    setCity(c);
                    if (formError) setFormError('');
                  }}
                />
              </div>

              <div className="flex items-end min-w-0">
                <button
                  type="submit"
                  className="w-full h-10 px-4 rounded-xl bg-maroon text-amber-50 text-sm font-bold hover:bg-maroon-dark shadow-sm transition"
                >
                  कुंडली बनाएँ ✨
                </button>
              </div>
            </div>

            {formError && (
              <p className="text-xs font-semibold text-rose-700 dark:text-rose-400 flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{formError}</span>
              </p>
            )}
          </form>
        ) : (
          /* FORM: 36-Guna Ashtakoota Milan */
          <form
            onSubmit={handleGenerateMilan}
            className="space-y-4 pt-3 border-t border-stone-200/80 dark:border-slate-800 print:hidden"
          >
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="min-w-0 p-4 rounded-2xl bg-white/80 dark:bg-slatebg-card border border-stone-200 dark:border-slate-700 space-y-3">
                <div className="text-xs font-bold text-maroon dark:text-amber-300">
                  वर (लड़के) का जन्म विवरण
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    value={boyForm.name}
                    onChange={(e) => setBoyForm((p) => ({ ...p, name: e.target.value }))}
                    placeholder="वर का नाम"
                    className="w-full h-10 px-3 rounded-xl bg-white dark:bg-slatebg-deep border border-stone-300 dark:border-slate-700 text-base sm:text-sm"
                  />
                  <input
                    type="date"
                    required
                    value={boyForm.dateStr}
                    onChange={(e) => {
                      setBoyForm((p) => ({ ...p, dateStr: e.target.value }));
                      if (milanError) setMilanError('');
                    }}
                    className="w-full h-10 px-3 rounded-xl bg-white dark:bg-slatebg-deep border border-stone-300 dark:border-slate-700 text-base sm:text-sm"
                  />
                  <input
                    type="time"
                    required
                    value={boyForm.timeStr}
                    onChange={(e) => {
                      setBoyForm((p) => ({ ...p, timeStr: e.target.value }));
                      if (milanError) setMilanError('');
                    }}
                    className="w-full h-10 px-3 rounded-xl bg-white dark:bg-slatebg-deep border border-stone-300 dark:border-slate-700 text-base sm:text-sm"
                  />
                  <CitySearchInput
                    label="वर का जन्म स्थान"
                    value={boyForm.city}
                    onChange={(c) => {
                      setBoyForm((p) => ({ ...p, city: c }));
                      if (milanError) setMilanError('');
                    }}
                  />
                </div>
              </div>

              <div className="min-w-0 p-4 rounded-2xl bg-white/80 dark:bg-slatebg-card border border-stone-200 dark:border-slate-700 space-y-3">
                <div className="text-xs font-bold text-maroon dark:text-amber-300">
                  वधू (लड़की) का जन्म विवरण
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    value={girlForm.name}
                    onChange={(e) => setGirlForm((p) => ({ ...p, name: e.target.value }))}
                    placeholder="वधू का नाम"
                    className="w-full h-10 px-3 rounded-xl bg-white dark:bg-slatebg-deep border border-stone-300 dark:border-slate-700 text-base sm:text-sm"
                  />
                  <input
                    type="date"
                    required
                    value={girlForm.dateStr}
                    onChange={(e) => {
                      setGirlForm((p) => ({ ...p, dateStr: e.target.value }));
                      if (milanError) setMilanError('');
                    }}
                    className="w-full h-10 px-3 rounded-xl bg-white dark:bg-slatebg-deep border border-stone-300 dark:border-slate-700 text-base sm:text-sm"
                  />
                  <input
                    type="time"
                    required
                    value={girlForm.timeStr}
                    onChange={(e) => {
                      setGirlForm((p) => ({ ...p, timeStr: e.target.value }));
                      if (milanError) setMilanError('');
                    }}
                    className="w-full h-10 px-3 rounded-xl bg-white dark:bg-slatebg-deep border border-stone-300 dark:border-slate-700 text-base sm:text-sm"
                  />
                  <CitySearchInput
                    label="वधू का जन्म स्थान"
                    value={girlForm.city}
                    onChange={(c) => {
                      setGirlForm((p) => ({ ...p, city: c }));
                      if (milanError) setMilanError('');
                    }}
                  />
                </div>
              </div>
            </div>

            {milanError && (
              <p className="text-xs font-semibold text-rose-700 dark:text-rose-400 flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{milanError}</span>
              </p>
            )}

            <button
              type="submit"
              className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-maroon text-amber-50 text-sm font-bold hover:bg-maroon-dark transition"
            >
              36 गुण मिलान निकालें ✨
            </button>
          </form>
        )}
      </section>

      {/* ==================== MODE 1: INDIVIDUAL KUNDALI ==================== */}
      {mode === 'single' ? (
        !kundali ? (
          <section className="w-full min-w-0 rounded-2xl border border-dashed border-stone-300 dark:border-slate-700 bg-white/70 dark:bg-slatebg-card/70 p-8 sm:p-12 text-center space-y-3">
            <div className="w-12 h-12 mx-auto rounded-2xl bg-maroon/10 dark:bg-amber-500/15 text-maroon dark:text-amber-300 flex items-center justify-center">
              <Sparkles className="w-6 h-6" />
            </div>
            <h2 className="text-lg sm:text-xl font-serif font-bold text-ink dark:text-stone-100">
              अपनी वैदिक जन्म कुंडली बनाने के लिए विवरण भरें
            </h2>
            <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-400 max-w-xl mx-auto leading-relaxed">
              ऊपर अपनी <strong>जन्म तिथि</strong>, <strong>जन्म समय</strong> और <strong>जन्म स्थान</strong> चुनकर{' '}
              <strong>“कुंडली बनाएँ ✨”</strong> पर क्लिक करें। लग्न (D1), नवमांश (D9), चंद्र कुंडली,
              नवग्रह अंश, विंशोत्तरी दशा एवं योग-दोष तुरंत तैयार हो जाएँगे।
            </p>
          </section>
        ) : (
          <>
            <section className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
              <div className="min-w-0 rounded-2xl bg-white dark:bg-slatebg-card border border-stone-200 dark:border-slatebg-border p-4">
                <div className="text-[11px] font-bold text-stone-500">लग्न (D1) / नवमांश (D9)</div>
                <div className="text-lg font-serif font-bold text-maroon dark:text-amber-300 mt-0.5 break-words">
                  {kundali.avakhada.lagna}
                </div>
                <div className="text-xs text-stone-500 break-words">
                  D9 लग्न: {kundali.avakhada.navamsaLagna}
                </div>
              </div>

              <div className="min-w-0 rounded-2xl bg-white dark:bg-slatebg-card border border-stone-200 dark:border-slatebg-border p-4">
                <div className="text-[11px] font-bold text-stone-500">चंद्र राशि एवं स्वामी</div>
                <div className="text-lg font-serif font-bold text-maroon dark:text-amber-300 mt-0.5 break-words">
                  {kundali.avakhada.rashi}
                </div>
                <div className="text-xs text-stone-500 break-words">
                  स्वामी: {kundali.avakhada.rashiLord} • नाड़ी: {kundali.avakhada.nadi}
                </div>
              </div>

              <div className="min-w-0 rounded-2xl bg-white dark:bg-slatebg-card border border-stone-200 dark:border-slatebg-border p-4">
                <div className="text-[11px] font-bold text-stone-500">जन्म नक्षत्र एवं नामाक्षर</div>
                <div className="text-lg font-serif font-bold text-maroon dark:text-amber-300 mt-0.5 break-words">
                  {kundali.avakhada.nakshatra}
                </div>
                <div className="text-xs text-stone-500 break-words">
                  नामाक्षर: “{kundali.avakhada.naamAkshar}” • योनि: {kundali.avakhada.yoni}
                </div>
              </div>

              <div className="min-w-0 rounded-2xl bg-white dark:bg-slatebg-card border border-stone-200 dark:border-slatebg-border p-4">
                <div className="text-[11px] font-bold text-stone-500">सक्रिय महादशा / अंतर्दशा</div>
                <div className="text-lg font-serif font-bold text-emerald-700 dark:text-emerald-300 mt-0.5 break-words">
                  {kundali.dasha.currentMaha?.lord} / {kundali.dasha.currentAntar?.lord}
                </div>
                <div className="text-xs text-stone-500 truncate">
                  {kundali.dasha.currentPratyantar
                    ? `प्रत्यंतर: ${kundali.dasha.currentPratyantar.lord}`
                    : `${kundali.dasha.currentMaha?.endText} तक`}
                </div>
              </div>
            </section>

            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-200 dark:border-slate-800 pb-3 print:hidden">
              <div className="flex flex-wrap gap-1.5">
                {SINGLE_TABS.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => handleTabSwitch(t.id)}
                    className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition ${
                      activeTab === t.id
                        ? 'bg-maroon text-amber-50 dark:bg-amber-500 dark:text-slate-950'
                        : 'bg-parchment/70 dark:bg-slate-800 text-stone-700 dark:text-stone-300 hover:bg-stone-200/80 dark:hover:bg-slate-700'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              {activeTab === 'chart' && (
                <div className="inline-flex p-0.5 rounded-lg bg-stone-100 dark:bg-slate-800 text-xs">
                  <button
                    type="button"
                    onClick={() => handleStyleSwitch('north')}
                    className={`px-2.5 py-1 rounded-md font-semibold ${
                      chartStyle === 'north'
                        ? 'bg-white dark:bg-slate-700 text-maroon dark:text-amber-300 shadow-xs'
                        : 'text-stone-500'
                    }`}
                  >
                    उत्तर भारतीय
                  </button>
                  <button
                    type="button"
                    onClick={() => handleStyleSwitch('south')}
                    className={`px-2.5 py-1 rounded-md font-semibold ${
                      chartStyle === 'south'
                        ? 'bg-white dark:bg-slate-700 text-maroon dark:text-amber-300 shadow-xs'
                        : 'text-stone-500'
                    }`}
                  >
                    दक्षिण भारतीय
                  </button>
                </div>
              )}
            </div>

            {activeTab === 'chart' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <VedicChartCard
                    houses={kundali.lagnaHouses}
                    title="लग्न कुंडली (D1)"
                    centerLabel="लग्न (D1)"
                    styleType={chartStyle}
                  />
                  <VedicChartCard
                    houses={kundali.navamsaHouses}
                    title="नवमांश कुंडली (D9)"
                    centerLabel="नवमांश (D9)"
                    styleType={chartStyle}
                  />
                  <VedicChartCard
                    houses={kundali.chandraHouses}
                    title="चंद्र कुंडली (राशि)"
                    centerLabel="चंद्र चक्र"
                    styleType={chartStyle}
                  />
                </div>

                <section className="w-full min-w-0 rounded-2xl border border-stone-200 dark:border-slatebg-border bg-white dark:bg-slatebg-card p-4 sm:p-6 space-y-4">
                  <h2 className="font-serif font-bold text-xl text-maroon dark:text-amber-300 flex items-center gap-2">
                    <Compass className="w-5 h-5 shrink-0" />
                    <span>अवकहड़ा चक्र एवं खगोलीय संदर्भ</span>
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-sm">
                    {[
                      ['नाम', kundali.meta.name],
                      ['जन्म तिथि व समय', `${kundali.meta.dateStr} • ${kundali.meta.timeStr} (UTC+${kundali.meta.city.tz})`],
                      ['स्थान व निर्देशांक', `${kundali.meta.city.name} (${kundali.meta.city.lat.toFixed(2)}°N, ${kundali.meta.city.lon.toFixed(2)}°E)`],
                      ['जन्म तिथि (पंचांग)', kundali.avakhada.tithi],
                      ['जन्म वार / योग / करण', `${kundali.avakhada.vara} • ${kundali.avakhada.yoga} • ${kundali.avakhada.karana}`],
                      ['गण / नाड़ी / योनि', `${kundali.avakhada.gana} • ${kundali.avakhada.nadi} • ${kundali.avakhada.yoni}`],
                      ['पाया / तत्त्व / स्वभाव', `${kundali.avakhada.paya} • ${kundali.avakhada.tatva} • ${kundali.avakhada.swabhav}`],
                      ['अनुकूल रंग व वार', `${kundali.avakhada.luckyColor} • ${kundali.avakhada.luckyDay}`],
                      ['अयनांश (True Lahiri)', `${kundali.meta.ayanamsaDeg}°`],
                    ].map(([k, v]) => (
                      <div
                        key={k}
                        className="min-w-0 p-3 rounded-xl bg-parchment/50 dark:bg-slate-900/60 border border-stone-200/70 dark:border-slate-800"
                      >
                        <div className="text-[11px] font-semibold text-stone-500">{k}</div>
                        <div className="font-bold text-ink dark:text-stone-100 mt-0.5 break-words">{v}</div>
                      </div>
                    ))}
                  </div>
                </section>
              </div>
            )}

            {activeTab === 'planets' && (
              <section className="w-full min-w-0 rounded-2xl border border-stone-200 dark:border-slatebg-border bg-white dark:bg-slatebg-card overflow-hidden">
                <div className="p-4 sm:p-5 border-b border-stone-200 dark:border-slate-800">
                  <h2 className="font-serif font-bold text-lg sm:text-xl text-maroon dark:text-amber-300 break-words">
                    नवग्रह स्पष्ट तालिका (D1 + D9 नवमांश • अयनांश {kundali.meta.ayanamsaDeg}°)
                  </h2>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="bg-parchment dark:bg-slate-800/90 border-b border-stone-200 dark:border-slate-700 text-maroon dark:text-amber-300">
                        <th className="px-4 py-3 font-bold">ग्रह</th>
                        <th className="px-4 py-3 font-bold">राशि (D1)</th>
                        <th className="px-4 py-3 font-bold">अंश</th>
                        <th className="px-4 py-3 font-bold">भाव</th>
                        <th className="px-4 py-3 font-bold">नवमांश (D9)</th>
                        <th className="px-4 py-3 font-bold">नक्षत्र (चरण)</th>
                        <th className="px-4 py-3 font-bold">अवस्था / बल</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-200 dark:divide-slate-800">
                      {kundali.planets.map((p) => (
                        <tr key={p.key} className="hover:bg-stone-50 dark:hover:bg-slate-800/40">
                          <td className="px-4 py-3 font-bold text-ink dark:text-stone-100">
                            <div className="flex flex-wrap items-center gap-1">
                              <span>{p.name}</span>
                              {p.isRetro && (
                                <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-800 dark:text-amber-300">
                                  वक्री
                                </span>
                              )}
                              {p.isCombust && (
                                <span className="inline-flex items-center gap-0.5 text-[10px] px-1.5 py-0.5 rounded bg-rose-500/15 text-rose-700 dark:text-rose-300">
                                  <Flame className="w-2.5 h-2.5" /> अस्त
                                </span>
                              )}
                              {p.isVargottama && (
                                <span className="inline-flex items-center gap-0.5 text-[10px] px-1.5 py-0.5 rounded bg-indigo-500/15 text-indigo-700 dark:text-indigo-300">
                                  <Star className="w-2.5 h-2.5" /> वर्गोत्तम
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            {p.rashiName} <span className="text-xs text-stone-500">({p.rashiLord})</span>
                          </td>
                          <td className="px-4 py-3 font-mono text-xs">{p.degText}</td>
                          <td className="px-4 py-3 font-semibold">{p.house}वाँ</td>
                          <td className="px-4 py-3 font-medium">{p.navamsaRashiName}</td>
                          <td className="px-4 py-3">
                            {p.nakshatra} <span className="text-xs text-stone-500">(चरण {p.pada})</span>
                          </td>
                          <td className="px-4 py-3">
                            <span
                              className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                                p.dignity === 'उच्च' || p.dignity === 'स्वराशि'
                                  ? 'bg-emerald-600/15 text-emerald-800 dark:text-emerald-300'
                                  : p.dignity === 'नीच'
                                  ? 'bg-rose-600/15 text-rose-800 dark:text-rose-300'
                                  : 'bg-stone-100 dark:bg-slate-800 text-stone-600 dark:text-stone-300'
                              }`}
                            >
                              {p.dignity}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            )}

            {activeTab === 'life' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {kundali.lifeInsights.map((item) => (
                    <div
                      key={item.id}
                      className="min-w-0 rounded-2xl border border-stone-200 dark:border-slatebg-border bg-white dark:bg-slatebg-card p-4 sm:p-5 space-y-2.5"
                    >
                      <h3 className="font-serif font-bold text-lg text-maroon dark:text-amber-300 break-words">
                        {item.title}
                      </h3>
                      <div className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-parchment/80 dark:bg-slate-800 text-stone-700 dark:text-amber-200 inline-block max-w-full break-words">
                        {item.highlight}
                      </div>
                      <p className="text-sm text-stone-800 dark:text-stone-200 leading-relaxed break-words">
                        {item.text}
                      </p>
                    </div>
                  ))}
                </div>

                <section className="w-full min-w-0 rounded-2xl border border-stone-200 dark:border-slatebg-border bg-white dark:bg-slatebg-card p-4 sm:p-5 space-y-4">
                  <h2 className="font-serif font-bold text-xl text-maroon dark:text-amber-300 flex items-center gap-2">
                    <Layers className="w-5 h-5 shrink-0" />
                    <span>सभी 12 भावों (Houses) का विवरण</span>
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {kundali.lagnaHouses.map((h) => (
                      <div
                        key={h.house}
                        className="min-w-0 p-3.5 rounded-xl bg-parchment/50 dark:bg-slate-900/60 border border-stone-200/70 dark:border-slate-800 space-y-1"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-bold text-sm text-maroon dark:text-amber-300">
                            {h.house}. {h.meta.name}
                          </span>
                          <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-white dark:bg-slate-800 text-stone-600 dark:text-stone-300">
                            {h.rashiName} ({h.lord})
                          </span>
                        </div>
                        <p className="text-xs text-stone-600 dark:text-stone-400 break-words">
                          {h.meta.domain}
                        </p>
                        <div className="text-xs font-semibold text-ink dark:text-stone-200 pt-1 break-words">
                          स्थित ग्रह:{' '}
                          {h.planets.length > 0
                            ? h.planets.map((p) => p.name).join(', ')
                            : 'रिक्त (भावेश प्रभावी)'}
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              </div>
            )}

            {activeTab === 'dasha' && (
              <section className="space-y-4">
                <div className="w-full min-w-0 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/25 border border-emerald-200 dark:border-emerald-900 p-4 sm:p-5 space-y-3">
                  <div>
                    <div className="text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
                      वर्तमान सक्रिय त्रि-स्तरीय विंशोत्तरी दशा
                    </div>
                    <div className="text-lg sm:text-xl font-serif font-bold text-ink dark:text-stone-50 mt-1 break-words">
                      {kundali.dasha.currentMaha?.lord} महादशा → {kundali.dasha.currentAntar?.lord} अंतर्दशा
                      {kundali.dasha.currentPratyantar
                        ? ` → ${kundali.dasha.currentPratyantar.lord} प्रत्यंतर दशा`
                        : ''}
                    </div>
                    <p className="text-sm text-stone-700 dark:text-stone-300 mt-1 break-words">
                      {kundali.dasha.currentMaha?.theme}
                    </p>
                  </div>

                  {kundali.dasha.currentAntar?.pratyantardashas?.length > 0 && (
                    <div className="pt-2 border-t border-emerald-200/70 dark:border-emerald-900">
                      <div className="text-[11px] font-bold text-emerald-900 dark:text-emerald-300 mb-2">
                        वर्तमान {kundali.dasha.currentAntar.lord} अंतर्दशा में प्रत्यंतर दशा क्रम:
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                        {kundali.dasha.currentAntar.pratyantardashas.map((pr, pIdx) => (
                          <div
                            key={pIdx}
                            className={`min-w-0 p-2 rounded-lg border ${
                              pr.isCurrent
                                ? 'bg-emerald-600 text-white border-emerald-600 font-bold'
                                : 'bg-white/80 dark:bg-slate-900/60 border-emerald-200/70 dark:border-slate-800'
                            }`}
                          >
                            <div>
                              {pr.lord} प्रत्यंतर {pr.isCurrent ? '• अभी' : ''}
                            </div>
                            <div className="text-[10px] opacity-85">
                              {pr.startText} – {pr.endText}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div className="space-y-2.5">
                  {kundali.dasha.mahadashas.map((m, idx) => {
                    const isOpen = expandedDasha === idx || (expandedDasha === null && m.isCurrent);
                    return (
                      <div
                        key={`${m.lord}-${idx}`}
                        className={`rounded-2xl border overflow-hidden transition ${
                          m.isCurrent
                            ? 'border-maroon dark:border-amber-500 bg-parchment/60 dark:bg-amber-950/20'
                            : 'border-stone-200 dark:border-slatebg-border bg-white dark:bg-slatebg-card'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => setExpandedDasha(isOpen ? -1 : idx)}
                          className="w-full p-4 text-left flex flex-wrap items-center justify-between gap-2"
                        >
                          <div className="flex flex-wrap items-center gap-2.5">
                            <span className="font-serif font-bold text-base text-maroon dark:text-amber-300">
                              {m.lord} महादशा ({m.years} वर्ष)
                            </span>
                            {m.isCurrent && (
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-maroon text-amber-50 dark:bg-amber-500 dark:text-slate-950">
                                सक्रिय
                              </span>
                            )}
                          </div>
                          <span className="text-xs font-mono text-stone-600 dark:text-stone-400">
                            {m.startText} — {m.endText}
                          </span>
                        </button>

                        {isOpen && (
                          <div className="px-4 pb-4 space-y-3 border-t border-stone-200/70 dark:border-slate-800 pt-3">
                            <p className="text-xs sm:text-sm text-stone-700 dark:text-stone-300 break-words">
                              {m.theme}
                            </p>
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                              {m.antardashas.map((a, aIdx) => (
                                <div
                                  key={aIdx}
                                  className={`min-w-0 p-2.5 rounded-xl border ${
                                    a.isCurrent
                                      ? 'bg-emerald-50 dark:bg-emerald-950/35 border-emerald-400 dark:border-emerald-700 font-semibold'
                                      : 'bg-white/80 dark:bg-slate-900/60 border-stone-200 dark:border-slate-800'
                                  }`}
                                >
                                  <div className="text-maroon dark:text-amber-300 font-bold">
                                    {m.lord} / {a.lord} {a.isCurrent ? '• अभी' : ''}
                                  </div>
                                  <div className="text-[11px] text-stone-500 dark:text-stone-400 mt-0.5">
                                    {a.startText} – {a.endText}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            {activeTab === 'yogas' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {kundali.yogasAndDoshas.map((item) => (
                  <div
                    key={item.title}
                    className="min-w-0 rounded-2xl border border-stone-200 dark:border-slatebg-border bg-white dark:bg-slatebg-card p-4 sm:p-5 space-y-2.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-serif font-bold text-lg text-ink dark:text-stone-100 break-words">
                        {item.title}
                      </h3>
                      <span
                        className={`inline-flex items-center gap-1 text-xs font-bold px-2.5 py-0.5 rounded-full shrink-0 ${
                          item.positive
                            ? 'bg-emerald-600/15 text-emerald-800 dark:text-emerald-300'
                            : 'bg-amber-500/15 text-amber-800 dark:text-amber-300'
                        }`}
                      >
                        {item.positive ? (
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                        ) : (
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                        )}
                        {item.status}
                      </span>
                    </div>
                    <p className="text-sm text-stone-700 dark:text-stone-300 leading-relaxed break-words">
                      {item.detail}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </>
        )
      ) : !milanResult ? (
        /* ==================== MODE 2 EMPTY STATE ==================== */
        <section className="w-full min-w-0 rounded-2xl border border-dashed border-stone-300 dark:border-slate-700 bg-white/70 dark:bg-slatebg-card/70 p-8 sm:p-12 text-center space-y-3">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-maroon/10 dark:bg-amber-500/15 text-maroon dark:text-amber-300 flex items-center justify-center">
            <Heart className="w-6 h-6" />
          </div>
          <h2 className="text-lg sm:text-xl font-serif font-bold text-ink dark:text-stone-100">
            36 गुण अष्टकूट मिलान के लिए वर व वधू का विवरण भरें
          </h2>
          <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-400 max-w-xl mx-auto leading-relaxed">
            ऊपर वर और वधू दोनों की <strong>जन्म तिथि</strong>, <strong>जन्म समय</strong> और{' '}
            <strong>जन्म स्थान</strong> चुनकर <strong>“36 गुण मिलान निकालें ✨”</strong> पर क्लिक करें।
          </p>
        </section>
      ) : (
        /* ==================== MODE 2: 36-GUNA ASHTAKOOTA MILAN ==================== */
        <div className="space-y-6">
          <section className="w-full min-w-0 rounded-2xl sm:rounded-3xl border border-stone-200 dark:border-slatebg-border bg-white dark:bg-slatebg-card p-5 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="min-w-0 flex-1 space-y-2">
              <div className="text-xs font-bold uppercase tracking-wider text-maroon dark:text-amber-400">
                अष्टकूट गुण मिलान परिणाम
              </div>
              <h2 className="text-2xl sm:text-3xl font-serif font-bold text-ink dark:text-stone-50 break-words">
                {milanResult.boy.meta.name} एवं {milanResult.girl.meta.name}
              </h2>
              <p className="text-sm text-stone-600 dark:text-stone-300 break-words">
                वर: {milanResult.boy.avakhada.rashi} राशि ({milanResult.boy.avakhada.nakshatra}) • वधू:{' '}
                {milanResult.girl.avakhada.rashi} राशि ({milanResult.girl.avakhada.nakshatra})
              </p>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-600/15 text-emerald-800 dark:text-emerald-300">
                {milanResult.report.verdict}
              </div>
            </div>

            <div className="flex flex-col items-center justify-center w-32 h-32 mx-auto sm:mx-0 shrink-0 rounded-full border-4 border-maroon dark:border-amber-500 bg-parchment/70 dark:bg-slate-900">
              <div className="text-3xl font-serif font-bold text-maroon dark:text-amber-300">
                {milanResult.report.totalScore}
              </div>
              <div className="text-xs font-semibold text-stone-500">36 गुणों में से</div>
            </div>
          </section>

          <section className="w-full min-w-0 rounded-2xl border border-stone-200 dark:border-slatebg-border bg-white dark:bg-slatebg-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-parchment dark:bg-slate-800/90 border-b border-stone-200 dark:border-slate-700 text-maroon dark:text-amber-300">
                    <th className="px-4 py-3 font-bold">कूट</th>
                    <th className="px-4 py-3 font-bold">वर ({milanResult.boy.meta.name})</th>
                    <th className="px-4 py-3 font-bold">वधू ({milanResult.girl.meta.name})</th>
                    <th className="px-4 py-3 font-bold">प्राप्त / अधिकतम</th>
                    <th className="px-4 py-3 font-bold">महत्व</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-200 dark:divide-slate-800">
                  {milanResult.report.kootas.map((k) => (
                    <tr key={k.name}>
                      <td className="px-4 py-3 font-bold">{k.name}</td>
                      <td className="px-4 py-3">{k.boy}</td>
                      <td className="px-4 py-3">{k.girl}</td>
                      <td className="px-4 py-3 font-mono font-bold text-maroon dark:text-amber-300">
                        {k.score} / {k.max}
                      </td>
                      <td className="px-4 py-3 text-xs text-stone-600 dark:text-stone-400">
                        {k.meaning}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="w-full min-w-0 rounded-2xl border border-stone-200 dark:border-slatebg-border bg-parchment/60 dark:bg-slatebg-card p-4 sm:p-5 space-y-2">
            <h3 className="font-serif font-bold text-lg text-maroon dark:text-amber-300">
              मांगलिक एवं नाड़ी-भकूट निष्कर्ष
            </h3>
            <p className="text-sm text-stone-800 dark:text-stone-200 break-words">
              <strong>मांगलिक संतुलन:</strong> {milanResult.report.manglikNote}
            </p>
            <p className="text-sm text-stone-800 dark:text-stone-200 break-words">
              <strong>नाड़ी विचार:</strong>{' '}
              {milanResult.report.nadiDosha
                ? 'समान नाड़ी होने के कारण नाड़ी दोष बन रहा है — पारंपरिक विवाह निर्णय से पूर्व विद्वान ज्योतिषी से परिहार की जाँच कराएँ।'
                : 'नाड़ी दोष नहीं है (शुभ स्थिति)।'}
            </p>
          </section>
        </div>
      )}

      {/* Deep-Link to Part 12 Theory */}
      <section className="w-full min-w-0 rounded-2xl bg-parchment/70 dark:bg-slatebg-card border border-stone-200 dark:border-slate-700 p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 print:hidden">
        <div className="min-w-0 flex-1 space-y-1">
          <div className="font-serif font-bold text-base text-maroon dark:text-amber-300 flex items-center gap-2">
            <BookOpen className="w-4 h-4 shrink-0" />
            <span className="break-words">वैदिक ज्योतिष, कुंडली और दशा का शास्त्रीय आधार पढ़ें (भाग 12)</span>
          </div>
          <p className="text-xs text-stone-600 dark:text-stone-400 break-words">
            12 राशियाँ, 12 भाव, 27 नक्षत्र, नवमांश और विंशोत्तरी दशा का मूल विज्ञान हमारे विश्वकोश में समझें।
          </p>
        </div>
        <div className="flex flex-wrap gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onSelectArticle('12-7')}
            className="px-3.5 py-2 rounded-xl bg-maroon text-amber-50 text-xs font-semibold hover:bg-maroon-dark transition"
          >
            जन्म कुंडली एवं 12 भाव →
          </button>
          <button
            type="button"
            onClick={() => onSelectArticle('12-10')}
            className="px-3.5 py-2 rounded-xl bg-white dark:bg-slate-800 border border-stone-300 dark:border-slate-700 text-xs font-semibold text-stone-800 dark:text-stone-200 hover:border-maroon dark:hover:border-amber-500 transition"
          >
            विंशोत्तरी दशा विज्ञान →
          </button>
        </div>
      </section>

      <p className="text-[11px] text-stone-500 dark:text-stone-400 text-center break-words">
        अस्वीकरण: यह कुंडली एवं मिलान VSOP87/NOVAS खगोलीय सूत्रों (True Lahiri Ayanamsa) पर आधारित शैक्षणिक व पारंपरिक विश्लेषण है। विवाह या महत्वपूर्ण जीवन निर्णयों हेतु योग्य ज्योतिष विद्वान से परामर्श अवश्य लें।
      </p>
    </div>
  );
}