// src/components/Header.jsx
import React from 'react';
import {
  Menu,
  Search,
  Sun,
  Moon,
  Calendar,
  Sparkles,
  Compass,
  Type,
} from 'lucide-react';

export function Header({
  activeId,
  isPanchangPage = false,
  isKundaliPage = false,
  isExplorePage = false,
  onGoHome,
  onOpenPanchang,
  onOpenKundali,
  onOpenExplore,
  onOpenSidebar,
  onOpenSearch,
  fontSize = 'md',
  onCycleFont,
  lang = 'hi',
  onToggleLanguage,
  darkMode = false,
  onToggleDarkMode,
}) {
  const isHi = lang === 'hi';
  const searchPlaceholder = isHi
    ? 'खोजें: धर्म, पंचांग, गीता, ekadashi, jyotirling...'
    : 'Search: Dharma, Panchang, Gita, Ekadashi, Jyotirlinga...';

  const fontLabel = fontSize === 'sm' ? 'अ-' : fontSize === 'lg' ? 'अ+' : 'अ';

  const navItems = [
    {
      id: 'panchang',
      label: isHi ? 'पंचांग' : 'Panchang',
      icon: Calendar,
      active: isPanchangPage,
      onClick: onOpenPanchang,
    },
    {
      id: 'kundali',
      label: isHi ? 'कुंडली' : 'Kundali',
      icon: Sparkles,
      active: isKundaliPage,
      onClick: onOpenKundali,
    },
    {
      id: 'explore',
      label: isHi ? 'ज्ञान मानचित्र' : 'Explore',
      icon: Compass,
      active: isExplorePage,
      onClick: onOpenExplore,
    },
  ];

  return (
    <header className="sticky top-0 z-40 w-full max-w-full overflow-x-clip border-b border-stone-200 bg-white/95 text-stone-900 backdrop-blur-md transition-colors dark:border-slate-800 dark:bg-slate-950/95 dark:text-slate-100">
      <div className="mx-auto w-full max-w-7xl px-3 py-2 sm:px-4 lg:px-6">
        {/* Top Row: Menu + Brand + (Desktop Search & Nav) + Right Controls */}
        <div className="flex w-full min-w-0 flex-wrap items-center justify-between gap-2 lg:flex-nowrap lg:gap-4">
          {/* Left: Sidebar Button + Brand */}
          <div className="flex min-w-0 flex-1 items-center gap-2 lg:flex-initial">
            <button
              type="button"
              onClick={onOpenSidebar}
              aria-label={isHi ? 'मेनू खोलें' : 'Open menu'}
              className="inline-flex shrink-0 items-center justify-center rounded-lg border border-stone-200 p-1.5 text-stone-700 transition-colors hover:bg-stone-100 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <Menu className="h-5 w-5" />
            </button>

            <button
              type="button"
              onClick={onGoHome}
              className="flex min-w-0 items-center gap-2 text-left focus:outline-none"
            >
              <img
                src="/logo.png"
                alt="Sanatan Gyan Kosh"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
                className="h-7 w-7 shrink-0 rounded-lg object-contain sm:h-8 sm:w-8"
              />
              <span className="truncate text-sm font-bold tracking-tight text-amber-900 dark:text-amber-300 sm:text-base lg:text-lg">
                {isHi ? 'सनातन ज्ञान कोष' : 'Sanatan Gyan Kosh'}
              </span>
            </button>
          </div>

          {/* Right Controls: Font Size + Language + Theme */}
          <div className="order-2 flex shrink-0 items-center gap-1.5 sm:gap-2 lg:order-4">
            {onCycleFont && (
              <button
                type="button"
                onClick={onCycleFont}
                title={isHi ? 'फ़ॉन्ट आकार बदलें' : 'Change font size'}
                className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-stone-200 bg-stone-50 px-2 py-1.5 text-xs font-semibold text-stone-700 transition-colors hover:border-amber-500/60 hover:text-amber-800 dark:border-slate-700/80 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-amber-500/50 dark:hover:text-amber-300"
              >
                <Type className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{fontLabel}</span>
              </button>
            )}

            {onToggleLanguage && (
              <button
                type="button"
                onClick={onToggleLanguage}
                title={isHi ? 'Switch to English' : 'हिन्दी में बदलें'}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-stone-200 bg-stone-50 px-2.5 py-1.5 text-xs font-semibold text-stone-800 transition-colors hover:border-amber-500/60 dark:border-slate-700/80 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-amber-500/50"
              >
                <span className={isHi ? 'text-amber-600 dark:text-amber-400' : 'opacity-60'}>
                  अ
                </span>
                <span className="h-3 w-px bg-amber-500/60" />
                <span className={!isHi ? 'text-amber-600 dark:text-amber-400' : 'opacity-60'}>
                  EN
                </span>
              </button>
            )}

            {onToggleDarkMode && (
              <button
                type="button"
                onClick={onToggleDarkMode}
                aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
                className="inline-flex shrink-0 items-center justify-center rounded-lg border border-stone-200 bg-stone-50 p-1.5 text-amber-700 transition-colors hover:border-amber-500/60 dark:border-slate-700/80 dark:bg-slate-900 dark:text-amber-400 dark:hover:border-amber-500/50"
              >
                {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>
            )}
          </div>

          {/* Search Trigger: Full-width Row 2 on mobile, centered on lg+ */}
          <div className="order-3 w-full min-w-0 lg:order-2 lg:max-w-md lg:flex-1">
            <button
              type="button"
              onClick={onOpenSearch}
              className="flex w-full min-w-0 items-center justify-between gap-2 rounded-xl border border-stone-300 bg-stone-50 px-3 py-2 text-left text-xs text-stone-500 transition-colors hover:border-amber-500/60 dark:border-slate-700/80 dark:bg-slate-900/90 dark:text-slate-400 dark:hover:border-slate-600 sm:text-sm"
            >
              <span className="flex min-w-0 items-center gap-2">
                <Search className="h-4 w-4 shrink-0 text-stone-400 dark:text-slate-500" />
                <span className="truncate">{searchPlaceholder}</span>
              </span>
              <kbd className="hidden shrink-0 rounded border border-stone-300 bg-white px-1.5 py-0.5 text-[10px] font-medium text-stone-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400 xl:inline-block">
                Ctrl K
              </kbd>
            </button>
          </div>

          {/* Quick Navigation: Compact 3-column grid on mobile, inline on lg+ */}
          <nav
            aria-label="Primary navigation"
            className="order-4 grid w-full grid-cols-3 gap-1.5 lg:order-3 lg:flex lg:w-auto lg:shrink-0 lg:items-center lg:gap-1"
          >
            {navItems.map(({ id, label, icon: Icon, active, onClick }) => (
              <button
                key={id}
                type="button"
                onClick={onClick}
                className={`inline-flex min-w-0 items-center justify-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-semibold transition-colors lg:px-2.5 ${
                  active
                    ? 'bg-amber-600 text-white dark:bg-amber-500 dark:text-slate-950'
                    : 'bg-stone-100 text-stone-700 hover:bg-amber-100 hover:text-amber-900 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-amber-300'
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{label}</span>
              </button>
            ))}
          </nav>
        </div>
      </div>
    </header>
  );
}

export default Header;