// src/components/VisualExplorerPage.jsx
import React from 'react';
import { useSearchParams } from 'react-router-dom';
import { Compass, Clock, GitBranch, Network, Sparkles } from 'lucide-react';
import { SacredTirthaMap } from './visuals/SacredTirthaMap';
import { CosmicTimeScale } from './visuals/CosmicTimeScale';
import { VanshavaliTree } from './visuals/VanshavaliTree';
import { KnowledgeGraph } from './visuals/KnowledgeGraph';

const VISUAL_TABS = [
  { id: 'map', label: 'तीर्थ मानचित्र (भाग 14)', Icon: Compass },
  { id: 'cosmos', label: 'युग व ब्रह्मांड (भाग 13)', Icon: Clock },
  { id: 'lineage', label: 'वंशावली वृक्ष (भाग 8)', Icon: GitBranch },
  { id: 'graph', label: 'ज्ञान नेटवर्क (भाग 15)', Icon: Network },
];

export function VisualExplorerPage({ onSelectArticle }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = VISUAL_TABS.some((t) => t.id === searchParams.get('tab'))
    ? searchParams.get('tab')
    : 'map';

  const switchTab = (tabId) => {
    setSearchParams({ tab: tabId }, { replace: true });
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-8 py-8 space-y-6 font-hindi-body">
      <section className="rounded-3xl border border-stone-200 dark:border-slatebg-border bg-gradient-to-br from-parchment via-ivory to-amber-50/70 dark:from-slatebg-card dark:via-slatebg-deep dark:to-amber-950/20 p-6 sm:p-8 space-y-4">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-maroon/10 text-maroon dark:bg-amber-500/15 dark:text-amber-300">
          <Sparkles className="w-3.5 h-3.5" />
          इंटरैक्टिव विज़ुअल एक्सप्लोरर • 4 जीवंत मॉड्यूल
        </div>
        <h1 className="text-3xl sm:text-4xl font-serif font-bold text-ink dark:text-stone-50">
          सनातन ज्ञान मानचित्र एवं दृश्य कोष
        </h1>
        <p className="text-sm text-stone-600 dark:text-stone-300 max-w-2xl">
          भारत के पावन तीर्थों, चतुर्युग-कल्प कालगणना, सूर्यवंश-चंद्रवंश वंशावली और
          शास्त्रों के अंतर्संबंध नेटवर्क को इंटरैक्टिव रूप में देखें और सीधे संबंधित अध्याय पढ़ें।
        </p>

        <div className="flex flex-wrap gap-2 pt-1">
          {VISUAL_TABS.map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => switchTab(id)}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition ${
                activeTab === id
                  ? 'bg-maroon text-amber-50 dark:bg-amber-500 dark:text-slate-950 shadow-xs'
                  : 'bg-white/90 dark:bg-slatebg-card border border-stone-200 dark:border-slate-700 text-stone-700 dark:text-stone-200 hover:border-maroon dark:hover:border-amber-500'
              }`}
            >
              <Icon className="w-4 h-4" />
              {label}
            </button>
          ))}
        </div>
      </section>

      {activeTab === 'map' && <SacredTirthaMap onSelectArticle={onSelectArticle} />}
      {activeTab === 'cosmos' && <CosmicTimeScale onSelectArticle={onSelectArticle} />}
      {activeTab === 'lineage' && <VanshavaliTree onSelectArticle={onSelectArticle} />}
      {activeTab === 'graph' && <KnowledgeGraph onSelectArticle={onSelectArticle} />}
    </div>
  );
}