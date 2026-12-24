// src/components/SampradayaPanel.jsx
import React, { useState, useEffect } from 'react';
import { Scale } from 'lucide-react';
import { getSampradayaPerspectives } from '../data/sampradayaPerspectives';

export function SampradayaPanel({ articleId }) {
  const data = getSampradayaPerspectives(articleId);
  const [activeTab, setActiveTab] = useState(0);

  useEffect(() => {
    setActiveTab(0);
  }, [articleId]);

  if (!data) return null;
  const activeView = data.views[activeTab] || data.views[0];

  return (
    <section className="rounded-2xl border border-stone-200 dark:border-slatebg-border bg-white dark:bg-slatebg-card p-5 sm:p-6 space-y-4">
      <div className="space-y-1">
        <h3 className="font-serif font-bold text-lg text-maroon dark:text-amber-300 flex items-center gap-2">
          <Scale className="w-4 h-4" />
          {data.title}
        </h3>
        <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-400">
          {data.intro}
        </p>
      </div>

      {/* Perspective Tabs */}
      <div className="flex flex-wrap gap-1.5 border-b border-stone-200 dark:border-slate-800 pb-3">
        {data.views.map((v, idx) => (
          <button
            key={v.name}
            type="button"
            onClick={() => setActiveTab(idx)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              activeTab === idx
                ? 'bg-maroon text-amber-50 dark:bg-amber-500 dark:text-slate-950'
                : 'bg-parchment/70 dark:bg-slate-800 text-stone-700 dark:text-stone-300 hover:bg-stone-200/80 dark:hover:bg-slate-700'
            }`}
          >
            {v.name}
          </button>
        ))}
      </div>

      {/* Active View Body */}
      <div className="rounded-xl bg-parchment/55 dark:bg-slate-900/60 border border-stone-200/80 dark:border-slate-800 p-4 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="font-serif font-bold text-base text-ink dark:text-amber-100">
            {activeView.name}
          </div>
          <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-white dark:bg-slate-800 text-maroon dark:text-amber-300 border border-stone-200 dark:border-slate-700">
            {activeView.acharya}
          </span>
        </div>
        <p className="text-sm text-stone-800 dark:text-stone-200 leading-relaxed">
          {activeView.summary}
        </p>
        <div className="text-xs font-semibold text-amber-900 dark:text-amber-300 pt-1">
          मुख्य सूत्र: {activeView.keyFocus}
        </div>
      </div>
    </section>
  );
}