// src/components/SearchModal.jsx
import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Search,
  X,
  BookOpen,
  Hash,
  BookMarked,
  Sparkles,
  CornerDownLeft,
  Loader2,
} from 'lucide-react';
import { CURRICULUM } from '../data/curriculum';
import { ensureSearchIndex, searchEntries } from '../utils/searchEngine';

const TYPE_TABS = [
  { id: 'all', label: 'सभी' },
  { id: 'article', label: 'अध्याय' },
  { id: 'section', label: 'अनुभाग' },
  { id: 'glossary', label: 'शब्दावली' },
  { id: 'shloka', label: 'श्लोक' },
];

const QUICK_SUGGESTIONS = [
  'गीता',
  'panchang',
  'ekadashi',
  'advaita',
  'jyotirling',
  'manvantar',
  'navagraha',
  'sanskar',
];

const TYPE_BADGE = {
  article: {
    label: 'अध्याय',
    Icon: BookOpen,
    cls: 'bg-maroon/10 text-maroon dark:bg-amber-500/15 dark:text-amber-300',
  },
  section: {
    label: 'अनुभाग',
    Icon: Hash,
    cls: 'bg-sky-500/10 text-sky-800 dark:bg-sky-500/15 dark:text-sky-300',
  },
  glossary: {
    label: 'शब्दावली',
    Icon: BookMarked,
    cls: 'bg-emerald-500/10 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300',
  },
  shloka: {
    label: 'श्लोक',
    Icon: Sparkles,
    cls: 'bg-amber-500/15 text-amber-800 dark:bg-amber-500/20 dark:text-amber-200',
  },
};

function HighlightText({ text, query }) {
  const str = String(text || '');
  const q = String(query || '').trim();
  if (!q || !str) return str;

  const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const parts = str.split(new RegExp(`(${escaped})`, 'gi'));
  if (parts.length === 1) return str;

  return parts.map((part, idx) =>
    part.toLowerCase() === q.toLowerCase() ? (
      <mark
        key={idx}
        className="bg-amber-200/90 dark:bg-amber-500/35 text-ink dark:text-amber-100 rounded px-0.5"
      >
        {part}
      </mark>
    ) : (
      <React.Fragment key={idx}>{part}</React.Fragment>
    )
  );
}

export function SearchModal({ isOpen, onClose, onSelect }) {
  const [query, setQuery] = useState('');
  const [partFilter, setPartFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [entries, setEntries] = useState(null);
  const [loadingIndex, setLoadingIndex] = useState(false);
  const [selectedIdx, setSelectedIdx] = useState(0);

  const inputRef = useRef(null);

  // Lazily fetch & prepare full-text index when modal first opens
  useEffect(() => {
    if (!isOpen) return;
    setTimeout(() => inputRef.current?.focus(), 30);

    if (!entries) {
      setLoadingIndex(true);
      ensureSearchIndex()
        .then((data) => {
          setEntries(data);
        })
        .finally(() => setLoadingIndex(false));
    }
  }, [isOpen, entries]);

  const results = useMemo(() => {
    if (!entries || !query.trim()) return [];
    return searchEntries(entries, query, {
      partFilter,
      typeFilter,
      limit: 24,
    });
  }, [entries, query, partFilter, typeFilter]);

  useEffect(() => {
    setSelectedIdx(0);
  }, [query, partFilter, typeFilter]);

  // Keyboard navigation inside modal
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIdx((prev) =>
          results.length ? (prev + 1) % results.length : 0
        );
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIdx((prev) =>
          results.length ? (prev - 1 + results.length) % results.length : 0
        );
      } else if (e.key === 'Enter' && results[selectedIdx]) {
        e.preventDefault();
        const item = results[selectedIdx];
        onSelect(item.id, item.hash);
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, results, selectedIdx, onSelect, onClose]);

  if (!isOpen) return null;

  const chooseResult = (item) => {
    onSelect(item.id, item.hash);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-start justify-center p-3 sm:p-6 pt-12 sm:pt-20"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-2xl rounded-2xl bg-white dark:bg-slatebg-card border border-stone-200 dark:border-slate-700 shadow-2xl overflow-hidden flex flex-col max-h-[82vh]">
        {/* Search Input Row */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-stone-200 dark:border-slate-800">
          {loadingIndex ? (
            <Loader2 className="w-5 h-5 text-maroon dark:text-amber-400 animate-spin shrink-0" />
          ) : (
            <Search className="w-5 h-5 text-maroon dark:text-amber-400 shrink-0" />
          )}

          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="हिन्दी या Hinglish में खोजें: गीता, ekadashi, jyotirling, श्लोक, 12.1..."
            className="flex-1 bg-transparent text-sm sm:text-base text-ink dark:text-stone-100 placeholder:text-stone-400 focus:outline-none"
          />

          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                inputRef.current?.focus();
              }}
              className="p-1 rounded-lg text-stone-400 hover:text-stone-700 dark:hover:text-stone-200"
              aria-label="खोज साफ़ करें"
            >
              <X className="w-4 h-4" />
            </button>
          )}

          <button
            type="button"
            onClick={onClose}
            className="px-2 py-1 text-[11px] font-mono rounded-md bg-stone-100 dark:bg-slate-800 text-stone-500 dark:text-stone-400 border border-stone-200 dark:border-slate-700"
          >
            Esc
          </button>
        </div>

        {/* Filter Bar: Type Tabs + Part Selector */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 bg-parchment/50 dark:bg-slate-900/60 border-b border-stone-200 dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-1">
            {TYPE_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setTypeFilter(tab.id)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition ${
                  typeFilter === tab.id
                    ? 'bg-maroon text-amber-50 dark:bg-amber-500 dark:text-slate-950'
                    : 'text-stone-600 dark:text-stone-300 hover:bg-stone-200/70 dark:hover:bg-slate-800'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <select
            value={partFilter}
            onChange={(e) => setPartFilter(e.target.value)}
            aria-label="भाग के अनुसार फ़िल्टर करें"
            className="text-xs rounded-lg px-2.5 py-1 bg-white dark:bg-slatebg-card border border-stone-300 dark:border-slate-700 text-stone-700 dark:text-stone-200 focus:outline-none focus:border-maroon dark:focus:border-amber-500"
          >
            <option value="all">सभी 15 भाग</option>
            {CURRICULUM.map((part) => (
              <option key={part.id} value={part.number}>
                भाग {part.number}: {part.titleHi}
              </option>
            ))}
          </select>
        </div>

        {/* Results / Empty / Suggestions Area */}
        <div className="flex-1 overflow-y-auto divide-y divide-stone-100 dark:divide-slate-800">
          {!query.trim() ? (
            <div className="p-5 space-y-4">
              <div className="text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                लोकप्रिय खोजें (हिन्दी एवं Hinglish समर्थित)
              </div>
              <div className="flex flex-wrap gap-2">
                {QUICK_SUGGESTIONS.map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => {
                      setQuery(term);
                      inputRef.current?.focus();
                    }}
                    className="px-3 py-1.5 rounded-full text-xs font-medium bg-parchment/80 dark:bg-slate-800 text-maroon dark:text-amber-300 border border-stone-200 dark:border-slate-700 hover:border-maroon dark:hover:border-amber-500 transition"
                  >
                    {term}
                  </button>
                ))}
              </div>
              <p className="text-xs text-stone-500 dark:text-stone-400">
                {entries
                  ? `संपूर्ण विश्वकोश इंडेक्स तैयार है (${entries.length.toLocaleString('en-IN')} खोज योग्य प्रविष्टियाँ: अध्याय, अनुभाग, शब्दावली एवं श्लोक)।`
                  : 'खोज इंडेक्स लोड हो रहा है...'}
              </p>
            </div>
          ) : results.length > 0 ? (
            results.map((item, idx) => {
              const badge = TYPE_BADGE[item.matchType] || TYPE_BADGE.article;
              const Icon = badge.Icon;
              const isSelected = idx === selectedIdx;

              return (
                <button
                  key={item.key}
                  type="button"
                  onMouseEnter={() => setSelectedIdx(idx)}
                  onClick={() => chooseResult(item)}
                  className={`w-full px-4 py-3 text-left transition flex items-start justify-between gap-3 ${
                    isSelected
                      ? 'bg-parchment/90 dark:bg-slate-800/90'
                      : 'hover:bg-parchment/50 dark:hover:bg-slate-800/50'
                  }`}
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full ${badge.cls}`}
                      >
                        <Icon className="w-3 h-3" />
                        {badge.label}
                      </span>
                      <span className="text-[11px] text-stone-500 dark:text-stone-400 truncate">
                        भाग {item.partNumber} • {item.subtitle}
                      </span>
                    </div>

                    <div className="text-sm font-bold text-ink dark:text-stone-100 leading-snug">
                      <HighlightText text={item.title} query={query} />
                    </div>

                    {item.excerpt && (
                      <p className="text-xs text-stone-600 dark:text-stone-400 line-clamp-2 leading-relaxed">
                        <HighlightText text={item.excerpt} query={query} />
                      </p>
                    )}
                  </div>

                  <div className="shrink-0 flex flex-col items-end gap-1.5">
                    <span className="text-[11px] font-mono font-semibold px-2 py-0.5 rounded-md bg-maroon/10 text-maroon dark:bg-amber-500/15 dark:text-amber-300">
                      {item.code}
                    </span>
                    {isSelected && (
                      <CornerDownLeft className="w-3.5 h-3.5 text-maroon dark:text-amber-400" />
                    )}
                  </div>
                </button>
              );
            })
          ) : (
            <div className="px-6 py-10 text-center space-y-2">
              <p className="text-sm font-semibold text-stone-700 dark:text-stone-300">
                “{query}” के लिए कोई परिणाम नहीं मिला।
              </p>
              <p className="text-xs text-stone-500 dark:text-stone-400">
                कृपया सरल शब्द आज़माएँ या ऊपर “सभी” / “सभी 15 भाग” फ़िल्टर चुनें।
              </p>
            </div>
          )}
        </div>

        {/* Footer Hints */}
        <div className="hidden sm:flex items-center justify-between px-4 py-2 text-[11px] text-stone-500 dark:text-stone-400 bg-stone-50 dark:bg-slate-900/70 border-t border-stone-200 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <span>↑↓ नेविगेट</span>
            <span>↵ खोलें</span>
            <span>Esc बंद करें</span>
          </div>
          {query.trim() && <span>{results.length} परिणाम</span>}
        </div>
      </div>
    </div>
  );
}