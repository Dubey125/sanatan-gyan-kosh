// src/components/Sidebar.jsx
import React, { useState, useEffect, useRef } from 'react';
import { ChevronDown, ChevronRight, Lock, X } from 'lucide-react';
import { CURRICULUM } from '../data/curriculum';

function getPartIdFromSubId(subId) {
  if (!subId) return 'part-1';
  const partNum = String(subId).split('-')[0];
  return `part-${partNum}`;
}

export function Sidebar({ activeId, onSelect, isOpen, onClose }) {
  const [openParts, setOpenParts] = useState(() => ({
    [getPartIdFromSubId(activeId)]: true,
  }));
  const activeBtnRef = useRef(null);

  useEffect(() => {
    const targetPartId = getPartIdFromSubId(activeId);
    setOpenParts((prev) =>
      prev[targetPartId] ? prev : { ...prev, [targetPartId]: true }
    );
  }, [activeId]);

  useEffect(() => {
    const timer = setTimeout(() => {
      activeBtnRef.current?.scrollIntoView({
        block: 'nearest',
        behavior: 'smooth',
      });
    }, 60);
    return () => clearTimeout(timer);
  }, [activeId]);

  const togglePart = (partId) => {
    setOpenParts((prev) => ({ ...prev, [partId]: !prev[partId] }));
  };

  return (
    <>
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-xs lg:hidden"
        />
      )}

      <aside
        className={`fixed lg:sticky top-0 lg:top-16 left-0 z-50 lg:z-20 h-screen lg:h-[calc(100vh-4rem)] w-80 shrink-0 bg-parchment/95 dark:bg-slatebg-card border-r border-stone-200 dark:border-slatebg-border overflow-y-auto transition-transform duration-200 ${
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="p-4 border-b border-stone-200 dark:border-slatebg-border flex items-center justify-between lg:hidden">
          <span className="font-serif font-bold text-maroon dark:text-amber-300">
            15 मुख्य विषय सूची
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="मेनू बंद करें"
            className="p-1 rounded-lg hover:bg-stone-200 dark:hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-3 space-y-1.5">
          <div className="px-2 py-1 text-[11px] font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">
            संपूर्ण पाठ्यक्रम (15 भाग)
          </div>

          {CURRICULUM.map((part) => {
            const isExpanded = !!openParts[part.id];
            const isReady = part.status === 'ready';
            const hasActiveChild = activeId?.startsWith(`${part.number}-`);

            return (
              <div key={part.id} className="rounded-xl overflow-hidden">
                <button
                  type="button"
                  onClick={() => togglePart(part.id)}
                  className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 text-left rounded-xl transition ${
                    hasActiveChild
                      ? 'bg-maroon/5 dark:bg-amber-500/10'
                      : 'hover:bg-stone-200/70 dark:hover:bg-slate-800/80'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className={`w-6 h-6 rounded-md text-xs font-bold flex items-center justify-center shrink-0 ${
                        isReady
                          ? 'bg-maroon text-amber-50 dark:bg-amber-500/20 dark:text-amber-300'
                          : 'bg-stone-200 text-stone-600 dark:bg-slate-800 dark:text-stone-400'
                      }`}
                    >
                      {part.number}
                    </span>
                    <span className="text-sm font-semibold truncate">{part.titleHi}</span>
                  </div>

                  {isExpanded ? (
                    <ChevronDown className="w-4 h-4 shrink-0 text-stone-500" />
                  ) : (
                    <ChevronRight className="w-4 h-4 shrink-0 text-stone-500" />
                  )}
                </button>

                {isExpanded && (
                  <div className="ml-4 pl-3 border-l border-stone-300 dark:border-slate-700 my-1 space-y-0.5">
                    {part.subparts.map((sub) => {
                      const isActive = activeId === sub.id;

                      return (
                        <button
                          key={sub.id}
                          ref={isActive ? activeBtnRef : null}
                          type="button"
                          onClick={() => {
                            onSelect(sub.id);
                            onClose();
                          }}
                          className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-left text-xs sm:text-[13px] transition ${
                            isActive
                              ? 'bg-maroon/10 text-maroon dark:bg-amber-500/15 dark:text-amber-300 font-semibold'
                              : 'text-stone-700 dark:text-stone-300 hover:bg-stone-200/60 dark:hover:bg-slate-800/60'
                          }`}
                        >
                          <span className="truncate">
                            <span className="opacity-60 mr-1.5">{sub.code}</span>
                            {sub.titleHi}
                          </span>
                          {!isReady && (
                            <Lock className="w-3.5 h-3.5 shrink-0 text-stone-400" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </aside>
    </>
  );
}