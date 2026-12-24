// src/components/ArticleView.jsx
import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Volume2,
  Square,
  ArrowLeft,
  ArrowRight,
  Clock,
  BookOpen,
  ExternalLink,
  Info,
  Sparkles,
  Maximize2,
  Minimize2,
  Calculator,
  Share2,
  Check,
  Copy,
  Download,
  BookMarked,
  MessageSquareWarning,
} from 'lucide-react';
import { TrustBadge } from './TrustBadge';
import { GlossaryText, buildArticleTermMap } from './GlossaryText';
import { SampradayaPanel } from './SampradayaPanel';
import { SacredTirthaMap } from './visuals/SacredTirthaMap';
import { CosmicTimeScale } from './visuals/CosmicTimeScale';
import { VanshavaliTree } from './visuals/VanshavaliTree';
import { getAutoRelatedTopics } from '../utils/relatedEngine';
import { downloadShlokaCard } from '../utils/shlokaCardGenerator';
import { buildCorrectionPayload } from '../utils/feedback';

function splitIntoSpeechChunks(rawText, maxLen = 220) {
  const cleaned = String(rawText || '').replace(/\s+/g, ' ').trim();
  if (!cleaned) return [];
  const sentences = cleaned.split(/(?<=[।?!.])\s+/);
  const chunks = [];
  let buffer = '';

  for (const s of sentences) {
    if ((buffer + ' ' + s).trim().length <= maxLen) {
      buffer = (buffer + ' ' + s).trim();
    } else {
      if (buffer) chunks.push(buffer);
      if (s.length <= maxLen) {
        buffer = s;
      } else {
        const words = s.split(' ');
        let sub = '';
        for (const w of words) {
          if ((sub + ' ' + w).trim().length <= maxLen) {
            sub = (sub + ' ' + w).trim();
          } else {
            if (sub) chunks.push(sub);
            sub = w;
          }
        }
        buffer = sub;
      }
    }
  }
  if (buffer) chunks.push(buffer);
  return chunks;
}

function DataTable({ table }) {
  if (!table) return null;
  const headers = table.headers || table.columns || [];
  const rows = table.rows || [];
  if (headers.length === 0) return null;

  return (
    <div className="space-y-1.5">
      {table.title && (
        <div className="text-xs font-bold text-stone-500 dark:text-stone-400">
          {table.title}
        </div>
      )}
      <div className="overflow-x-auto rounded-xl border border-stone-200 dark:border-slatebg-border shadow-xs">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="bg-parchment dark:bg-slate-800/90 border-b border-stone-200 dark:border-slate-700">
              {headers.map((h, hIdx) => (
                <th
                  key={`${h}-${hIdx}`}
                  className="px-4 py-3 font-bold text-maroon dark:text-amber-300"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-200 dark:divide-slate-800 bg-white dark:bg-slatebg-card">
            {rows.map((row, rIdx) => (
              <tr
                key={rIdx}
                className="hover:bg-stone-50 dark:hover:bg-slate-800/40"
              >
                {row.map((cell, cIdx) => (
                  <td
                    key={cIdx}
                    className={`px-4 py-3 ${cIdx === 0 ? 'font-semibold' : ''}`}
                  >
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function renderTakeawayItem(t) {
  if (typeof t === 'string') return t;
  return (
    <>
      {t.title && <strong>{t.title}: </strong>}
      {t.description || t.text}
    </>
  );
}

function resolveRelatedTargetId(rt) {
  if (rt?.targetId) return rt.targetId;
  if (rt?.code) return String(rt.code).trim().replace(/\./g, '-');
  return null;
}

export function ArticleView({
  article,
  fallbackMeta,
  fontSize,
  focusMode,
  onToggleFocusMode,
  prevSub,
  nextSub,
  onSelect,
}) {
  const [speaking, setSpeaking] = useState(false);
  const [speechProgress, setSpeechProgress] = useState({ current: 0, total: 0 });
  const [activeSecId, setActiveSecId] = useState('');
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedShloka, setCopiedShloka] = useState(false);
  const [copiedReport, setCopiedReport] = useState(false);
  const [exportingShloka, setExportingShloka] = useState(false);
  const [glossaryTooltips, setGlossaryTooltips] = useState(true);
  const speechAbortRef = useRef(false);

  const sections = useMemo(() => article?.sections || [], [article]);
  const termData = useMemo(() => buildArticleTermMap(article), [article]);

  const relatedList = useMemo(() => {
    if (article?.relatedTopics && article.relatedTopics.length > 0) {
      return { items: article.relatedTopics, isAuto: false };
    }
    if (!article?.id) return { items: [], isAuto: false };
    return { items: getAutoRelatedTopics(article.id, 4), isAuto: true };
  }, [article]);

  // Reset TTS & transient copy flags on article switch
  useEffect(() => {
    speechAbortRef.current = true;
    setSpeaking(false);
    setSpeechProgress({ current: 0, total: 0 });
    setCopiedLink(false);
    setCopiedShloka(false);
    setCopiedReport(false);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    return () => {
      speechAbortRef.current = true;
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [article?.id]);

  // Active TOC Scroll-Spy
  useEffect(() => {
    if (!sections.length) {
      setActiveSecId('');
      return;
    }

    const secIds = sections.map((sec, idx) => sec.id || `section-${idx}`);
    setActiveSecId(secIds[0]);

    const elements = secIds
      .map((id) => document.getElementById(id))
      .filter(Boolean);

    if (!elements.length || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length > 0) {
          setActiveSecId(visible[0].target.id);
        }
      },
      {
        rootMargin: '-96px 0px -65% 0px',
        threshold: 0.05,
      }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [article?.id, sections]);

  const handleShareArticle = async () => {
    if (!article) return;
    const shareUrl = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${article.title} — सनातन ज्ञान कोष`,
          text: article.subtitle || article.title,
          url: shareUrl,
        });
        return;
      } catch {
        // Fallback to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      window.prompt('लिंक कॉपी करें:', shareUrl);
    }
  };

  const handleCopyShloka = async () => {
    if (!article?.shloka) return;
    const payload = [
      article.shloka.sanskrit,
      article.shloka.meaning ? `अर्थ: ${article.shloka.meaning}` : '',
      article.shloka.source ? `— ${article.shloka.source}` : '',
      `सनातन ज्ञान कोष: ${window.location.href}`,
    ]
      .filter(Boolean)
      .join('\n\n');
    try {
      await navigator.clipboard.writeText(payload);
      setCopiedShloka(true);
      setTimeout(() => setCopiedShloka(false), 2000);
    } catch {
      window.prompt('श्लोक कॉपी करें:', payload);
    }
  };

  const handleDownloadShlokaCard = async () => {
    if (!article?.shloka) return;
    setExportingShloka(true);
    try {
      await downloadShlokaCard({
        articleId: article.id,
        theme: article.partTitle || 'सनातन ज्ञान',
        sanskrit: article.shloka.sanskrit,
        meaning: article.shloka.meaning || article.subtitle || '',
        source: article.shloka.source || `${article.code} ${article.title}`,
      });
    } finally {
      setExportingShloka(false);
    }
  };

  const handleSuggestCorrection = async () => {
    if (!article) return;
    const payload = buildCorrectionPayload({
      code: article.code,
      title: article.title,
      url: window.location.href,
    });

    if (payload.href) {
      window.open(payload.href, '_blank', 'noopener,noreferrer');
      return;
    }

    try {
      await navigator.clipboard.writeText(payload.copyText);
      setCopiedReport(true);
      setTimeout(() => setCopiedReport(false), 2500);
    } catch {
      window.prompt('सुधार विवरण कॉपी करें:', payload.copyText);
    }
  };

  const toggleAudio = () => {
    if (!('speechSynthesis' in window) || !article) return;

    if (speaking) {
      speechAbortRef.current = true;
      window.speechSynthesis.cancel();
      setSpeaking(false);
      setSpeechProgress({ current: 0, total: 0 });
      return;
    }

    window.speechSynthesis.cancel();
    speechAbortRef.current = false;

    const fullText = [
      article.title,
      article.subtitle,
      ...sections.map((s) =>
        [
          s.heading,
          ...(s.paragraphs || []),
          ...(s.paragraphs2 || []),
          ...(s.paragraphsAfterTable || []),
        ].join(' ')
      ),
    ]
      .filter(Boolean)
      .join('। ');

    const chunks = splitIntoSpeechChunks(fullText, 220);
    if (!chunks.length) return;

    const voices = window.speechSynthesis.getVoices();
    const hindiVoice =
      voices.find((v) => v.lang?.toLowerCase().startsWith('hi')) || null;

    setSpeaking(true);
    setSpeechProgress({ current: 1, total: chunks.length });

    const speakChunk = (idx) => {
      if (speechAbortRef.current || idx >= chunks.length) {
        setSpeaking(false);
        setSpeechProgress({ current: 0, total: 0 });
        return;
      }

      setSpeechProgress({ current: idx + 1, total: chunks.length });
      const utter = new SpeechSynthesisUtterance(chunks[idx]);
      utter.lang = 'hi-IN';
      if (hindiVoice) utter.voice = hindiVoice;
      utter.rate = 0.96;

      utter.onend = () => {
        if (!speechAbortRef.current) speakChunk(idx + 1);
      };
      utter.onerror = () => {
        if (!speechAbortRef.current) {
          setSpeaking(false);
          setSpeechProgress({ current: 0, total: 0 });
        }
      };

      window.speechSynthesis.speak(utter);
    };

    speakChunk(0);
  };

  if (!article) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-8 py-12">
        <div className="rounded-2xl border border-stone-200 dark:border-slatebg-border bg-white dark:bg-slatebg-card p-8 text-center space-y-4 shadow-sm">
          <div className="w-12 h-12 mx-auto rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300 flex items-center justify-center">
            <BookOpen className="w-6 h-6" />
          </div>
          <div className="text-xs font-semibold uppercase tracking-wider text-stone-500">
            भाग {fallbackMeta?.partNumber}: {fallbackMeta?.partTitle}
          </div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold">
            {fallbackMeta?.code} {fallbackMeta?.titleHi}
          </h1>
          <p className="text-sm text-stone-600 dark:text-stone-400 max-w-lg mx-auto">
            यह विषय हमारे 15-भाग रोडमैप में सुरक्षित है।
          </p>
          <button
            type="button"
            onClick={() => onSelect('1-1')}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-maroon text-amber-50 text-sm font-semibold hover:bg-maroon-dark transition"
          >
            भाग 1.1 पर जाएँ →
          </button>
        </div>
      </div>
    );
  }

  const fontClass =
    fontSize === 'lg' ? 'text-lg' : fontSize === 'sm' ? 'text-sm' : 'text-[16px]';

  const combinedCitations = [
    ...(article.citations || []),
    ...(article.references || []).map((r) =>
      typeof r === 'string'
        ? { text: r, type: 'reference' }
        : { ...r, type: r.type || 'reference' }
    ),
  ];

  const isGlossaryChapter = article.id === '1-6';

  return (
    <div className={`flex items-start mx-auto ${focusMode ? 'max-w-4xl' : 'max-w-6xl'}`}>
      <article className="flex-1 min-w-0 max-w-3xl mx-auto px-4 sm:px-8 py-8 space-y-8 font-hindi-body">
        {/* Breadcrumb */}
        <div className="text-xs text-stone-500 dark:text-stone-400 flex flex-wrap items-center gap-1.5">
          <span>मुख्य पृष्ठ</span>
          <span>›</span>
          <span>
            भाग {article.partNumber}: {article.partTitle}
          </span>
          <span>›</span>
          <span className="text-maroon dark:text-amber-300 font-medium">
            {article.code}
          </span>
        </div>

        {/* Header */}
        <header className="space-y-4 border-b border-stone-200 dark:border-slatebg-border pb-6">
          <div className="flex flex-wrap items-center gap-2">
            {(article.badges || []).map((b, idx) => (
              <TrustBadge key={`${b}-${idx}`} type={b} />
            ))}
            {article.readTime && (
              <span className="inline-flex items-center gap-1 text-xs text-stone-500 dark:text-stone-400 ml-auto">
                <Clock className="w-3.5 h-3.5" /> {article.readTime}
              </span>
            )}
          </div>

          <h1 className="text-3xl sm:text-4xl font-serif font-bold leading-snug text-ink dark:text-stone-50">
            {article.title}
          </h1>

          {article.subtitle && (
            <p className="text-base text-stone-600 dark:text-stone-300">
              {article.subtitle}
            </p>
          )}

          {/* Clean Action Toolbar (Audio, Share, Glossary Tooltips, Focus Mode) */}
          <div className="flex flex-wrap items-center gap-2 pt-2 print:hidden">
            <button
              type="button"
              onClick={toggleAudio}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-maroon text-amber-50 text-xs font-semibold hover:bg-maroon-dark transition"
            >
              {speaking ? (
                <Square className="w-3.5 h-3.5" />
              ) : (
                <Volume2 className="w-3.5 h-3.5" />
              )}
              {speaking
                ? `रोकें (${speechProgress.current}/${speechProgress.total})`
                : 'लेख सुनें'}
            </button>

            <button
              type="button"
              onClick={handleShareArticle}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-stone-300 dark:border-slate-700 hover:bg-stone-100 dark:hover:bg-slate-800 text-xs font-semibold transition"
            >
              {copiedLink ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  लिंक कॉपी हुआ
                </>
              ) : (
                <>
                  <Share2 className="w-3.5 h-3.5" />
                  शेयर करें
                </>
              )}
            </button>

            {!isGlossaryChapter && (
              <button
                type="button"
                onClick={() => setGlossaryTooltips((prev) => !prev)}
                title="संस्कृत शब्दों पर क्लिक करके सरल अर्थ देखें"
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition ${
                  glossaryTooltips
                    ? 'bg-parchment border-maroon/40 text-maroon dark:bg-amber-500/15 dark:border-amber-500/40 dark:text-amber-300'
                    : 'border-stone-300 dark:border-slate-700 text-stone-500 hover:bg-stone-100 dark:hover:bg-slate-800'
                }`}
              >
                <BookMarked className="w-3.5 h-3.5" />
                शब्दार्थ: {glossaryTooltips ? 'चालू' : 'बंद'}
              </button>
            )}

            {onToggleFocusMode && (
              <button
                type="button"
                onClick={onToggleFocusMode}
                title="ध्यानपूर्वक पठन मोड (Esc से बाहर निकलें)"
                className={`hidden lg:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold ml-auto transition ${
                  focusMode
                    ? 'bg-maroon/10 border-maroon text-maroon dark:bg-amber-500/15 dark:border-amber-400 dark:text-amber-300'
                    : 'border-stone-300 dark:border-slate-700 text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-slate-800'
                }`}
              >
                {focusMode ? (
                  <>
                    <Minimize2 className="w-3.5 h-3.5" /> सामान्य दृश्य
                  </>
                ) : (
                  <>
                    <Maximize2 className="w-3.5 h-3.5" /> फोकस मोड
                  </>
                )}
              </button>
            )}
          </div>
        </header>

        {/* Featured Sanskrit Shloka */}
        {article.shloka && (
          <section className="rounded-2xl bg-parchment dark:bg-amber-950/25 border-l-4 border-maroon dark:border-amber-500 p-5 sm:p-6 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              {article.shloka.source && (
                <div className="text-xs font-bold uppercase tracking-wider text-maroon dark:text-amber-400">
                  मूल संस्कृत श्लोक • {article.shloka.source}
                </div>
              )}
              <div className="flex items-center gap-1.5 ml-auto print:hidden">
                <button
                  type="button"
                  onClick={handleCopyShloka}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/80 dark:bg-slate-900/70 border border-stone-300/80 dark:border-slate-700 text-[11px] font-semibold text-stone-700 dark:text-stone-200 hover:border-maroon dark:hover:border-amber-500 transition"
                >
                  {copiedShloka ? (
                    <>
                      <Check className="w-3 h-3 text-emerald-600" /> कॉपी
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" /> कॉपी
                    </>
                  )}
                </button>
                <button
                  type="button"
                  disabled={exportingShloka}
                  onClick={handleDownloadShlokaCard}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-maroon/90 text-amber-50 text-[11px] font-semibold hover:bg-maroon transition disabled:opacity-60"
                >
                  <Download className="w-3 h-3" />
                  {exportingShloka ? 'बन रहा है...' : 'PNG कार्ड'}
                </button>
              </div>
            </div>

            <p className="font-sanskrit-shloka text-xl sm:text-2xl font-bold whitespace-pre-line text-ink dark:text-amber-100">
              {article.shloka.sanskrit}
            </p>
            {article.shloka.transliteration && (
              <p className="text-xs italic text-stone-600 dark:text-stone-400">
                उच्चारण: {article.shloka.transliteration}
              </p>
            )}
            {article.shloka.meaning && (
              <p className="text-sm sm:text-base text-stone-800 dark:text-stone-200 pt-2 border-t border-stone-300/70 dark:border-amber-500/20">
                <strong>सरल हिन्दी अर्थ:</strong> {article.shloka.meaning}
              </p>
            )}
          </section>
        )}

        {/* Contextual Interactive Visual Modules for Parts 8, 13 & 14 */}
        {['8-1', '8-2', '8-6', '8-7'].includes(article.id) && (
          <VanshavaliTree onSelectArticle={onSelect} />
        )}
        {['13-1', '13-2', '13-3', '13-4', '13-12'].includes(article.id) && (
          <CosmicTimeScale onSelectArticle={onSelect} />
        )}
        {['14-1', '14-2', '14-7'].includes(article.id) && (
          <SacredTirthaMap onSelectArticle={onSelect} compact />
        )}

        {/* Structured Sections */}
        <div className={`space-y-10 ${fontClass}`}>
          {sections.map((sec, secIdx) => {
            const secId = sec.id || `section-${secIdx}`;
            const bulletItems =
              sec.points || sec.importantFacts || sec.keyPoints || sec.importantNotes;

            return (
              <section key={secId} id={secId} className="scroll-mt-24 space-y-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-stone-200 dark:border-slate-800 pb-2">
                  <h2 className="text-2xl font-serif font-bold text-ink dark:text-amber-200">
                    {sec.heading}
                  </h2>
                  {sec.source && (
                    <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-parchment dark:bg-slate-800 text-maroon dark:text-amber-300 border border-stone-200 dark:border-slate-700">
                      {sec.source}
                    </span>
                  )}
                </div>

                {sec.paragraphs?.map((p, i) => (
                  <p key={i} className="text-stone-800 dark:text-stone-200">
                    <GlossaryText
                      text={p}
                      termData={termData}
                      enabled={glossaryTooltips && !isGlossaryChapter}
                      onOpenFullGlossary={() => onSelect('1-6')}
                    />
                  </p>
                ))}

                {sec.formula && (
                  <div className="rounded-xl bg-amber-50/80 dark:bg-slate-900 border border-amber-300/70 dark:border-amber-500/30 p-4 space-y-1.5">
                    <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-maroon dark:text-amber-400">
                      <Calculator className="w-3.5 h-3.5" />
                      {typeof sec.formula === 'string'
                        ? 'गणना सूत्र'
                        : sec.formula.label || 'गणना सूत्र'}
                    </div>
                    <div className="font-mono text-sm sm:text-[15px] font-semibold text-ink dark:text-amber-100 leading-relaxed">
                      {typeof sec.formula === 'string'
                        ? sec.formula
                        : sec.formula.expression}
                    </div>
                  </div>
                )}

                {sec.paragraphs2?.map((p, i) => (
                  <p key={`p2-${i}`} className="text-stone-800 dark:text-stone-200">
                    <GlossaryText
                      text={p}
                      termData={termData}
                      enabled={glossaryTooltips && !isGlossaryChapter}
                      onOpenFullGlossary={() => onSelect('1-6')}
                    />
                  </p>
                ))}

                {sec.keyTerms && sec.keyTerms.length > 0 && (
                  <div className="rounded-xl bg-parchment/70 dark:bg-slatebg-card border border-stone-200 dark:border-slate-700 p-4 space-y-2">
                    <div className="text-xs font-bold uppercase tracking-wider text-maroon dark:text-amber-300">
                      प्रमुख शब्द (Key Terms)
                    </div>
                    <div className="grid sm:grid-cols-2 gap-2.5 text-sm">
                      {sec.keyTerms.map((kt, idx) => (
                        <div
                          key={idx}
                          className="p-2.5 rounded-lg bg-white dark:bg-slatebg-deep border border-stone-200/70 dark:border-slate-800"
                        >
                          <span className="font-bold text-maroon dark:text-amber-300">
                            {kt.term}:{' '}
                          </span>
                          <span className="text-stone-700 dark:text-stone-300">
                            {kt.meaning}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <DataTable table={sec.table} />

                {sec.paragraphsAfterTable?.map((p, i) => (
                  <p key={`pat-${i}`} className="text-stone-800 dark:text-stone-200">
                    <GlossaryText
                      text={p}
                      termData={termData}
                      enabled={glossaryTooltips && !isGlossaryChapter}
                      onOpenFullGlossary={() => onSelect('1-6')}
                    />
                  </p>
                ))}

                {sec.heading2 && (
                  <h3 className="text-xl font-serif font-bold text-ink dark:text-amber-200 pt-2">
                    {sec.heading2}
                  </h3>
                )}
                <DataTable table={sec.table2} />

                {sec.subsections && sec.subsections.length > 0 && (
                  <div className="space-y-5 pt-2">
                    {sec.subsections.map((sub, sIdx) => (
                      <div
                        key={sIdx}
                        className="rounded-2xl border border-stone-200 dark:border-slatebg-border bg-white/80 dark:bg-slatebg-card/70 p-5 space-y-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h3 className="text-lg sm:text-xl font-serif font-bold text-maroon dark:text-amber-300">
                            {sub.heading}
                          </h3>
                          <div className="flex flex-wrap items-center gap-1.5">
                            {sub.reference && (
                              <span className="text-xs px-2.5 py-0.5 rounded-full bg-parchment dark:bg-slate-800 text-stone-700 dark:text-amber-200 font-medium">
                                {sub.reference}
                              </span>
                            )}
                            {sub.rishi && (
                              <span className="text-[11px] px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-800 dark:text-amber-200 border border-amber-500/20">
                                ऋषि: {sub.rishi}
                              </span>
                            )}
                            {sub.deity && (
                              <span className="text-[11px] px-2 py-0.5 rounded-full bg-maroon/10 text-maroon dark:text-red-200 border border-maroon/20">
                                देवता: {sub.deity}
                              </span>
                            )}
                            {sub.meter && (
                              <span className="text-[11px] px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-800 dark:text-indigo-200 border border-indigo-500/20">
                                छंद: {sub.meter}
                              </span>
                            )}
                          </div>
                        </div>

                        {sub.description && (
                          <p className="text-sm sm:text-base text-stone-800 dark:text-stone-200">
                            {sub.description}
                          </p>
                        )}

                        {sub.shloka && (
                          <div className="p-4 rounded-xl bg-parchment dark:bg-amber-950/25 border-l-4 border-maroon dark:border-amber-500 space-y-1.5">
                            <p className="font-sanskrit-shloka font-bold text-base sm:text-lg whitespace-pre-line">
                              {sub.shloka.sanskrit}
                            </p>
                            {sub.shloka.meaning && (
                              <p className="text-xs sm:text-sm text-stone-700 dark:text-stone-300">
                                {sub.shloka.meaning}
                              </p>
                            )}
                          </div>
                        )}

                        {sub.paragraphs?.map((p, pIdx) => (
                          <p
                            key={pIdx}
                            className="text-sm sm:text-base text-stone-800 dark:text-stone-200"
                          >
                            {p}
                          </p>
                        ))}

                        {sub.details && (
                          <ul className="list-disc pl-5 space-y-1 text-sm text-stone-700 dark:text-stone-300">
                            {sub.details.map((d, dIdx) => (
                              <li key={dIdx}>{d}</li>
                            ))}
                          </ul>
                        )}

                        {sub.importantHymns && (
                          <div className="space-y-2 pt-1">
                            {sub.importantHymns.map((h, hIdx) => (
                              <div
                                key={hIdx}
                                className="p-3 rounded-xl bg-parchment/60 dark:bg-slate-800/60 text-sm space-y-1"
                              >
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="font-bold text-maroon dark:text-amber-300">
                                    {h.name}
                                  </span>
                                  {h.reference && (
                                    <span className="text-xs opacity-75">
                                      ({h.reference})
                                    </span>
                                  )}
                                  {h.rishi && (
                                    <span className="text-[11px] px-1.5 py-0.5 rounded bg-white/80 dark:bg-slate-900 text-stone-600 dark:text-stone-300">
                                      ऋषि: {h.rishi}
                                    </span>
                                  )}
                                  {h.deity && (
                                    <span className="text-[11px] px-1.5 py-0.5 rounded bg-white/80 dark:bg-slate-900 text-stone-600 dark:text-stone-300">
                                      देवता: {h.deity}
                                    </span>
                                  )}
                                  {h.meter && (
                                    <span className="text-[11px] px-1.5 py-0.5 rounded bg-white/80 dark:bg-slate-900 text-stone-600 dark:text-stone-300">
                                      छंद: {h.meter}
                                    </span>
                                  )}
                                </div>
                                <p className="text-xs sm:text-sm text-stone-700 dark:text-stone-300">
                                  {h.description}
                                </p>
                              </div>
                            ))}
                          </div>
                        )}

                        {sub.importantMantras && (
                          <div className="space-y-2 pt-1">
                            {sub.importantMantras.map((m, mIdx) => (
                              <div
                                key={mIdx}
                                className="p-3 rounded-xl bg-parchment/60 dark:bg-slate-800/60 text-sm space-y-1"
                              >
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="font-bold text-maroon dark:text-amber-300">
                                    {m.name}
                                  </span>
                                  {m.reference && (
                                    <span className="text-xs opacity-75">
                                      ({m.reference})
                                    </span>
                                  )}
                                  {m.deity && (
                                    <span className="text-[11px] px-1.5 py-0.5 rounded bg-white/80 dark:bg-slate-900 text-stone-600 dark:text-stone-300">
                                      देवता: {m.deity}
                                    </span>
                                  )}
                                  {m.rishi && (
                                    <span className="text-[11px] px-1.5 py-0.5 rounded bg-white/80 dark:bg-slate-900 text-stone-600 dark:text-stone-300">
                                      ऋषि: {m.rishi}
                                    </span>
                                  )}
                                </div>
                                <p className="text-xs sm:text-sm text-stone-700 dark:text-stone-300">
                                  {m.meaning || m.description}
                                </p>
                              </div>
                            ))}
                          </div>
                        )}

                        {sub.importantLines && (
                          <div className="space-y-2 pt-1">
                            {sub.importantLines.map((l, lIdx) => (
                              <div
                                key={lIdx}
                                className="p-3 rounded-xl bg-parchment/60 dark:bg-slate-800/60 text-sm"
                              >
                                <div className="font-sanskrit-shloka font-bold text-maroon dark:text-amber-300">
                                  {l.text || l.name}{' '}
                                  {l.reference && (
                                    <span className="text-xs font-sans opacity-75">
                                      ({l.reference})
                                    </span>
                                  )}
                                </div>
                                <p className="text-xs sm:text-sm mt-0.5 text-stone-700 dark:text-stone-300">
                                  {l.meaning}
                                </p>
                              </div>
                            ))}
                          </div>
                        )}

                        {sub.example && (
                          <div className="p-3 rounded-xl bg-amber-50/70 dark:bg-slate-800/70 border border-amber-200/70 dark:border-slate-700 text-xs sm:text-sm space-y-1">
                            <div className="font-bold text-amber-900 dark:text-amber-300">
                              {sub.example.title || sub.example.name || 'उदाहरण'}
                            </div>
                            <div>{sub.example.text || sub.example.meaning}</div>
                            {sub.example.note && (
                              <div className="text-xs opacity-75 italic">
                                {sub.example.note}
                              </div>
                            )}
                          </div>
                        )}

                        {(sub.keyPoints || sub.importantTopics || sub.importantPoints) && (
                          <ul className="list-disc pl-5 space-y-1 text-xs sm:text-sm text-stone-700 dark:text-stone-300 pt-1 border-t border-stone-200/60 dark:border-slate-800">
                            {(
                              sub.keyPoints ||
                              sub.importantTopics ||
                              sub.importantPoints
                            ).map((kp, kIdx) => (
                              <li key={kIdx}>{kp}</li>
                            ))}
                          </ul>
                        )}

                        {(sub.note || sub.importantNote) && (
                          <div className="text-xs p-3 rounded-lg bg-amber-50 dark:bg-amber-950/30 text-amber-900 dark:text-amber-200 border border-amber-200 dark:border-amber-800/50">
                            <strong>नोट:</strong> {sub.note || sub.importantNote}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {sec.importantObservations && (
                  <div className="grid sm:grid-cols-2 gap-3">
                    {sec.importantObservations.map((obs, oIdx) => (
                      <div
                        key={oIdx}
                        className="p-4 rounded-xl bg-parchment/60 dark:bg-slatebg-card border border-stone-200 dark:border-slate-700 space-y-1"
                      >
                        <div className="font-bold text-sm text-maroon dark:text-amber-300">
                          {obs.heading}
                        </div>
                        <p className="text-xs sm:text-sm text-stone-700 dark:text-stone-300">
                          {obs.description}
                        </p>
                      </div>
                    ))}
                  </div>
                )}

                {bulletItems && bulletItems.length > 0 && (
                  <div className="rounded-xl bg-stone-100/80 dark:bg-slate-900/60 border border-stone-200 dark:border-slate-800 p-4 space-y-1.5 text-sm">
                    <div className="font-bold text-xs uppercase tracking-wider text-stone-500 dark:text-stone-400">
                      मुख्य बिंदु
                    </div>
                    <ul className="list-disc pl-5 space-y-1 text-stone-700 dark:text-stone-300">
                      {bulletItems.map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {sec.takeaways && sec.takeaways.length > 0 && (
                  <div className="rounded-xl bg-emerald-50/70 dark:bg-emerald-950/20 border border-emerald-200/80 dark:border-emerald-900/60 p-4 space-y-1.5 text-sm">
                    <div className="font-bold text-xs uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
                      खंड का सार (Section Takeaways)
                    </div>
                    <ul className="list-disc pl-5 space-y-1 text-stone-800 dark:text-stone-200">
                      {sec.takeaways.map((t, tIdx) => (
                        <li key={tIdx}>{renderTakeawayItem(t)}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {sec.note && (
                  <div className="flex items-start gap-2.5 p-4 rounded-xl bg-amber-50/80 dark:bg-amber-950/25 border border-amber-200 dark:border-amber-800/50 text-xs sm:text-sm text-amber-950 dark:text-amber-200">
                    <Info className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{sec.note}</span>
                  </div>
                )}
              </section>
            );
          })}
        </div>

        {/* Sampradaya & Darshana Viewpoint Comparison Panel */}
        <SampradayaPanel articleId={article.id} />

        {/* Learning Objectives */}
        {article.learningObjectives && article.learningObjectives.length > 0 && (
          <section className="rounded-2xl bg-sky-50/70 dark:bg-sky-950/25 border border-sky-200 dark:border-sky-900 p-5 space-y-2">
            <h3 className="font-serif font-bold text-lg text-sky-900 dark:text-sky-300 flex items-center gap-2">
              <Sparkles className="w-4 h-4" /> अध्ययन उद्देश्य (Learning Objectives)
            </h3>
            <ul className="list-disc pl-5 space-y-1 text-sm text-stone-800 dark:text-stone-200">
              {article.learningObjectives.map((obj, i) => (
                <li key={i}>{obj}</li>
              ))}
            </ul>
          </section>
        )}

        {/* Glossary */}
        {article.glossary && article.glossary.length > 0 && (
          <section className="rounded-2xl border border-stone-200 dark:border-slatebg-border bg-white dark:bg-slatebg-card p-5 space-y-3">
            <h3 className="font-serif font-bold text-lg text-maroon dark:text-amber-300">
              शब्दावली (Glossary)
            </h3>
            <div className="grid sm:grid-cols-2 gap-3 text-sm">
              {article.glossary.map((g, i) => (
                <div
                  key={i}
                  className="p-3 rounded-xl bg-parchment/50 dark:bg-slate-800/60"
                >
                  <span className="font-bold text-maroon dark:text-amber-300">
                    {g.term}:{' '}
                  </span>
                  <span className="text-stone-700 dark:text-stone-300">
                    {g.meaning}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Article-level Key Takeaways */}
        {article.takeaways && article.takeaways.length > 0 && (
          <section className="rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/25 border border-emerald-200 dark:border-emerald-900 p-5 space-y-2">
            <h3 className="font-serif font-bold text-lg text-emerald-900 dark:text-emerald-300">
              मुख्य निष्कर्ष (Key Takeaways)
            </h3>
            <ul className="list-disc pl-5 space-y-1.5 text-sm text-stone-800 dark:text-stone-200">
              {article.takeaways.map((t, i) => (
                <li key={i}>{renderTakeawayItem(t)}</li>
              ))}
            </ul>
          </section>
        )}

        {/* Related Topics */}
        {relatedList.items.length > 0 && (
          <section className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-serif font-bold text-lg">
                संबंधित विषय (Related Topics)
              </h3>
              {relatedList.isAuto && (
                <span className="text-[11px] text-stone-500 dark:text-stone-400">
                  विषयगत अनुशंसा
                </span>
              )}
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              {relatedList.items.map((rt, i) => {
                const target = resolveRelatedTargetId(rt);
                const subText = rt.description || rt.relation;
                return (
                  <button
                    key={i}
                    type="button"
                    disabled={!target}
                    onClick={() => target && onSelect(target)}
                    className="p-4 rounded-xl border border-stone-200 dark:border-slatebg-border bg-white dark:bg-slatebg-card hover:border-maroon dark:hover:border-amber-500 text-left transition disabled:opacity-60"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-sm text-maroon dark:text-amber-300">
                        {rt.title} →
                      </span>
                      {rt.code && (
                        <span className="shrink-0 text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded bg-parchment dark:bg-slate-800 text-stone-600 dark:text-amber-200">
                          {rt.code}
                        </span>
                      )}
                    </div>
                    {subText && (
                      <div className="text-xs text-stone-600 dark:text-stone-400 mt-1">
                        {subText}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* Source Citations & References */}
        {combinedCitations.length > 0 && (
          <section className="rounded-2xl border border-stone-200 dark:border-slatebg-border bg-white dark:bg-slatebg-card p-5 space-y-3">
            <h3 className="font-serif font-bold text-lg">
              स्रोत एवं संदर्भ (Citations)
            </h3>
            <ul className="space-y-2.5 text-sm">
              {combinedCitations.map((c, i) => (
                <li
                  key={i}
                  className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-stone-100 dark:border-slate-800 last:border-0 last:pb-0"
                >
                  <div className="space-y-0.5">
                    <div className="font-medium text-stone-800 dark:text-stone-200">
                      - {c.text || c.title}
                      {c.url && (
                        <a
                          href={c.url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 ml-2 text-xs text-maroon dark:text-amber-400 hover:underline"
                        >
                          लिंक <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                    {c.description && (
                      <div className="text-xs text-stone-500 dark:text-stone-400 pl-3">
                        {c.description}
                      </div>
                    )}
                  </div>
                  {c.type && <TrustBadge type={c.type} />}
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Zero-Backend Correction / Peer Review Strip */}
        <section className="rounded-2xl border border-stone-200 dark:border-slatebg-border bg-parchment/45 dark:bg-slatebg-card/70 px-5 py-4 flex flex-wrap items-center justify-between gap-3 print:hidden">
          <div className="space-y-0.5">
            <div className="text-xs sm:text-sm font-bold text-ink dark:text-stone-100">
              इस अध्याय में कोई त्रुटि, पाठांतर या स्रोत सुझाव दिखा?
            </div>
            <div className="text-[11px] text-stone-500 dark:text-stone-400">
              संदर्भ सहित सुझाव भेजकर इस विश्वकोश को और अधिक प्रमाणित बनाने में सहायता करें।
            </div>
          </div>
          <button
            type="button"
            onClick={handleSuggestCorrection}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white dark:bg-slate-800 border border-stone-300 dark:border-slate-700 text-xs font-semibold text-maroon dark:text-amber-300 hover:border-maroon dark:hover:border-amber-500 transition shrink-0"
          >
            {copiedReport ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                प्रारूप कॉपी हुआ
              </>
            ) : (
              <>
                <MessageSquareWarning className="w-3.5 h-3.5" />
                सुधार सुझाएँ
              </>
            )}
          </button>
        </section>

        {/* Previous / Next Navigation */}
        <nav className="grid sm:grid-cols-2 gap-4 pt-4 border-t border-stone-200 dark:border-slatebg-border print:hidden">
          {prevSub ? (
            <button
              type="button"
              onClick={() => onSelect(prevSub.id)}
              className="p-4 rounded-xl border border-stone-200 dark:border-slatebg-border bg-white dark:bg-slatebg-card hover:border-maroon dark:hover:border-amber-500 text-left transition"
            >
              <div className="text-xs text-stone-500 flex items-center gap-1">
                <ArrowLeft className="w-3.5 h-3.5" /> पिछला अध्याय
              </div>
              <div className="font-semibold text-sm mt-1">
                {prevSub.code} {prevSub.titleHi}
              </div>
            </button>
          ) : (
            <div />
          )}

          {nextSub && (
            <button
              type="button"
              onClick={() => onSelect(nextSub.id)}
              className="p-4 rounded-xl border border-stone-200 dark:border-slatebg-border bg-white dark:bg-slatebg-card hover:border-maroon dark:hover:border-amber-500 text-right transition"
            >
              <div className="text-xs text-stone-500 flex items-center justify-end gap-1">
                अगला अध्याय <ArrowRight className="w-3.5 h-3.5" />
              </div>
              <div className="font-semibold text-sm mt-1">
                {nextSub.code} {nextSub.titleHi}
              </div>
            </button>
          )}
        </nav>
      </article>

      {/* Right Sticky & Scrollable Table of Contents */}
      {!focusMode && sections.length > 0 && (
        <aside className="hidden xl:block w-64 shrink-0 self-start sticky top-20 py-8 pr-6 print:hidden">
          <div className="flex flex-col max-h-[calc(100vh-7rem)]">
            <div className="text-xs font-bold uppercase tracking-wider text-stone-500 pb-2 pl-3 border-l-2 border-stone-200 dark:border-slate-800 shrink-0">
              इस पृष्ठ पर ({sections.length})
            </div>
            <nav className="toc-scroll overflow-y-auto pr-2 space-y-0.5">
              {sections.map((sec, secIdx) => {
                const secId = sec.id || `section-${secIdx}`;
                const isCurrent = activeSecId === secId;
                return (
                  <a
                    key={secId}
                    href={`#${secId}`}
                    className={`block text-xs leading-snug transition py-1.5 pl-3 border-l-2 ${
                      isCurrent
                        ? 'border-maroon dark:border-amber-400 text-maroon dark:text-amber-300 font-semibold bg-parchment/50 dark:bg-slate-800/40 rounded-r-lg'
                        : 'border-stone-200 dark:border-slate-800 text-stone-600 dark:text-stone-400 hover:text-maroon dark:hover:text-amber-300'
                    }`}
                  >
                    {sec.heading}
                  </a>
                );
              })}
            </nav>
          </div>
        </aside>
      )}
    </div>
  );
}