// src/components/Header.jsx
import React, { useState, useEffect } from 'react';
import {
  Menu,
  Search,
  Sun,
  Moon,
  Calendar,
  Sparkles,
  Home,
  Compass,
} from 'lucide-react';

export function Header({
  activeId,
  isPanchangPage,
  isKundaliPage,
  isExplorePage,
  onGoHome,
  onOpenPanchang,
  onOpenKundali,
  onOpenExplore,
  onOpenSidebar,
  onOpenSearch,
  onSelect,
  fontSize,
  onCycleFont,
  lang,
  onToggleLanguage,
  darkMode,
  onToggleDarkMode,
}) {
  const [readProgress, setReadProgress] = useState(0);

  useEffect(() => {
    const updateProgress = () => {
      const scrollTop = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight -
        document.documentElement.clientHeight;
      if (docHeight <= 0) {
        setReadProgress(0);
        return;
      }
      setReadProgress(Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)));
    };
    updateProgress();
    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress);
    return () => {
      window.removeEventListener('scroll', updateProgress);
      window.removeEventListener('resize', updateProgress);
    };
  }, [activeId, isPanchangPage, isKundaliPage, isExplorePage]);

  const fontLabel = fontSize === 'sm' ? 'अ-' : fontSize === 'lg' ? 'अ+' : 'अ';
  const handleBrandClick = onGoHome || (() => onSelect('1-1'));

  return (
    <header className="sticky top-0 z-30 border-t-2 border-maroon dark:border-amber-500 bg-ivory/90 dark:bg-slatebg-deep/90 backdrop-blur-md border-b border-stone-200/80 dark:border-slatebg-border transition-colors print:hidden">
      <div className="h-16 px-3 sm:px-5 flex items-center justify-between gap-3">
        {/* Left: Menu + Brand + 4 Clean Hub Buttons */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenSidebar}
            className="lg:hidden h-9 w-9 flex items-center justify-center rounded-xl hover:bg-stone-200/80 dark:hover:bg-slate-800 transition"
            aria-label="मेनू खोलें"
          >
            <Menu className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={handleBrandClick}
            className="flex items-center gap-2.5 text-left group"
          >
            <img
              src="/logo.webp"
              alt="सनातन ज्ञान कोष लोगो"
              width={44}
              height={44}
              className="w-11 h-11 object-contain drop-shadow-xs group-hover:scale-105 transition-transform"
            />
            <div className="hidden sm:block">
              <div className="font-serif font-bold text-[15px] leading-tight text-maroon dark:text-amber-300 tracking-tight">
                सनातन ज्ञान कोष
              </div>
              <div className="text-[11px] text-stone-500 dark:text-stone-400 leading-tight">
                संरचित डिजिटल विश्वकोश
              </div>
            </div>
          </button>

          <div className="hidden lg:flex items-center gap-1 pl-3 ml-1 border-l border-stone-200 dark:border-slate-800">
            <button
              type="button"
              onClick={handleBrandClick}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition ${
                !activeId && !isPanchangPage && !isKundaliPage && !isExplorePage
                  ? 'bg-parchment text-maroon dark:bg-slate-800 dark:text-amber-300 font-semibold'
                  : 'text-stone-700 dark:text-stone-300 hover:bg-parchment hover:text-maroon dark:hover:bg-slate-800 dark:hover:text-amber-300'
              }`}
            >
              <Home className="w-3.5 h-3.5 text-maroon/80 dark:text-amber-400" />
              मुख्य पृष्ठ
            </button>

            <button
              type="button"
              onClick={onOpenPanchang}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition ${
                isPanchangPage
                  ? 'bg-parchment text-maroon dark:bg-slate-800 dark:text-amber-300 font-semibold'
                  : 'text-stone-700 dark:text-stone-300 hover:bg-parchment hover:text-maroon dark:hover:bg-slate-800 dark:hover:text-amber-300'
              }`}
            >
              <Calendar className="w-3.5 h-3.5 text-maroon/80 dark:text-amber-400" />
              पंचांग
            </button>

            <button
              type="button"
              onClick={onOpenKundali}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition ${
                isKundaliPage
                  ? 'bg-parchment text-maroon dark:bg-slate-800 dark:text-amber-300 font-semibold'
                  : 'text-stone-700 dark:text-stone-300 hover:bg-parchment hover:text-maroon dark:hover:bg-slate-800 dark:hover:text-amber-300'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-maroon/80 dark:text-amber-400" />
              जन्म कुंडली
            </button>

            <button
              type="button"
              onClick={onOpenExplore}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition ${
                isExplorePage
                  ? 'bg-parchment text-maroon dark:bg-slate-800 dark:text-amber-300 font-semibold'
                  : 'text-stone-700 dark:text-stone-300 hover:bg-parchment hover:text-maroon dark:hover:bg-slate-800 dark:hover:text-amber-300'
              }`}
            >
              <Compass className="w-3.5 h-3.5 text-maroon/80 dark:text-amber-400" />
              मानचित्र
            </button>
          </div>
        </div>

        {/* Center: Command-Palette Full-Text Search Trigger */}
        <button
          type="button"
          onClick={onOpenSearch}
          className="relative flex-1 max-w-lg h-10 pl-10 pr-14 rounded-xl text-left text-sm bg-white/90 dark:bg-slatebg-card border border-stone-200/90 dark:border-slate-700 shadow-xs text-stone-400 hover:border-maroon/60 dark:hover:border-amber-500/70 transition flex items-center"
        >
          <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <span className="truncate">
            खोजें: धर्म, पंचांग, गीता, ekadashi, jyotirling...
          </span>
          <kbd className="hidden sm:inline-flex items-center gap-0.5 absolute right-2.5 top-1/2 -translate-y-1/2 px-1.5 py-0.5 text-[10px] font-mono font-medium text-stone-400 bg-stone-100 dark:bg-slate-800 border border-stone-200 dark:border-slate-700 rounded-md">
            Ctrl K
          </kbd>
        </button>

        {/* Right: Clean Font / Language / Theme Controls */}
        <div className="flex items-center p-1 rounded-xl bg-parchment/70 dark:bg-slatebg-card border border-stone-200/80 dark:border-slate-700/80 gap-0.5 shrink-0">
          <button
            type="button"
            onClick={onCycleFont}
            title={`फ़ॉन्ट आकार बदलें (वर्तमान: ${fontSize.toUpperCase()})`}
            className="h-7 px-2 rounded-lg text-xs font-serif font-bold text-stone-700 dark:text-stone-200 hover:bg-white dark:hover:bg-slate-800 transition"
          >
            {fontLabel}
          </button>

          <span className="w-px h-4 bg-stone-300/80 dark:bg-slate-700" />

          <button
            type="button"
            onClick={onToggleLanguage}
            title="भाषा बदलें (हिन्दी / English)"
            className="h-7 px-2 rounded-lg text-xs font-bold text-stone-700 dark:text-stone-200 hover:bg-white dark:hover:bg-slate-800 transition"
          >
            {lang === 'hi' ? 'EN' : 'हिन्दी'}
          </button>

          <span className="w-px h-4 bg-stone-300/80 dark:bg-slate-700" />

          <button
            type="button"
            onClick={onToggleDarkMode}
            title={darkMode ? 'लाइट मोड' : 'डार्क मोड'}
            className="h-7 w-7 flex items-center justify-center rounded-lg text-stone-700 dark:text-amber-300 hover:bg-white dark:hover:bg-slate-800 transition"
          >
            {darkMode ? (
              <Sun className="w-3.5 h-3.5" />
            ) : (
              <Moon className="w-3.5 h-3.5" />
            )}
          </button>
        </div>
      </div>

      {/* Live 2px Reading Progress Bar */}
      <div className="h-[2px] w-full bg-transparent overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-maroon via-amber-600 to-amber-400 transition-[width] duration-150 ease-out"
          style={{ width: `${readProgress}%` }}
        />
      </div>
    </header>
  );
}