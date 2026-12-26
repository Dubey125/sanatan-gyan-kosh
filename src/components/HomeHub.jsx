// src/components/HomeHub.jsx
import React, { useState, useMemo } from 'react';
import {
  BookOpen,
  ArrowRight,
  Download,
  Share2,
  Shuffle,
  Sparkles,
  Compass,
  Layers,
  Calendar,
  BookMarked,
} from 'lucide-react';
import { CURRICULUM } from '../data/curriculum';
import {
  DAILY_SHLOKAS,
  GUIDED_TRACKS,
  getTodayShlokaIndex,
} from '../data/homeHighlights';
import {
  downloadShlokaCard,
  generateShlokaCardBlob,
} from '../utils/shlokaCardGenerator';
import {
  computeDailyPanchang,
  PRESET_LOCATIONS,
} from '../utils/panchangEngine';

const FEATURED_STARTERS = [
  { id: '1-1', code: '1.1', label: 'सनातन धर्म क्या है?' },
  { id: '6-6', code: '6.6', label: 'श्रीमद्भगवद्गीता — 18 अध्याय' },
  { id: '13-4', code: '13.4', label: 'श्वेतवाराह कल्प एवं वैवस्वत मन्वंतर' },
  { id: '14-2', code: '14.2', label: 'चार धाम एवं सप्तपुरी' },
];

export function HomeHub({
  totalSubparts,
  lang = 'hi',
  onSelect,
  onOpenPanchang,
  onOpenKundali,
}) {
  const [shlokaIdx, setShlokaIdx] = useState(() => getTodayShlokaIndex());
  const [exporting, setExporting] = useState(false);
  const currentShloka = DAILY_SHLOKAS[shlokaIdx];

  const todayPanchang = useMemo(
    () =>
      computeDailyPanchang({
        location: PRESET_LOCATIONS[0],
        system: 'purnimanta',
      }),
    []
  );

  const handleOpenPanchang = onOpenPanchang || (() => onSelect('12-1'));
  const handleOpenKundali = onOpenKundali || (() => onSelect('12-7'));

  const handleNextShloka = () => {
    setShlokaIdx((prev) => (prev + 1) % DAILY_SHLOKAS.length);
  };

  const handleDownloadCard = async () => {
    setExporting(true);
    try {
      await downloadShlokaCard(currentShloka);
    } finally {
      setExporting(false);
    }
  };

  const handleShareWhatsApp = async () => {
    const shareText = `✦ आज का श्लोक (${currentShloka.theme}) ✦\n\n${currentShloka.sanskrit}\n\nअर्थ: ${currentShloka.meaning}\n— ${currentShloka.source}\n\nअधिक पढ़ें: ${window.location.origin}/gyan/${currentShloka.articleId}`;

    if (navigator.share && navigator.canShare) {
      try {
        const blob = await generateShlokaCardBlob(currentShloka);
        if (blob) {
          const file = new File([blob], `shloka-${currentShloka.articleId}.png`, {
            type: 'image/png',
          });
          if (navigator.canShare({ files: [file] })) {
            await navigator.share({
              title: 'आज का श्लोक — सनातन ज्ञान कोष',
              text: shareText,
              files: [file],
            });
            return;
          }
        }
      } catch {
        // Fallback to WhatsApp link
      }
    }

    const waUrl = `https://wa.me/?text=${encodeURIComponent(shareText)}`;
    window.open(waUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="w-full max-w-6xl mx-auto px-3 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-8 sm:space-y-10 font-hindi-body overflow-x-clip">
      {/* 1. Hero & Quick-Start Hub */}
      <section className="relative w-full max-w-full overflow-hidden rounded-2xl sm:rounded-3xl border border-stone-200/90 dark:border-slatebg-border bg-gradient-to-br from-parchment via-ivory to-amber-50/70 dark:from-slatebg-card dark:via-slatebg-deep dark:to-amber-950/20 p-4 sm:p-8 lg:p-10 shadow-sm">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
          <div className="min-w-0 lg:col-span-7 space-y-4 sm:space-y-5">
            <div className="inline-flex max-w-full flex-wrap items-center gap-1.5 sm:gap-2 px-3 py-1 rounded-2xl sm:rounded-full text-xs font-semibold leading-snug bg-maroon/10 text-maroon dark:bg-amber-500/15 dark:text-amber-300 border border-maroon/20 dark:border-amber-500/30">
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              <span className="break-words">
                15 भाग • {totalSubparts} प्रमाणित अध्याय • 12+ लाख शब्द
              </span>
            </div>

            <h1 className="notranslate text-2xl sm:text-4xl lg:text-5xl font-serif font-bold text-ink dark:text-stone-50 leading-tight break-words">
              {lang === 'hi' ? 'सनातन ज्ञान कोष' : 'Sanatan Gyan Kosh'}
            </h1>

            <p className="text-sm sm:text-base text-stone-700 dark:text-stone-300 max-w-2xl leading-relaxed break-words">
              वेद, उपनिषद, षड्दर्शन, पुराण, रामायण, महाभारत, गीता, लाइव दैनिक पंचांग,
              वैदिक जन्म कुंडली और तीर्थ परंपरा का सुव्यवस्थित, स्रोत-प्रमाणित हिन्दी डिजिटल विश्वकोश।
            </p>

            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 pt-1">
              <button
                type="button"
                onClick={() => onSelect('1-1')}
                className="inline-flex max-w-full items-center gap-2 px-4 sm:px-5 py-2.5 sm:py-3 rounded-xl bg-maroon text-amber-50 text-sm font-semibold hover:bg-maroon-dark shadow-sm transition"
              >
                <BookOpen className="w-4 h-4 shrink-0" />
                <span>भाग 1.1 से प्रारंभ करें</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>

              <button
                type="button"
                onClick={handleOpenPanchang}
                className="inline-flex max-w-full items-center gap-2 px-3.5 sm:px-4 py-2.5 sm:py-3 rounded-xl bg-white/90 dark:bg-slatebg-card border border-stone-300 dark:border-slate-700 text-sm font-semibold text-stone-800 dark:text-stone-200 hover:border-maroon dark:hover:border-amber-500 transition"
              >
                <Calendar className="w-4 h-4 shrink-0 text-maroon dark:text-amber-400" />
                <span>दैनिक पंचांग</span>
              </button>

              <button
                type="button"
                onClick={handleOpenKundali}
                className="inline-flex max-w-full items-center gap-2 px-3.5 sm:px-4 py-2.5 sm:py-3 rounded-xl bg-white/90 dark:bg-slatebg-card border border-stone-300 dark:border-slate-700 text-sm font-semibold text-stone-800 dark:text-stone-200 hover:border-maroon dark:hover:border-amber-500 transition"
              >
                <Sparkles className="w-4 h-4 shrink-0 text-maroon dark:text-amber-400" />
                <span>जन्म कुंडली</span>
              </button>

              <button
                type="button"
                onClick={() => onSelect('1-6')}
                className="inline-flex max-w-full items-center gap-2 px-3.5 sm:px-4 py-2.5 sm:py-3 rounded-xl bg-white/90 dark:bg-slatebg-card border border-stone-300 dark:border-slate-700 text-sm font-semibold text-stone-800 dark:text-stone-200 hover:border-maroon dark:hover:border-amber-500 transition"
              >
                <BookMarked className="w-4 h-4 shrink-0 text-maroon dark:text-amber-400" />
                <span>शब्दावली</span>
              </button>
            </div>
          </div>

          {/* Right Quick-Start Card (Stateless) */}
          <div className="min-w-0 lg:col-span-5">
            <div className="min-w-0 rounded-2xl bg-white/90 dark:bg-slatebg-card/90 border border-stone-200 dark:border-slate-700 p-4 sm:p-5 space-y-3 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-maroon dark:text-amber-400">
                  लोकप्रिय प्रारंभिक अध्याय
                </span>
                <span className="text-[11px] font-semibold text-stone-500">
                  निःशुल्क • बिना लॉगिन
                </span>
              </div>

              <div className="space-y-2 min-w-0">
                {FEATURED_STARTERS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelect(item.id)}
                    className="w-full min-w-0 px-3 sm:px-3.5 py-2.5 rounded-xl bg-parchment/70 dark:bg-slate-800/80 border border-stone-200/80 dark:border-slate-700 hover:border-maroon dark:hover:border-amber-500 text-left transition flex items-center justify-between gap-2 group"
                  >
                    <span className="min-w-0 flex-1 text-xs sm:text-sm font-semibold text-ink dark:text-stone-100 truncate">
                      <span className="font-mono text-maroon dark:text-amber-400 mr-2">
                        {item.code}
                      </span>
                      {item.label}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 shrink-0 text-stone-400 group-hover:text-maroon dark:group-hover:text-amber-300 transition" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Compact Live Today's Panchang Strip */}
      <section className="w-full min-w-0 rounded-2xl border border-stone-200 dark:border-slatebg-border bg-white dark:bg-slatebg-card p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-xs">
        <div className="w-full min-w-0 lg:flex-1 flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-3 sm:gap-5">
          <div className="w-full sm:w-auto min-w-0 flex items-start sm:items-center gap-3">
            <span className="w-10 h-10 rounded-xl bg-maroon/10 dark:bg-amber-500/15 text-maroon dark:text-amber-300 flex items-center justify-center shrink-0">
              <Calendar className="w-5 h-5" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="text-[11px] font-bold uppercase tracking-wider text-maroon dark:text-amber-400 break-words">
                आज का पंचांग • {todayPanchang.location.name} ({todayPanchang.vara})
              </div>
              <div className="text-sm sm:text-base font-serif font-bold text-ink dark:text-stone-100 break-words">
                {todayPanchang.masa}, {todayPanchang.paksha} {todayPanchang.tithi} • {todayPanchang.nakshatra} नक्षत्र
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs text-stone-600 dark:text-stone-300">
            <span className="px-2.5 py-1 rounded-lg bg-parchment/70 dark:bg-slate-800">
              सूर्योदय: <strong>{todayPanchang.sunrise}</strong>
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-rose-50 dark:bg-rose-950/30 text-rose-800 dark:text-rose-300">
              राहु काल: <strong>{todayPanchang.muhurtas.rahuKaal}</strong>
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleOpenPanchang}
          className="inline-flex w-full sm:w-auto items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-maroon text-amber-50 text-xs font-semibold hover:bg-maroon-dark transition shrink-0"
        >
          <span>अपना शहर चुनें / पूर्ण पंचांग</span>
          <ArrowRight className="w-3.5 h-3.5 shrink-0" />
        </button>
      </section>

      {/* 3. आज का श्लोक + WhatsApp Parchment Quote-Card Exporter */}
      <section className="w-full min-w-0 rounded-2xl sm:rounded-3xl bg-parchment/85 dark:bg-amber-950/20 border-2 border-maroon/20 dark:border-amber-500/30 p-4 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-maroon text-amber-50 dark:bg-amber-500 dark:text-slate-950 shrink-0">
              आज का श्लोक
            </span>
            <span className="text-xs font-semibold text-maroon dark:text-amber-300 break-words">
              — {currentShloka.theme}
            </span>
          </div>

          <button
            type="button"
            onClick={handleNextShloka}
            className="inline-flex max-w-full items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white/80 dark:bg-slate-900/80 border border-stone-300 dark:border-slate-700 text-stone-700 dark:text-stone-200 hover:border-maroon dark:hover:border-amber-500 transition"
          >
            <Shuffle className="w-3.5 h-3.5 shrink-0" />
            <span>
              अन्य श्लोक ({shlokaIdx + 1}/{DAILY_SHLOKAS.length})
            </span>
          </button>
        </div>

        <blockquote className="min-w-0 space-y-3 border-l-4 border-maroon dark:border-amber-500 pl-3.5 sm:pl-6">
          <p className="font-sanskrit-shloka text-lg sm:text-2xl font-bold whitespace-pre-line break-words text-ink dark:text-amber-100">
            {currentShloka.sanskrit}
          </p>
          <p className="text-sm sm:text-base text-stone-800 dark:text-stone-200 break-words">
            <strong>अर्थ:</strong> {currentShloka.meaning}
          </p>
          <footer className="text-xs font-semibold text-maroon dark:text-amber-400 break-words">
            — {currentShloka.source}
          </footer>
        </blockquote>

        <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-stone-300/70 dark:border-amber-500/20">
          <button
            type="button"
            disabled={exporting}
            onClick={handleDownloadCard}
            className="inline-flex max-w-full items-center gap-1.5 px-4 py-2 rounded-xl bg-maroon text-amber-50 text-xs font-semibold hover:bg-maroon-dark transition disabled:opacity-60"
          >
            <Download className="w-3.5 h-3.5 shrink-0" />
            <span>{exporting ? 'कार्ड बन रहा है...' : 'PNG कार्ड डाउनलोड करें'}</span>
          </button>

          <button
            type="button"
            onClick={handleShareWhatsApp}
            className="inline-flex max-w-full items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-700 text-white text-xs font-semibold hover:bg-emerald-800 transition"
          >
            <Share2 className="w-3.5 h-3.5 shrink-0" />
            <span>WhatsApp पर शेयर करें</span>
          </button>

          <button
            type="button"
            onClick={() => onSelect(currentShloka.articleId)}
            className="inline-flex max-w-full items-center gap-1.5 px-4 py-2 rounded-xl bg-white dark:bg-slatebg-card border border-stone-300 dark:border-slate-700 text-xs font-semibold text-maroon dark:text-amber-300 hover:border-maroon dark:hover:border-amber-500 sm:ml-auto transition"
          >
            <span>संबंधित अध्याय पढ़ें</span>
            <ArrowRight className="w-3.5 h-3.5 shrink-0" />
          </button>
        </div>
      </section>

      {/* 4. Guided Learning Tracks */}
      <section className="w-full min-w-0 space-y-4">
        <div className="flex items-center gap-2 min-w-0">
          <Compass className="w-5 h-5 shrink-0 text-maroon dark:text-amber-400" />
          <h2 className="text-xl sm:text-2xl font-serif font-bold text-ink dark:text-stone-100 break-words">
            निर्देशित अध्ययन मार्ग (Guided Learning Tracks)
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {GUIDED_TRACKS.map((track) => (
            <div
              key={track.id}
              className="min-w-0 rounded-2xl border border-stone-200 dark:border-slatebg-border bg-white dark:bg-slatebg-card p-4 sm:p-5 flex flex-col justify-between gap-4 hover:border-maroon/60 dark:hover:border-amber-500/60 transition shadow-xs"
            >
              <div className="space-y-2.5 min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full text-white bg-gradient-to-r ${track.accent}`}
                  >
                    {track.badge}
                  </span>
                  <span className="text-xs font-semibold text-stone-500 dark:text-stone-400">
                    {track.chapterIds.length} प्रमुख अध्याय
                  </span>
                </div>

                <h3 className="text-lg font-serif font-bold text-ink dark:text-stone-100 break-words">
                  {track.title}
                </h3>
                <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-400 break-words">
                  {track.subtitle}
                </p>
              </div>

              <div className="pt-2 border-t border-stone-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => onSelect(track.chapterIds[0])}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-maroon dark:text-amber-300 hover:underline"
                >
                  <span>यह मार्ग प्रारंभ करें</span>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 5. Complete 15-Part Curriculum Grid */}
      <section className="w-full min-w-0 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <Layers className="w-5 h-5 shrink-0 text-maroon dark:text-amber-400" />
            <h2 className="text-xl sm:text-2xl font-serif font-bold text-ink dark:text-stone-100 break-words">
              संपूर्ण 15-भाग विश्वकोश पाठ्यक्रम
            </h2>
          </div>
          <span className="text-xs text-stone-500 dark:text-stone-400">
            किसी भी भाग या अध्याय पर क्लिक करें
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {CURRICULUM.map((part) => {
            const subparts = part.subparts || [];
            const firstSubId = subparts[0]?.id;

            return (
              <div
                key={part.id}
                className="min-w-0 rounded-2xl border border-stone-200 dark:border-slatebg-border bg-white dark:bg-slatebg-card p-4 sm:p-5 flex flex-col justify-between gap-4 hover:border-maroon dark:hover:border-amber-500 transition shadow-xs"
              >
                <div className="space-y-2.5 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="w-8 h-8 shrink-0 rounded-xl bg-maroon text-amber-50 dark:bg-amber-500/20 dark:text-amber-300 text-sm font-bold flex items-center justify-center">
                      {part.number}
                    </span>
                    <span className="text-[11px] font-semibold text-stone-500 dark:text-stone-400">
                      {subparts.length} अध्याय
                    </span>
                  </div>

                  <div className="min-w-0">
                    <h3 className="font-serif font-bold text-base sm:text-lg text-ink dark:text-stone-100 leading-snug break-words">
                      {part.titleHi}
                    </h3>
                    {part.titleEn && (
                      <div className="text-[11px] text-stone-500 dark:text-stone-400 mt-0.5 break-words">
                        {part.titleEn}
                      </div>
                    )}
                  </div>

                  <div className="space-y-1 pt-1 min-w-0">
                    {subparts.slice(0, 3).map((sub) => (
                      <button
                        key={sub.id}
                        type="button"
                        onClick={() => onSelect(sub.id)}
                        className="w-full min-w-0 text-left text-xs text-stone-600 dark:text-stone-300 hover:text-maroon dark:hover:text-amber-300 truncate block py-0.5"
                      >
                        <span className="opacity-60 mr-1.5">{sub.code}</span>
                        {sub.titleHi}
                      </button>
                    ))}
                  </div>
                </div>

                {firstSubId && (
                  <div className="pt-2 border-t border-stone-100 dark:border-slate-800">
                    <button
                      type="button"
                      onClick={() => onSelect(firstSubId)}
                      className="w-full inline-flex items-center justify-between gap-2 text-xs font-bold text-maroon dark:text-amber-300 hover:underline"
                    >
                      <span>भाग {part.number} खोलें</span>
                      <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}