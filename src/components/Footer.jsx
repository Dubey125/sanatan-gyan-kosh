// src/components/Footer.jsx
import React from 'react';
import {
  Calendar,
  Sparkles,
  Compass,
  BookOpen,
  ShieldCheck,
  FileText,
  Library,
  ScrollText,
  Microscope,
} from 'lucide-react';

export function Footer({
  onGoHome,
  onOpenPanchang,
  onOpenKundali,
  onOpenExplore,
  onSelect,
}) {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-auto border-t border-stone-200 dark:border-slatebg-border bg-parchment/60 dark:bg-slatebg-card/60 font-hindi-body print:hidden">
      <div className="max-w-6xl mx-auto px-4 sm:px-8 py-10 space-y-8">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand & Stateless Promise */}
          <div className="space-y-3">
            <button
              type="button"
              onClick={onGoHome}
              className="flex items-center gap-2.5 text-left group"
            >
              <img
                src="/logo.webp"
                alt="सनातन ज्ञान कोष"
                width={38}
                height={38}
                className="w-9 h-9 object-contain"
              />
              <div>
                <div className="font-serif font-bold text-base text-maroon dark:text-amber-300 leading-tight">
                  सनातन ज्ञान कोष
                </div>
                <div className="text-[11px] text-stone-500 dark:text-stone-400">
                  संरचित डिजिटल विश्वकोश
                </div>
              </div>
            </button>
            <p className="text-xs leading-relaxed text-stone-600 dark:text-stone-400">
              वेद, उपनिषद, दर्शन, पुराण, रामायण, महाभारत, गीता, दैनिक पंचांग एवं
              ज्योतिष का स्रोत-आधारित, निःशुल्क डिजिटल कोष।
            </p>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-600/10 text-emerald-800 dark:text-emerald-300 border border-emerald-600/20">
              <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
              बिना लॉगिन • कोई डेटा संग्रह नहीं
            </div>
          </div>

          {/* Core Study Links */}
          <div className="space-y-3">
            <h4 className="font-serif font-bold text-sm text-maroon dark:text-amber-300 flex items-center gap-1.5">
              <BookOpen className="w-4 h-4" /> प्रमुख अध्ययन बिंदु
            </h4>
            <ul className="space-y-2 text-xs text-stone-700 dark:text-stone-300">
              <li>
                <button type="button" onClick={() => onSelect('1-1')} className="hover:text-maroon dark:hover:text-amber-300 transition">
                  1.1 सनातन धर्म क्या है?
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onSelect('1-6')} className="hover:text-maroon dark:hover:text-amber-300 transition">
                  1.6 सनातन धर्म की शब्दावली
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onSelect('6-6')} className="hover:text-maroon dark:hover:text-amber-300 transition">
                  6.6 श्रीमद्भगवद्गीता (18 अध्याय)
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onSelect('12-1')} className="hover:text-maroon dark:hover:text-amber-300 transition">
                  12.1 दैनिक पंचांग के पाँच अंग
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onSelect('14-2')} className="hover:text-maroon dark:hover:text-amber-300 transition">
                  14.2 चार धाम एवं सप्तपुरी
                </button>
              </li>
            </ul>
          </div>

          {/* Tools & Visual Modules */}
          <div className="space-y-3">
            <h4 className="font-serif font-bold text-sm text-maroon dark:text-amber-300 flex items-center gap-1.5">
              <Compass className="w-4 h-4" /> लाइव उपकरण एवं मानचित्र
            </h4>
            <ul className="space-y-2 text-xs text-stone-700 dark:text-stone-300">
              <li>
                <button type="button" onClick={onOpenPanchang} className="inline-flex items-center gap-1.5 hover:text-maroon dark:hover:text-amber-300 transition">
                  <Calendar className="w-3.5 h-3.5 opacity-75" /> दैनिक पंचांग एवं मुहूर्त
                </button>
              </li>
              <li>
                <button type="button" onClick={onOpenKundali} className="inline-flex items-center gap-1.5 hover:text-maroon dark:hover:text-amber-300 transition">
                  <Sparkles className="w-3.5 h-3.5 opacity-75" /> वैदिक जन्म कुंडली व मिलान
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onOpenExplore('map')} className="hover:text-maroon dark:hover:text-amber-300 transition">
                  भारत तीर्थ मानचित्र (भाग 14)
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onOpenExplore('cosmos')} className="hover:text-maroon dark:hover:text-amber-300 transition">
                  युग एवं कल्प काल-मापक (भाग 13)
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onOpenExplore('lineage')} className="hover:text-maroon dark:hover:text-amber-300 transition">
                  वंशावली वृक्ष (भाग 8)
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onOpenExplore('graph')} className="hover:text-maroon dark:hover:text-amber-300 transition">
                  2D ज्ञान मानचित्र
                </button>
              </li>
            </ul>
          </div>

          {/* Part 15 Archive & Research Standards */}
          <div className="space-y-3">
            <h4 className="font-serif font-bold text-sm text-maroon dark:text-amber-300 flex items-center gap-1.5">
              <FileText className="w-4 h-4" /> अभिलेखागार एवं शोध नीति
            </h4>
            <ul className="space-y-2 text-xs text-stone-700 dark:text-stone-300">
              <li>
                <button type="button" onClick={() => onSelect('15-1')} className="inline-flex items-center gap-1.5 hover:text-maroon dark:hover:text-amber-300 transition">
                  <ScrollText className="w-3.5 h-3.5 opacity-75" /> 15.1 पांडुलिपि संग्रह
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onSelect('15-2')} className="inline-flex items-center gap-1.5 hover:text-maroon dark:hover:text-amber-300 transition">
                  <ShieldCheck className="w-3.5 h-3.5 opacity-75" /> 15.2 शोध एवं प्रमाण नीति
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onSelect('15-3')} className="inline-flex items-center gap-1.5 hover:text-maroon dark:hover:text-amber-300 transition">
                  <Library className="w-3.5 h-3.5 opacity-75" /> 15.3 डिजिटल ग्रंथालय
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onSelect('15-4')} className="hover:text-maroon dark:hover:text-amber-300 transition">
                  15.4 शिलालेख एवं ताम्रपत्र
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onSelect('15-5')} className="inline-flex items-center gap-1.5 hover:text-maroon dark:hover:text-amber-300 transition">
                  <Microscope className="w-3.5 h-3.5 opacity-75" /> 15.5 तुलनात्मक शोध-पद्धति
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-5 border-t border-stone-200/90 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-[11px] text-stone-500 dark:text-stone-400">
          <span>© {year} सनातन ज्ञान कोष • शैक्षणिक एवं संदर्भ उपयोग हेतु</span>
          <span>
            15 भाग • 190 अध्याय • ऑफ़लाइन-सक्षम PWA • पूर्णतः विज्ञापन-मुक्त
          </span>
        </div>
      </div>
    </footer>
  );
}

export default Footer;