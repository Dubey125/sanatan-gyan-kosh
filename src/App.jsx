// src/App.jsx
import React, { useState, useEffect, useMemo } from 'react';
import {
  Routes,
  Route,
  Navigate,
  useParams,
  useNavigate,
  useLocation,
} from 'react-router-dom';
import { RefreshCw } from 'lucide-react';
import { CURRICULUM } from './data/curriculum';
import {
  loadArticleById,
  getCachedArticleById,
  preloadArticlePart,
} from './data/contentRegistry';
import { updateArticleSEO } from './utils/seo';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { ArticleView } from './components/ArticleView';
import { HomeHub } from './components/HomeHub';
import { SearchModal } from './components/SearchModal';
import { PanchangPage } from './components/PanchangPage';
import { KundaliPage } from './components/KundaliPage';
import { VisualExplorerPage } from './components/VisualExplorerPage';
import { Footer } from './components/Footer';

function ArticleSkeleton() {
  return (
    <div className="w-full max-w-3xl mx-auto px-4 sm:px-8 py-10 space-y-6 animate-pulse">
      <div className="h-3.5 w-48 max-w-full rounded bg-stone-200 dark:bg-slate-800" />
      <div className="space-y-3 border-b border-stone-200 dark:border-slate-800 pb-6">
        <div className="flex flex-wrap gap-2">
          <div className="h-5 w-20 rounded-full bg-stone-200 dark:bg-slate-800" />
          <div className="h-5 w-24 rounded-full bg-stone-200 dark:bg-slate-800" />
        </div>
        <div className="h-9 w-4/5 rounded-lg bg-stone-200 dark:bg-slate-800" />
        <div className="h-5 w-2/3 rounded bg-stone-200 dark:bg-slate-800" />
      </div>
      <div className="h-32 rounded-2xl bg-parchment/80 dark:bg-slate-800/70" />
      <div className="space-y-3">
        <div className="h-6 w-1/2 rounded bg-stone-200 dark:bg-slate-800" />
        <div className="h-4 w-full rounded bg-stone-200 dark:bg-slate-800" />
        <div className="h-4 w-11/12 rounded bg-stone-200 dark:bg-slate-800" />
        <div className="h-4 w-5/6 rounded bg-stone-200 dark:bg-slate-800" />
      </div>
    </div>
  );
}

function EncyclopediaShell({ view = 'article' }) {
  const { articleId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const isHome = view === 'home';
  const isPanchang = view === 'panchang';
  const isKundali = view === 'kundali';
  const isExplore = view === 'explore';
  const isArticle = view === 'article';
  const activeId = isArticle ? articleId || '1-1' : null;

  // In-memory UI preferences (follows OS light/dark mode on load; zero localStorage)
  const [darkMode, setDarkMode] = useState(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-color-scheme: dark)').matches
  );
  const [fontSize, setFontSize] = useState('md');
  const [lang, setLang] = useState('hi');

  const [activeArticle, setActiveArticle] = useState(() =>
    activeId ? getCachedArticleById(activeId) : null
  );
  const [articleLoading, setArticleLoading] = useState(
    () => Boolean(activeId && !getCachedArticleById(activeId))
  );
  const [loadError, setLoadError] = useState(null);
  const [reloadTick, setReloadTick] = useState(0);

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [focusMode, setFocusMode] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  // Sync dark mode class on <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  // Close mobile sidebar drawer automatically when route changes
  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname, location.search]);

  // Global shortcuts: Ctrl+K / Cmd+K for Search, Esc to exit Focus Mode
  useEffect(() => {
    const onGlobalKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      } else if (e.key === 'Escape' && focusMode && !searchOpen) {
        setFocusMode(false);
      }
    };
    window.addEventListener('keydown', onGlobalKey);
    return () => window.removeEventListener('keydown', onGlobalKey);
  }, [focusMode, searchOpen]);

  const toggleLanguage = () => {
    const nextLang = lang === 'hi' ? 'en' : 'hi';
    setLang(nextLang);
    const select = document.querySelector('.goog-te-combo');
    if (select) {
      select.value = nextLang;
      select.dispatchEvent(new Event('change'));
    }
  };

  const flatSubparts = useMemo(() => {
    return (CURRICULUM || []).flatMap((part) =>
      (part.subparts || []).map((sub) => ({
        ...sub,
        partNumber: part.number,
        partTitle: part.titleHi || '',
        partTitleEn: part.titleEn || '',
        ready: part.status === 'ready',
      }))
    );
  }, []);

  const currentIndex = activeId
    ? flatSubparts.findIndex((s) => s.id === activeId)
    : -1;
  const currentMeta = currentIndex >= 0 ? flatSubparts[currentIndex] : null;
  const prevSub = currentIndex > 0 ? flatSubparts[currentIndex - 1] : null;
  const nextSub =
    currentIndex >= 0 && currentIndex < flatSubparts.length - 1
      ? flatSubparts[currentIndex + 1]
      : null;

  // On-demand load active chapter + preload next chapter's part
  useEffect(() => {
    if (!isArticle || !activeId) {
      setActiveArticle(null);
      setArticleLoading(false);
      setLoadError(null);
      return;
    }

    let cancelled = false;
    setLoadError(null);

    const cached = getCachedArticleById(activeId);
    if (cached) {
      setActiveArticle(cached);
      setArticleLoading(false);
    } else {
      setArticleLoading(true);
      loadArticleById(activeId)
        .then((article) => {
          if (!cancelled) {
            setActiveArticle(article);
            setArticleLoading(false);
          }
        })
        .catch((err) => {
          if (!cancelled) {
            setLoadError(err?.message || 'अध्याय लोड करने में समस्या आई।');
            setArticleLoading(false);
          }
        });
    }

    if (nextSub?.id) {
      preloadArticlePart(nextSub.id);
    }

    return () => {
      cancelled = true;
    };
  }, [isArticle, activeId, nextSub?.id, reloadTick]);

  // Dynamic SEO title, meta description & JSON-LD
  useEffect(() => {
    if (isHome) {
      updateArticleSEO({ article: null, meta: null });
    } else if (isPanchang) {
      updateArticleSEO({
        article: {
          title: 'दैनिक पंचांग एवं मुहूर्त',
          subtitle:
            'दृक् सिद्धांत (लाहिड़ी अयनांश) आधारित लाइव दैनिक पंचांग, तिथि, नक्षत्र, योग, करण, राहु काल, चौघड़िया और आगामी 30 दिनों के व्रत।',
        },
        meta: null,
      });
    } else if (isKundali) {
      updateArticleSEO({
        article: {
          title: 'निःशुल्क वैदिक जन्म कुंडली एवं अष्टकूट मिलान',
          subtitle:
            'VSOP87 खगोलीय गणना आधारित उत्तर व दक्षिण भारतीय लग्न, नवमांश (D9), नवग्रह, विंशोत्तरी दशा, योग-दोष और 36 गुण मिलान।',
        },
        meta: null,
      });
    } else if (isExplore) {
      updateArticleSEO({
        article: {
          title: 'सनातन ज्ञान मानचित्र एवं दृश्य कोष',
          subtitle:
            'भारत के पावन तीर्थों, चतुर्युग-कल्प कालगणना, सूर्यवंश-चंद्रवंश वंशावली और शास्त्रों का 2D इंटरैक्टिव ज्ञान नेटवर्क।',
        },
        meta: null,
      });
    } else {
      updateArticleSEO({ article: activeArticle, meta: currentMeta });
    }
  }, [isHome, isPanchang, isKundali, isExplore, activeArticle, currentMeta]);

  // Scroll to top or deep-linked #section-id
  useEffect(() => {
    if (articleLoading) return;
    if (isArticle && location.hash) {
      const targetId = decodeURIComponent(location.hash.slice(1));
      const timer = setTimeout(() => {
        const el = document.getElementById(targetId);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 80);
      return () => clearTimeout(timer);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [isArticle, view, activeId, location.hash, articleLoading]);

  const handleSelect = (id, hash = '') => {
    setSidebarOpen(false);
    const suffix = hash ? `#${encodeURIComponent(hash)}` : '';
    navigate(`/gyan/${id}${suffix}`);
  };

  const handleGoHome = () => {
    setSidebarOpen(false);
    setFocusMode(false);
    navigate('/');
  };

  const handleOpenPanchang = () => {
    setSidebarOpen(false);
    setFocusMode(false);
    navigate('/panchang');
  };

  const handleOpenKundali = () => {
    setSidebarOpen(false);
    setFocusMode(false);
    navigate('/kundali');
  };

  const handleOpenExplore = (tab = 'map') => {
    setSidebarOpen(false);
    setFocusMode(false);
    navigate(`/explore?tab=${tab}`);
  };

  const cycleFont = () => {
    setFontSize((prev) => (prev === 'sm' ? 'md' : prev === 'md' ? 'lg' : 'sm'));
  };

  return (
    <div className="min-h-[100dvh] w-full max-w-full flex flex-col overflow-x-clip">
      <Header
        activeId={activeId}
        isPanchangPage={isPanchang}
        isKundaliPage={isKundali}
        isExplorePage={isExplore}
        onGoHome={handleGoHome}
        onOpenPanchang={handleOpenPanchang}
        onOpenKundali={handleOpenKundali}
        onOpenExplore={() => handleOpenExplore('map')}
        onOpenSidebar={() => setSidebarOpen(true)}
        onOpenSearch={() => setSearchOpen(true)}
        onSelect={handleSelect}
        fontSize={fontSize}
        onCycleFont={cycleFont}
        lang={lang}
        onToggleLanguage={toggleLanguage}
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode((prev) => !prev)}
      />

      <div className="flex flex-1 w-full max-w-full min-w-0">
        {!focusMode && isArticle && (
          <Sidebar
            activeId={activeId}
            onSelect={handleSelect}
            isOpen={sidebarOpen}
            onClose={() => setSidebarOpen(false)}
          />
        )}

        {!isArticle && sidebarOpen && (
          <Sidebar
            activeId="1-1"
            onSelect={handleSelect}
            isOpen={sidebarOpen}
            onClose={() => setSidebarOpen(false)}
          />
        )}

        <div className="flex-1 w-full min-w-0 flex flex-col">
          <main className="flex-1 w-full min-w-0">
            {isHome ? (
              <HomeHub
                totalSubparts={flatSubparts.length}
                lang={lang}
                onSelect={handleSelect}
                onOpenPanchang={handleOpenPanchang}
                onOpenKundali={handleOpenKundali}
                onOpenExplore={handleOpenExplore}
              />
            ) : isPanchang ? (
              <PanchangPage onSelectArticle={handleSelect} />
            ) : isKundali ? (
              <KundaliPage onSelectArticle={handleSelect} />
            ) : isExplore ? (
              <VisualExplorerPage onSelectArticle={handleSelect} />
            ) : articleLoading ? (
              <ArticleSkeleton />
            ) : loadError ? (
              <div className="w-full max-w-xl mx-auto px-4 py-16 text-center space-y-4">
                <p className="text-sm text-red-700 dark:text-red-300">{loadError}</p>
                <button
                  type="button"
                  onClick={() => setReloadTick((n) => n + 1)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-maroon text-amber-50 text-sm font-semibold hover:bg-maroon-dark transition"
                >
                  <RefreshCw className="w-4 h-4" /> पुनः प्रयास करें
                </button>
              </div>
            ) : (
              <ArticleView
                article={activeArticle}
                fallbackMeta={currentMeta}
                fontSize={fontSize}
                focusMode={focusMode}
                onToggleFocusMode={() => setFocusMode((prev) => !prev)}
                prevSub={prevSub}
                nextSub={nextSub}
                onSelect={handleSelect}
              />
            )}
          </main>

          <Footer
            onGoHome={handleGoHome}
            onOpenPanchang={handleOpenPanchang}
            onOpenKundali={handleOpenKundali}
            onOpenExplore={handleOpenExplore}
            onSelect={handleSelect}
          />
        </div>
      </div>

      <SearchModal
        isOpen={searchOpen}
        onClose={() => setSearchOpen(false)}
        onSelect={handleSelect}
      />
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<EncyclopediaShell view="home" />} />
      <Route path="/panchang" element={<EncyclopediaShell view="panchang" />} />
      <Route path="/kundali" element={<EncyclopediaShell view="kundali" />} />
      <Route path="/explore" element={<EncyclopediaShell view="explore" />} />
      <Route path="/gyan/:articleId" element={<EncyclopediaShell view="article" />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}