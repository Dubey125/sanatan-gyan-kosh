// src/components/TrustBadge.jsx
import React from 'react';

const BADGE_STYLES = {
  scripture: {
    label: 'ग्रंथ प्रमाण',
    cls: 'bg-red-900/10 text-maroon border-maroon/30 dark:bg-red-950/60 dark:text-red-200 dark:border-red-800/60',
  },
  tradition: {
    label: 'धार्मिक परंपरा',
    cls: 'bg-amber-500/10 text-amber-800 border-amber-500/30 dark:bg-amber-950/50 dark:text-amber-200 dark:border-amber-700/60',
  },
  historical: {
    label: 'ऐतिहासिक शोध',
    cls: 'bg-emerald-600/10 text-emerald-800 border-emerald-600/30 dark:bg-emerald-950/50 dark:text-emerald-200 dark:border-emerald-700/60',
  },
  philosophy: {
    label: 'दर्शन',
    cls: 'bg-indigo-600/10 text-indigo-800 border-indigo-500/30 dark:bg-indigo-950/50 dark:text-indigo-200 dark:border-indigo-700/60',
  },
  reference: {
    label: 'संदर्भ स्रोत',
    cls: 'bg-sky-600/10 text-sky-800 border-sky-500/30 dark:bg-sky-950/50 dark:text-sky-200 dark:border-sky-700/60',
  },
  primary: {
    label: 'प्राथमिक ग्रंथ',
    cls: 'bg-red-900/10 text-maroon border-maroon/30 dark:bg-red-950/60 dark:text-red-200 dark:border-red-800/60',
  },
  research: {
    label: 'शोध अध्ययन',
    cls: 'bg-emerald-600/10 text-emerald-800 border-emerald-600/30 dark:bg-emerald-950/50 dark:text-emerald-200 dark:border-emerald-700/60',
  },
  academic: {
    label: 'अकादमिक स्रोत',
    cls: 'bg-emerald-600/10 text-emerald-800 border-emerald-600/30 dark:bg-emerald-950/50 dark:text-emerald-200 dark:border-emerald-700/60',
  },
  cosmology: {
    label: 'ब्रह्मांड विज्ञान',
    cls: 'bg-purple-600/10 text-purple-800 border-purple-500/30 dark:bg-purple-950/50 dark:text-purple-200 dark:border-purple-700/60',
  },
  pilgrimage: {
    label: 'तीर्थ परंपरा',
    cls: 'bg-orange-600/10 text-orange-800 border-orange-500/30 dark:bg-orange-950/50 dark:text-orange-200 dark:border-orange-700/60',
  },
  culture: {
    label: 'संस्कृति',
    cls: 'bg-amber-600/10 text-amber-800 border-amber-500/30 dark:bg-amber-950/50 dark:text-amber-200 dark:border-amber-700/60',
  },
  history: {
    label: 'इतिहास',
    cls: 'bg-emerald-600/10 text-emerald-800 border-emerald-600/30 dark:bg-emerald-950/50 dark:text-emerald-200 dark:border-emerald-700/60',
  },
};

const FALLBACK_CLS =
  'bg-parchment/80 text-stone-700 border-stone-300/80 dark:bg-slate-800/80 dark:text-amber-200/90 dark:border-slate-700';

export function TrustBadge({ type }) {
  if (!type) return null;
  const raw = String(type).trim();
  if (!raw) return null;

  const key = raw.toLowerCase();
  const mapped = BADGE_STYLES[key];

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${
        mapped ? mapped.cls : FALLBACK_CLS
      }`}
    >
      {mapped ? mapped.label : raw}
    </span>
  );
}