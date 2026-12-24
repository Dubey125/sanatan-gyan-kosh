// src/components/visuals/SacredTirthaMap.jsx
import React, { useState, useMemo } from 'react';
import { MapPin, ArrowRight, Compass } from 'lucide-react';

// Stylized India outline (lat, lon) projected into 420x460 SVG
const INDIA_BORDER = [
  [37.0, 74.8], [35.8, 76.5], [34.5, 78.5], [32.5, 79.0], [31.0, 79.2],
  [29.8, 80.9], [28.0, 81.2], [27.3, 84.5], [26.5, 88.0], [27.8, 88.8],
  [27.0, 89.8], [27.5, 92.5], [28.8, 95.5], [28.0, 97.3], [26.2, 95.2],
  [24.2, 94.3], [22.0, 92.8], [23.8, 91.2], [25.1, 90.0], [25.2, 88.9],
  [22.0, 88.8], [21.5, 87.0], [19.8, 85.8], [17.7, 83.3], [15.8, 80.4],
  [13.1, 80.3], [10.3, 79.9], [9.2, 79.3], [8.1, 77.5], [9.9, 76.2],
  [12.9, 74.8], [15.4, 73.8], [19.0, 72.8], [21.2, 72.6], [20.8, 70.4],
  [22.2, 68.9], [23.6, 68.5], [24.5, 71.0], [26.9, 69.6], [29.9, 73.8],
  [32.5, 74.6], [34.8, 73.8], [36.8, 73.5],
];

function project(lat, lon) {
  return {
    x: Number((30 + ((lon - 68.0) / 29.5) * 360).toFixed(1)),
    y: Number((430 - ((lat - 6.5) / 30.5) * 400).toFixed(1)),
  };
}

const INDIA_PATH =
  INDIA_BORDER.map(([lat, lon], idx) => {
    const { x, y } = project(lat, lon);
    return `${idx === 0 ? 'M' : 'L'}${x},${y}`;
  }).join(' ') + ' Z';

const CATEGORIES = [
  { id: 'all', label: 'सभी तीर्थ', dot: 'bg-maroon' },
  { id: 'chardham', label: 'चार धाम (4)', dot: 'bg-amber-600' },
  { id: 'jyotirlinga', label: '12 ज्योतिर्लिंग', dot: 'bg-maroon' },
  { id: 'saptapuri', label: 'सप्तपुरी (7)', dot: 'bg-emerald-600' },
  { id: 'shakti', label: 'प्रमुख शक्तिपीठ', dot: 'bg-rose-600' },
];

const TIRTHAS = [
  // Char Dham
  { id: 'badrinath', name: 'बद्रीनाथ धाम', state: 'उत्तराखंड', lat: 30.74, lon: 79.49, cats: ['chardham'], articleId: '14-2', desc: 'उत्तर दिशा का प्रमुख वैष्णव धाम, अलकनंदा तट पर नर-नारायण पर्वतों के मध्य स्थित।' },
  { id: 'dwarka', name: 'द्वारका धाम', state: 'गुजरात', lat: 22.24, lon: 68.97, cats: ['chardham', 'saptapuri'], articleId: '14-2', desc: 'पश्चिम दिशा का चार धाम और सप्तपुरी नगर — श्रीकृष्ण की पावन द्वारकापुरी।' },
  { id: 'puri', name: 'जगन्नाथ पुरी', state: 'ओडिशा', lat: 19.81, lon: 85.83, cats: ['chardham'], articleId: '14-2', desc: 'पूर्व दिशा का प्रमुख धाम — श्री जगन्नाथ, बलभद्र व सुभद्रा की विश्वप्रसिद्ध रथयात्रा।' },
  { id: 'rameswaram', name: 'रामेश्वरम्', state: 'तमिलनाडु', lat: 9.29, lon: 79.31, cats: ['chardham', 'jyotirlinga'], articleId: '14-1', desc: 'दक्षिण दिशा का चार धाम एवं द्वादश ज्योतिर्लिंग — श्रीराम द्वारा स्थापित शिवलिंग।' },

  // Remaining 11 Jyotirlingas
  { id: 'somnath', name: 'सोमनाथ ज्योतिर्लिंग', state: 'गुजरात', lat: 20.89, lon: 70.4, cats: ['jyotirlinga'], articleId: '14-1', desc: 'द्वादश ज्योतिर्लिंगों में प्रथम — प्रभास क्षेत्र में अरब सागर के तट पर स्थित।' },
  { id: 'mallikarjuna', name: 'मल्लिकार्जुन (श्रीशैलम)', state: 'आंध्र प्रदेश', lat: 16.07, lon: 78.87, cats: ['jyotirlinga', 'shakti'], articleId: '14-1', desc: 'कृष्णा नदी तट पर स्थित ज्योतिर्लिंग एवं शक्तिपीठ (भ्रमराम्बा देवी) का अद्वितीय संगम।' },
  { id: 'mahakaleshwar', name: 'महाकालेश्वर (उज्जैन)', state: 'मध्य प्रदेश', lat: 23.18, lon: 75.77, cats: ['jyotirlinga', 'saptapuri'], articleId: '14-1', desc: 'क्षिप्रा तट पर एकमात्र दक्षिणमुखी ज्योतिर्लिंग और मोक्षदायिनी अवंतिका पुरी।' },
  { id: 'omkareshwar', name: 'ओंकारेश्वर', state: 'मध्य प्रदेश', lat: 22.24, lon: 76.15, cats: ['jyotirlinga'], articleId: '14-1', desc: 'नर्मदा नदी के ॐ आकार के मान्धाता द्वीप पर स्थित पावन ज्योतिर्लिंग।' },
  { id: 'kedarnath', name: 'केदारनाथ ज्योतिर्लिंग', state: 'उत्तराखंड', lat: 30.73, lon: 79.07, cats: ['jyotirlinga'], articleId: '14-1', desc: 'हिमालय की गोद में मंदाकिनी तट पर स्थित अत्यंत प्राचीन शिव धाम।' },
  { id: 'bhimashankar', name: 'भीमाशंकर', state: 'महाराष्ट्र', lat: 19.07, lon: 73.54, cats: ['jyotirlinga'], articleId: '14-1', desc: 'सह्याद्रि पर्वत श्रृंखला में भीमा नदी के उद्गम स्थल पर स्थित ज्योतिर्लिंग।' },
  { id: 'kashi', name: 'काशी विश्वनाथ', state: 'उत्तर प्रदेश', lat: 25.31, lon: 83.01, cats: ['jyotirlinga', 'saptapuri'], articleId: '14-1', desc: 'गंगा तट पर स्थित अनादि मोक्षनगरी काशी और विश्वप्रसिद्ध ज्योतिर्लिंग।' },
  { id: 'trimbakeshwar', name: 'त्र्यंबकेश्वर', state: 'महाराष्ट्र', lat: 19.93, lon: 73.53, cats: ['jyotirlinga'], articleId: '14-1', desc: 'गोदावरी उद्गम के निकट ब्रह्मा, विष्णु व महेश के त्रिमुखी प्रतीक वाला ज्योतिर्लिंग।' },
  { id: 'vaidyanath', name: 'वैद्यनाथ धाम (देवघर)', state: 'झारखंड', lat: 24.49, lon: 86.7, cats: ['jyotirlinga', 'shakti'], articleId: '14-1', desc: 'रावण-तप कथा से जुड़ा ज्योतिर्लिंग और हृदयपीठ शक्तिपीठ परंपरा।' },
  { id: 'nageshwar', name: 'नागेश्वर ज्योतिर्लिंग', state: 'गुजरात', lat: 22.34, lon: 69.09, cats: ['jyotirlinga'], articleId: '14-1', desc: 'द्वारका क्षेत्र के निकट स्थित प्रसिद्ध ज्योतिर्लिंग (विभिन्न क्षेत्रीय परंपराएँ भी प्रचलित)।' },
  { id: 'grishneshwar', name: 'घृष्णेश्वर (एलोरा)', state: 'महाराष्ट्र', lat: 20.02, lon: 75.17, cats: ['jyotirlinga'], articleId: '14-1', desc: 'एलोरा गुफाओं के समीप स्थित द्वादश ज्योतिर्लिंगों में बारहवाँ पावन स्थान।' },

  // Remaining Saptapuri
  { id: 'ayodhya', name: 'अयोध्या पुरी', state: 'उत्तर प्रदेश', lat: 26.79, lon: 82.2, cats: ['saptapuri'], articleId: '14-2', desc: 'सरयू तट पर स्थित सप्तपुरी की प्रथम मोक्षदायिनी नगरी एवं श्रीराम जन्मभूमि।' },
  { id: 'mathura', name: 'मथुरा पुरी', state: 'उत्तर प्रदेश', lat: 27.5, lon: 77.67, cats: ['saptapuri'], articleId: '14-2', desc: 'यमुना तट पर श्रीकृष्ण की जन्मस्थली एवं ब्रज भक्ति परंपरा का केंद्र।' },
  { id: 'haridwar', name: 'हरिद्वार (मायापुरी)', state: 'उत्तराखंड', lat: 29.95, lon: 78.16, cats: ['saptapuri'], articleId: '14-2', desc: 'गंगा के मैदानी प्रवेश द्वार और कुंभ मेले की पावन सप्तपुरी नगरी।' },
  { id: 'kanchi', name: 'कांचीपुरम', state: 'तमिलनाडु', lat: 12.83, lon: 79.7, cats: ['saptapuri', 'shakti'], articleId: '14-2', desc: 'दक्षिण भारत की मोक्षदायिनी सप्तपुरी, कामाक्षी शक्तिपीठ एवं पल्लव स्थापत्य केंद्र।' },

  // Major Shakti Peethas
  { id: 'kamakhya', name: 'कामाख्या शक्तिपीठ', state: 'असम', lat: 26.17, lon: 91.7, cats: ['shakti'], articleId: '14-1', desc: 'नीलाचल पर्वत पर स्थित प्रमुख तंत्र एवं शाक्त उपासना का महापीठ।' },
  { id: 'kalighat', name: 'कालीघाट शक्तिपीठ', state: 'पश्चिम बंगाल', lat: 22.52, lon: 88.34, cats: ['shakti'], articleId: '14-1', desc: 'आदिगंगा के तट पर माँ काली की प्रसिद्ध शक्तिपीठ परंपरा।' },
  { id: 'jwala', name: 'ज्वालामुखी / वैष्णो देवी क्षेत्र', state: 'हिमाचल / जम्मू', lat: 31.88, lon: 76.32, cats: ['shakti'], articleId: '14-1', desc: 'उत्तर भारतीय पर्वतीय शक्तिपीठ एवं देवी उपासना परंपरा का प्रमुख केंद्र।' },
  { id: 'ambaji', name: 'अंबाजी शक्तिपीठ', state: 'गुजरात', lat: 24.33, lon: 72.85, cats: ['shakti'], articleId: '14-1', desc: 'अरावली की पहाड़ियों में श्री यंत्र की उपासना के लिए प्रसिद्ध आद्य शक्तिपीठ।' },
];

function getPinFill(cats, activeFilter) {
  if (activeFilter === 'chardham' || (activeFilter === 'all' && cats.includes('chardham'))) return '#D97706';
  if (activeFilter === 'saptapuri' || (activeFilter === 'all' && cats.includes('saptapuri'))) return '#059669';
  if (activeFilter === 'shakti' || (activeFilter === 'all' && cats.includes('shakti') && !cats.includes('jyotirlinga'))) return '#E11D48';
  return '#7F1D1D';
}

export function SacredTirthaMap({ onSelectArticle, compact = false }) {
  const [filter, setFilter] = useState('all');
  const [selectedId, setSelectedId] = useState('kashi');

  const visibleTirthas = useMemo(() => {
    if (filter === 'all') return TIRTHAS;
    return TIRTHAS.filter((t) => t.cats.includes(filter));
  }, [filter]);

  const activeTirtha =
    visibleTirthas.find((t) => t.id === selectedId) || visibleTirthas[0];

  return (
    <section className="rounded-2xl border border-stone-200 dark:border-slatebg-border bg-white dark:bg-slatebg-card p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-maroon dark:text-amber-400 flex items-center gap-1.5">
            <Compass className="w-3.5 h-3.5" />
            इंटरैक्टिव तीर्थ मानचित्र (भाग 14)
          </div>
          <h3 className="font-serif font-bold text-xl text-ink dark:text-stone-100 mt-0.5">
            भारत की पावन तीर्थ भूगोल — चार धाम, ज्योतिर्लिंग, सप्तपुरी एवं शक्तिपीठ
          </h3>
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap gap-1.5">
        {CATEGORIES.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => setFilter(c.id)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
              filter === c.id
                ? 'bg-maroon text-amber-50 dark:bg-amber-500 dark:text-slate-950'
                : 'bg-parchment/70 dark:bg-slate-800 text-stone-700 dark:text-stone-300 hover:bg-stone-200/70 dark:hover:bg-slate-700'
            }`}
          >
            <span className={`w-2 h-2 rounded-full ${c.dot}`} />
            {c.label}
          </button>
        ))}
      </div>

      <div className={`grid ${compact ? 'md:grid-cols-12' : 'lg:grid-cols-12'} gap-5 items-start`}>
        {/* Interactive SVG India Map */}
        <div className={`${compact ? 'md:col-span-6' : 'lg:col-span-6'} rounded-2xl bg-parchment/60 dark:bg-slate-900/70 border border-stone-200 dark:border-slate-800 p-3`}>
          <svg viewBox="0 0 420 450" className="w-full max-w-[380px] mx-auto select-none">
            <path
              d={INDIA_PATH}
              className="fill-ivory dark:fill-slate-800/90 stroke-maroon/50 dark:stroke-amber-500/45"
              strokeWidth="2"
              strokeLinejoin="round"
            />

            {visibleTirthas.map((t) => {
              const { x, y } = project(t.lat, t.lon);
              const isSelected = activeTirtha?.id === t.id;
              const fill = getPinFill(t.cats, filter);
              return (
                <g
                  key={t.id}
                  onClick={() => setSelectedId(t.id)}
                  className="cursor-pointer"
                >
                  {isSelected && (
                    <circle cx={x} cy={y} r="13" fill={fill} opacity="0.22" />
                  )}
                  <circle
                    cx={x}
                    cy={y}
                    r={isSelected ? 7.5 : 5.2}
                    fill={fill}
                    stroke="#FFFFFF"
                    strokeWidth="1.8"
                  />
                  {isSelected && (
                    <text
                      x={Math.min(Math.max(x, 65), 355)}
                      y={y > 65 ? y - 12 : y + 18}
                      textAnchor="middle"
                      className="fill-ink dark:fill-amber-200 text-[11px] font-bold"
                    >
                      {t.name}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
          <p className="text-[10px] text-center text-stone-500 dark:text-stone-400 mt-1">
            विस्तृत जानकारी के लिए मानचित्र पर किसी भी बिंदु पर क्लिक करें ({visibleTirthas.length} तीर्थ)
          </p>
        </div>

        {/* Selected Detail + Quick Selector List */}
        <div className={`${compact ? 'md:col-span-6' : 'lg:col-span-6'} space-y-4`}>
          {activeTirtha && (
            <div className="rounded-2xl bg-parchment/75 dark:bg-amber-950/20 border-l-4 border-maroon dark:border-amber-500 p-4 sm:p-5 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="font-serif font-bold text-lg text-maroon dark:text-amber-300 flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 shrink-0" />
                  {activeTirtha.name}
                </h4>
                <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-white dark:bg-slate-800 text-stone-600 dark:text-stone-300">
                  {activeTirtha.state}
                </span>
              </div>
              <p className="text-sm text-stone-800 dark:text-stone-200 leading-relaxed">
                {activeTirtha.desc}
              </p>
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <span className="text-[11px] font-mono text-stone-500">
                  {activeTirtha.lat.toFixed(2)}°N, {activeTirtha.lon.toFixed(2)}°E
                </span>
                {onSelectArticle && (
                  <button
                    type="button"
                    onClick={() => onSelectArticle(activeTirtha.articleId)}
                    className="inline-flex items-center gap-1 text-xs font-bold text-maroon dark:text-amber-300 hover:underline"
                  >
                    संबंधित अध्याय पढ़ें <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Scrollable Pill Grid */}
          <div className="grid grid-cols-2 gap-1.5 max-h-60 overflow-y-auto pr-1">
            {visibleTirthas.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setSelectedId(t.id)}
                className={`px-3 py-2 rounded-xl text-left text-xs transition border ${
                  activeTirtha?.id === t.id
                    ? 'bg-maroon/10 border-maroon text-maroon dark:bg-amber-500/15 dark:border-amber-400 dark:text-amber-300 font-bold'
                    : 'bg-stone-50 dark:bg-slate-900/50 border-stone-200/70 dark:border-slate-800 text-stone-700 dark:text-stone-300 hover:border-maroon/40'
                }`}
              >
                <div className="truncate">{t.name}</div>
                <div className="text-[10px] opacity-70 truncate">{t.state}</div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}