// src/components/GlossaryText.jsx
import React, { useState, useMemo, useRef, useEffect } from 'react';
import { BookMarked, X } from 'lucide-react';
import { GLOBAL_GLOSSARY } from '../data/glossaryTerms';

const DEV_CHAR_RE = /[\u0900-\u097F]/;

function cleanTermKey(rawTerm) {
  return String(rawTerm || '')
    .replace(/\([^)]*\)/g, '')
    .split(/[/—–-]/)[0]
    .trim();
}

export function buildArticleTermMap(article) {
  const map = new Map();

  for (const g of article?.glossary || []) {
    const key = cleanTermKey(g?.term);
    if (key.length >= 2 && g?.meaning) {
      map.set(key, { term: g.term, meaning: g.meaning });
    }
  }
  for (const sec of article?.sections || []) {
    for (const kt of sec?.keyTerms || []) {
      const key = cleanTermKey(kt?.term);
      if (key.length >= 2 && kt?.meaning && !map.has(key)) {
        map.set(key, { term: kt.term, meaning: kt.meaning });
      }
    }
  }

  for (const item of GLOBAL_GLOSSARY) {
    if (!map.has(item.term)) {
      map.set(item.term, item);
    }
  }

  const sortedKeys = Array.from(map.keys()).sort((a, b) => b.length - a.length);
  return { map, sortedKeys };
}

function GlossaryPopoverTerm({ matchedText, entry, onOpenFullGlossary }) {
  const [open, setOpen] = useState(false);
  const [placeBelow, setPlaceBelow] = useState(true);
  const wrapRef = useRef(null);

  const togglePopover = () => {
    if (!open && wrapRef.current) {
      const rect = wrapRef.current.getBoundingClientRect();
      // Open below if too close to sticky header (< 260px from top), else open above
      setPlaceBelow(rect.top < 260);
    }
    setOpen((prev) => !prev);
  };

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const handleEsc = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [open]);

  return (
    <span ref={wrapRef} className="relative inline">
      <button
        type="button"
        onClick={togglePopover}
        className="inline underline decoration-dotted decoration-maroon/70 dark:decoration-amber-400/80 underline-offset-4 hover:text-maroon dark:hover:text-amber-300 cursor-help transition"
      >
        {matchedText}
      </button>

      {open && (
        <span
          role="tooltip"
          className={`absolute left-0 sm:left-1/2 sm:-translate-x-1/2 z-40 w-72 max-w-[82vw] rounded-xl bg-white dark:bg-slatebg-card border border-stone-200 dark:border-amber-500/40 shadow-xl p-3.5 text-left block ${
            placeBelow ? 'top-full mt-2' : 'bottom-full mb-2'
          }`}
        >
          <span className="flex items-start justify-between gap-2 pb-1.5 border-b border-stone-100 dark:border-slate-800">
            <span className="inline-flex items-center gap-1.5 font-serif font-bold text-sm text-maroon dark:text-amber-300">
              <BookMarked className="w-3.5 h-3.5 shrink-0" />
              {entry.term}
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="p-0.5 rounded text-stone-400 hover:text-stone-700 dark:hover:text-stone-200"
              aria-label="बंद करें"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </span>
          <span className="block text-xs leading-relaxed text-stone-700 dark:text-stone-300 mt-1.5">
            {entry.meaning}
          </span>
          {onOpenFullGlossary && (
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onOpenFullGlossary();
              }}
              className="mt-2 text-[11px] font-semibold text-maroon dark:text-amber-400 hover:underline block"
            >
              संपूर्ण शब्दावली देखें (भाग 1.6) →
            </button>
          )}
        </span>
      )}
    </span>
  );
}

export function GlossaryText({ text, termData, enabled = true, onOpenFullGlossary }) {
  const segments = useMemo(() => {
    const str = String(text || '');
    if (!enabled || !str || !termData?.sortedKeys?.length) return [str];

    const usedTerms = new Set();
    const out = [];
    let cursor = 0;

    while (cursor < str.length && usedTerms.size < 4) {
      let bestPos = -1;
      let bestKey = null;

      for (const key of termData.sortedKeys) {
        if (usedTerms.has(key)) continue;
        const idx = str.indexOf(key, cursor);
        if (idx === -1) continue;

        const prevCh = idx > 0 ? str[idx - 1] : ' ';
        const nextCh = idx + key.length < str.length ? str[idx + key.length] : ' ';
        if (DEV_CHAR_RE.test(prevCh) || DEV_CHAR_RE.test(nextCh)) continue;

        if (bestPos === -1 || idx < bestPos) {
          bestPos = idx;
          bestKey = key;
        }
      }

      if (bestPos === -1 || !bestKey) break;

      if (bestPos > cursor) {
        out.push(str.slice(cursor, bestPos));
      }
      out.push({ key: bestKey, entry: termData.map.get(bestKey) });
      usedTerms.add(bestKey);
      cursor = bestPos + bestKey.length;
    }

    if (cursor < str.length) {
      out.push(str.slice(cursor));
    }
    return out;
  }, [text, termData, enabled]);

  return (
    <>
      {segments.map((seg, idx) =>
        typeof seg === 'string' ? (
          <React.Fragment key={idx}>{seg}</React.Fragment>
        ) : (
          <GlossaryPopoverTerm
            key={`${seg.key}-${idx}`}
            matchedText={seg.key}
            entry={seg.entry}
            onOpenFullGlossary={onOpenFullGlossary}
          />
        )
      )}
    </>
  );
}