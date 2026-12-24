// src/components/visuals/CosmicTimeScale.jsx
import React, { useState } from 'react';
import { Clock, Sparkles, ArrowRight, Layers } from 'lucide-react';

const YUGAS = [
  {
    id: 'satya',
    name: 'सत्ययुग (कृतयुग)',
    ratio: 4,
    divineYears: 4800,
    humanYears: 1728000,
    dharmaLegs: '4 / 4 चरण (सत्य, दया, तप, दान)',
    color: 'from-amber-500 to-yellow-500',
    desc: 'धर्म अपने चारों चरणों पर पूर्णतः प्रतिष्ठित रहता है। अवधि: 4,000 दिव्य वर्ष + 400 संध्या + 400 संध्यांश।',
  },
  {
    id: 'treta',
    name: 'त्रेतायुग',
    ratio: 3,
    divineYears: 3600,
    humanYears: 1296000,
    dharmaLegs: '3 / 4 चरण',
    color: 'from-orange-500 to-amber-500',
    desc: 'यज्ञ, धर्म-अनुशासन और मर्यादा का युग (श्रीराम अवतार)। अवधि: 3,000 दिव्य वर्ष + 600 संध्याकाल।',
  },
  {
    id: 'dwapara',
    name: 'द्वापरयुग',
    ratio: 2,
    divineYears: 2400,
    humanYears: 864000,
    dharmaLegs: '2 / 4 चरण',
    color: 'from-rose-600 to-orange-600',
    desc: 'वेद-विभाजन, महाभारत और गीता उपदेश का युग (श्रीकृष्ण अवतार)। अवधि: 2,000 दिव्य वर्ष + 400 संध्याकाल।',
  },
  {
    id: 'kali',
    name: 'कलियुग (वर्तमान)',
    ratio: 1,
    divineYears: 1200,
    humanYears: 432000,
    dharmaLegs: '1 / 4 चरण (सत्य आधार)',
    color: 'from-maroon to-red-800',
    desc: 'नाम-संकीर्तन, भक्ति और दान की सरल साधना का वर्तमान युग। अवधि: 1,000 दिव्य वर्ष + 200 संध्याकाल।',
    isCurrent: true,
  },
];

const COSMIC_LEVELS = [
  {
    id: 'chaturyuga',
    label: '1 महायुग (चतुर्युग)',
    formula: 'सत्य + त्रेता + द्वापर + कलियुग',
    humanYears: '43,20,000 मानव वर्ष (4.32 मिलियन)',
    divineYears: '12,000 दिव्य वर्ष',
    articleId: '13-2',
  },
  {
    id: 'manvantara',
    label: '1 मन्वंतर (एक मनु का काल)',
    formula: '71 महायुग + संध्याकाल',
    humanYears: '30,67,20,000 मानव वर्ष (~30.67 करोड़)',
    divineYears: '8,52,000 दिव्य वर्ष',
    articleId: '13-3',
  },
  {
    id: 'kalpa',
    label: '1 कल्प (ब्रह्मा का एक दिन)',
    formula: '14 मन्वंतर = 1,000 महायुग',
    humanYears: '4,32,00,00,000 मानव वर्ष (4.32 अरब)',
    divineYears: '1,20,00,000 दिव्य वर्ष',
    articleId: '13-4',
  },
  {
    id: 'brahma_day_night',
    label: 'ब्रह्मा का 1 अहोरात्र (दिन + रात)',
    formula: '2 कल्प (सृष्टि दिन + नैमित्तिक प्रलय रात्रि)',
    humanYears: '8.64 अरब मानव वर्ष',
    divineYears: '2.4 करोड़ दिव्य वर्ष',
    articleId: '13-7',
  },
];

export function CosmicTimeScale({ onSelectArticle }) {
  const [selectedYugaId, setSelectedYugaId] = useState('kali');
  const [divineInput, setDivineInput] = useState(1200);

  const activeYuga = YUGAS.find((y) => y.id === selectedYugaId) || YUGAS[3];
  const convertedHumanYears = Number(divineInput || 0) * 360;

  return (
    <section className="rounded-2xl border border-stone-200 dark:border-slatebg-border bg-white dark:bg-slatebg-card p-5 sm:p-6 space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-maroon dark:text-amber-400 flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5" />
            इंटरैक्टिव ब्रह्मांडीय कालगणना (भाग 13)
          </div>
          <h3 className="font-serif font-bold text-xl text-ink dark:text-stone-100 mt-0.5">
            चतुर्युग (4:3:2:1), मन्वंतर एवं कल्प काल-मापक
          </h3>
        </div>

        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-500/15 text-amber-900 dark:text-amber-300 border border-amber-500/30">
          <Sparkles className="w-3.5 h-3.5" />
          वर्तमान स्थिति: श्वेतवाराह कल्प • 7वाँ वैवस्वत मन्वंतर • 28वाँ महायुग • कलियुग
        </span>
      </div>

      {/* Proportional 4:3:2:1 Bar Visualizer */}
      <div className="space-y-2.5">
        <div className="text-xs font-semibold text-stone-500 dark:text-stone-400">
          एक महायुग (43,20,000 वर्ष) में चारों युगों का आनुपातिक विस्तार — किसी भी युग पर क्लिक करें:
        </div>
        <div className="flex w-full h-11 rounded-xl overflow-hidden border border-stone-200 dark:border-slate-700 shadow-xs">
          {YUGAS.map((y) => {
            const widthPct = (y.ratio / 10) * 100;
            const isSelected = y.id === selectedYugaId;
            return (
              <button
                key={y.id}
                type="button"
                onClick={() => setSelectedYugaId(y.id)}
                style={{ width: `${widthPct}%` }}
                className={`bg-gradient-to-r ${y.color} text-white text-xs font-bold flex items-center justify-center transition-all relative ${
                  isSelected ? 'ring-2 ring-inset ring-white brightness-110' : 'opacity-85 hover:opacity-100'
                }`}
              >
                <span className="truncate px-1">
                  {y.name.split(' ')[0]} ({y.ratio}×)
                </span>
              </button>
            );
          })}
        </div>

        {/* Selected Yuga Detail */}
        <div className="rounded-xl bg-parchment/70 dark:bg-slate-900/70 border border-stone-200 dark:border-slate-800 p-4 grid sm:grid-cols-12 gap-4 items-center">
          <div className="sm:col-span-8 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h4 className="font-serif font-bold text-lg text-maroon dark:text-amber-300">
                {activeYuga.name}
              </h4>
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-white dark:bg-slate-800 text-stone-600 dark:text-stone-300">
                धर्म: {activeYuga.dharmaLegs}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-stone-700 dark:text-stone-300">
              {activeYuga.desc}
            </p>
          </div>
          <div className="sm:col-span-4 rounded-xl bg-white dark:bg-slatebg-card border border-stone-200 dark:border-slate-700 p-3 text-xs space-y-1">
            <div className="text-stone-500">मानव वर्ष अवधि</div>
            <div className="font-mono font-bold text-base text-maroon dark:text-amber-300">
              {activeYuga.humanYears.toLocaleString('en-IN')} वर्ष
            </div>
            <div className="text-[11px] text-stone-500">
              ({activeYuga.divineYears.toLocaleString('en-IN')} दिव्य वर्ष)
            </div>
          </div>
        </div>
      </div>

      {/* Macro Scale Ladder */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {COSMIC_LEVELS.map((lvl) => (
          <div
            key={lvl.id}
            className="rounded-xl border border-stone-200 dark:border-slate-800 bg-stone-50/70 dark:bg-slate-900/50 p-3.5 flex flex-col justify-between gap-2"
          >
            <div className="space-y-1">
              <div className="text-xs font-bold text-maroon dark:text-amber-300 flex items-center gap-1">
                <Layers className="w-3.5 h-3.5 shrink-0" /> {lvl.label}
              </div>
              <div className="text-[11px] text-stone-500 dark:text-stone-400">{lvl.formula}</div>
              <div className="text-xs font-bold text-ink dark:text-stone-100 pt-1">
                {lvl.humanYears}
              </div>
            </div>
            {onSelectArticle && (
              <button
                type="button"
                onClick={() => onSelectArticle(lvl.articleId)}
                className="text-[11px] font-bold text-maroon dark:text-amber-400 hover:underline inline-flex items-center gap-1 pt-1"
              >
                विस्तार से पढ़ें <ArrowRight className="w-3 h-3" />
              </button>
            )}
          </div>
        ))}
      </div>

      {/* Interactive Divine Year <-> Human Year Converter */}
      <div className="rounded-xl bg-amber-50/70 dark:bg-slate-900/70 border border-amber-200/80 dark:border-amber-500/25 p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-0.5">
          <div className="text-xs font-bold text-maroon dark:text-amber-300">
            दिव्य वर्ष → मानव वर्ष कैलकुलेटर (1 दिव्य वर्ष = 360 मानव वर्ष)
          </div>
          <div className="text-xs text-stone-600 dark:text-stone-400">
            स्लाइडर या मान बदलकर पारंपरिक पौराणिक कालगणना जाँचें:
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <input
            type="number"
            min="1"
            max="12000000"
            value={divineInput}
            onChange={(e) => setDivineInput(Math.max(0, Number(e.target.value)))}
            className="w-28 h-9 px-3 rounded-lg bg-white dark:bg-slatebg-card border border-stone-300 dark:border-slate-700 font-mono text-sm font-bold"
          />
          <span className="text-xs font-semibold text-stone-500">दिव्य वर्ष =</span>
          <span className="px-3 py-1.5 rounded-lg bg-maroon text-amber-50 font-mono text-sm font-bold">
            {convertedHumanYears.toLocaleString('en-IN')} मानव वर्ष
          </span>
        </div>
      </div>
    </section>
  );
}