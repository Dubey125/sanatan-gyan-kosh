// src/components/visuals/VanshavaliTree.jsx
import React, { useState } from 'react';
import { GitBranch, ArrowRight, ChevronRight } from 'lucide-react';

const LINEAGES = {
  surya: {
    id: 'surya',
    label: 'सूर्यवंश (इक्ष्वाकु वंश)',
    articleId: '8-1',
    subtitle: 'विवस्वान् (सूर्य) → वैवस्वत मनु → इक्ष्वाकु → रघु → दशरथ → श्रीराम',
    nodes: [
      { id: 'vivasvan', name: 'विवस्वान् (सूर्यदेव)', era: 'आदि मूल', desc: 'सूर्यवंश के आदि प्रवर्तक; इनके पुत्र वैवस्वत मनु वर्तमान 7वें मन्वंतर के अधिष्ठाता हैं।', articleId: '8-1' },
      { id: 'manu', name: 'वैवस्वत मनु', era: 'वर्तमान मन्वंतर', desc: 'मानव परंपरा और राजधर्म के आदि प्रणेता; इनके ज्येष्ठ पुत्र इक्ष्वाकु अयोध्या के प्रथम सम्राट हुए।', articleId: '8-8' },
      { id: 'ikshvaku', name: 'महाराज इक्ष्वाकु', era: 'अयोध्या स्थापना', desc: 'कोसल राज्य व अयोध्या की स्थापना; इसी वंश में मांधाता, हरिश्चंद्र, सगर और भगीरथ हुए।', articleId: '8-1' },
      { id: 'bhagiratha', name: 'महाराज भगीरथ', era: 'गंगावतरण', desc: 'कठोर तपस्या से दिव्य गंगा को पृथ्वी पर लाने वाले आदर्श सूर्यवंशी सम्राट।', articleId: '8-5' },
      { id: 'raghu', name: 'महाराज रघु', era: 'रघुवंश प्रवर्तक', desc: 'अत्यंत पराक्रमी व दानवीर सम्राट जिनके नाम से सूर्यवंश “रघुवंश” कहलाया।', articleId: '5-1' },
      { id: 'dasharatha', name: 'महाराज दशरथ', era: 'त्रेतायुग', desc: 'अज के पुत्र तथा श्रीराम, भरत, लक्ष्मण और शत्रुघ्न के पिता।', articleId: '5-1' },
      { id: 'shriram', name: 'प्रभु श्रीराम (एवं लव-कुश)', era: 'मर्यादा पुरुषोत्तम', desc: 'विष्णु के सप्तम अवतार; धर्म, सत्य और आदर्श राज्य (रामराज्य) के प्रतीक।', articleId: '5-1' },
    ],
  },
  kuru: {
    id: 'kuru',
    label: 'चंद्रवंश एवं कुरुवंश',
    articleId: '8-7',
    subtitle: 'अत्रि → सोम (चंद्र) → पुरुरवा → पुरु → भरत → कुरु → शांतनु → पांडव-कौरव',
    nodes: [
      { id: 'soma', name: 'सोम (चंद्रदेव) एवं बुध', era: 'आदि मूल', desc: 'महर्षि अत्रि के पुत्र चंद्र से चंद्रवंश (ऐल वंश) का प्रारंभ; बुध व इला से पुरुरवा हुए।', articleId: '8-1' },
      { id: 'yayati', name: 'महाराज ययाति', era: 'वंश विभाजन', desc: 'नहुष के पुत्र; इनके पाँच पुत्रों से यदुवंश (यदु) और पुरुवंश (पुरु) जैसी महाशाखाएँ चलीं।', articleId: '8-7' },
      { id: 'bharata', name: 'सम्राट भरत', era: 'भारतवर्ष नामकरण', desc: 'दुष्यंत और शकुंतला के तेजस्वी चक्रवर्ती पुत्र जिनके नाम पर भारतवर्ष प्रसिद्ध हुआ।', articleId: '8-7' },
      { id: 'kuru', name: 'महाराज कुरु', era: 'कुरुक्षेत्र स्थापना', desc: 'धर्म-क्षेत्र कुरुक्षेत्र में तप करने वाले सम्राट जिनसे वंश “कुरुवंश” कहलाया।', articleId: '8-7' },
      { id: 'shantanu', name: 'महाराज शांतनु एवं भीष्म', era: 'द्वापरयुग', desc: 'गंगापुत्र देवव्रत (भीष्म) व सत्यवती के पुत्र विचित्रवीर्य से धृतराष्ट्र व पांडु हुए।', articleId: '6-3' },
      { id: 'pandava', name: 'पांडव एवं कौरव', era: 'महाभारत काल', desc: 'युधिष्ठिर, भीम, अर्जुन, नकुल, सहदेव तथा धृतराष्ट्र के पुत्र — कुरुक्षेत्र युद्ध के केंद्र।', articleId: '6-4' },
      { id: 'parikshit', name: 'महाराज परीक्षित एवं जनमेजय', era: 'कलियुग आरंभ', desc: 'अभिमन्यु के पुत्र परीक्षित को शुकदेव जी ने श्रीमद्भागवत सुनाई; जनमेजय के सत्र में महाभारत का वाचन हुआ।', articleId: '8-7' },
    ],
  },
  yadu: {
    id: 'yadu',
    label: 'यदुवंश एवं वृष्णिवंश',
    articleId: '8-6',
    subtitle: 'ययाति → यदु → वृष्णि → शूरसेन → वसुदेव → श्रीकृष्ण व बलराम',
    nodes: [
      { id: 'yadu', name: 'महाराज यदु', era: 'यदुवंश मूल', desc: 'ययाति और देवयानी के ज्येष्ठ पुत्र, जिनसे संपूर्ण यदुवंश (यादव परंपरा) प्रवाहित हुई।', articleId: '8-6' },
      { id: 'vrishni', name: 'वृष्णि एवं अंधक शाखा', era: 'गणराज्य परंपरा', desc: 'यदुवंश की प्रमुख शाखाएँ जिन्होंने मथुरा और द्वारका में सुसंगठित संघ-व्यवस्था चलाई।', articleId: '8-6' },
      { id: 'shurasena', name: 'महाराज शूरसेन', era: 'मथुरा क्षेत्र', desc: 'वसुदेव और कुंती (पृथा) के पिता — यदुवंश व पांडवों के बीच मातृ-संबंध के सेतु।', articleId: '8-6' },
      { id: 'vasudeva', name: 'वसुदेव एवं देवकी', era: 'द्वापरयुग', desc: 'भगवान श्रीकृष्ण एवं बलराम (रोहिणी पुत्र) के माता-पिता।', articleId: '8-6' },
      { id: 'krishna', name: 'योगेश्वर श्रीकृष्ण एवं द्वारका', era: 'गीता प्रणेता', desc: 'विष्णु के अष्टम अवतार, श्रीमद्भगवद्गीता के उपदेशक तथा द्वारका के संस्थापक।', articleId: '6-6' },
    ],
  },
  saptarishi: {
    id: 'saptarishi',
    label: 'सप्तर्षि परंपरा (वैवस्वत मन्वंतर)',
    articleId: '8-2',
    subtitle: 'वेद-मंत्रद्रष्टा और गोत्र-प्रवर्तक सात महान ऋषि',
    nodes: [
      { id: 'kashyapa', name: 'महर्षि कश्यप', era: 'प्रजापति', desc: 'देव, दैत्य, आदित्य, नाग और विविध प्राणियों के मूल पिता व अनेक वैदिक सूक्तों के द्रष्टा।', articleId: '8-2' },
      { id: 'atri', name: 'महर्षि अत्रि', era: 'ऋग्वेद मंडल 5', desc: 'माता अनुसूया के पति और ऋग्वेद के पंचम मंडल के मुख्य मंत्रद्रष्टा ऋषि।', articleId: '8-2' },
      { id: 'vasishtha', name: 'ब्रह्मर्षि वशिष्ठ', era: 'ऋग्वेद मंडल 7', desc: 'सूर्यवंश के कुलगुरु, योग-वशिष्ठ परंपरा तथा ऋग्वेद के सप्तम मंडल के द्रष्टा।', articleId: '8-2' },
      { id: 'vishwamitra', name: 'ब्रह्मर्षि विश्वामित्र', era: 'गायत्री मंत्र द्रष्टा', desc: 'क्षत्रिय राजर्षि से तप द्वारा ब्रह्मर्षि बने; ऋग्वेद के तृतीय मंडल व गायत्री मंत्र के द्रष्टा।', articleId: '2-1' },
      { id: 'gautama', name: 'महर्षि गौतम', era: 'न्याय व धर्मसूत्र', desc: 'वैदिक ऋषि परंपरा एवं गौतम धर्मसूत्र से संबद्ध महान तपस्वी।', articleId: '8-2' },
      { id: 'jamadagni', name: 'महर्षि जमदग्नि', era: 'भृगुवंश', desc: 'भृगुकुल के महान तपस्वी और भगवान परशुराम के पिता।', articleId: '8-2' },
      { id: 'bharadwaja', name: 'महर्षि भारद्वाज', era: 'ऋग्वेद मंडल 6', desc: 'ऋग्वेद के षष्ठ मंडल के द्रष्टा और आयुर्वेद व प्रयाग आश्रम परंपरा के प्रमुख आचार्य।', articleId: '8-2' },
    ],
  },
};

export function VanshavaliTree({ onSelectArticle }) {
  const [activeBranchKey, setActiveBranchKey] = useState('surya');
  const branch = LINEAGES[activeBranchKey];
  const [selectedNodeId, setSelectedNodeId] = useState(branch.nodes[0].id);

  const activeNode =
    branch.nodes.find((n) => n.id === selectedNodeId) || branch.nodes[0];

  const handleBranchSwitch = (key) => {
    setActiveBranchKey(key);
    setSelectedNodeId(LINEAGES[key].nodes[0].id);
  };

  return (
    <section className="rounded-2xl border border-stone-200 dark:border-slatebg-border bg-white dark:bg-slatebg-card p-5 sm:p-6 space-y-5">
      <div>
        <div className="text-[11px] font-bold uppercase tracking-wider text-maroon dark:text-amber-400 flex items-center gap-1.5">
          <GitBranch className="w-3.5 h-3.5" />
          इंटरैक्टिव वंशावली वृक्ष (भाग 8)
        </div>
        <h3 className="font-serif font-bold text-xl text-ink dark:text-stone-100 mt-0.5">
          पौराणिक एवं महाकाव्य वंश परंपरा — सूर्यवंश, चंद्रवंश, यदुवंश व सप्तर्षि
        </h3>
      </div>

      {/* Lineage Selector Tabs */}
      <div className="flex flex-wrap gap-1.5">
        {Object.values(LINEAGES).map((b) => (
          <button
            key={b.id}
            type="button"
            onClick={() => handleBranchSwitch(b.id)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
              activeBranchKey === b.id
                ? 'bg-maroon text-amber-50 dark:bg-amber-500 dark:text-slate-950'
                : 'bg-parchment/70 dark:bg-slate-800 text-stone-700 dark:text-stone-300 hover:bg-stone-200/70 dark:hover:bg-slate-700'
            }`}
          >
            {b.label}
          </button>
        ))}
      </div>

      <p className="text-xs text-stone-500 dark:text-stone-400">{branch.subtitle}</p>

      {/* Interactive Horizontal/Vertical Chain */}
      <div className="flex flex-wrap items-center gap-2">
        {branch.nodes.map((node, idx) => {
          const isSelected = activeNode.id === node.id;
          return (
            <React.Fragment key={node.id}>
              <button
                type="button"
                onClick={() => setSelectedNodeId(node.id)}
                className={`px-3.5 py-2 rounded-xl border text-left transition ${
                  isSelected
                    ? 'bg-maroon text-amber-50 border-maroon dark:bg-amber-500 dark:text-slate-950 dark:border-amber-500 shadow-sm'
                    : 'bg-parchment/60 dark:bg-slate-900/60 border-stone-200 dark:border-slate-700 text-ink dark:text-stone-200 hover:border-maroon dark:hover:border-amber-500'
                }`}
              >
                <div className="text-xs font-bold">{node.name}</div>
                <div
                  className={`text-[10px] ${
                    isSelected ? 'opacity-85' : 'text-stone-500 dark:text-stone-400'
                  }`}
                >
                  {node.era}
                </div>
              </button>
              {idx < branch.nodes.length - 1 && (
                <ChevronRight className="w-4 h-4 text-stone-400 shrink-0" />
              )}
            </React.Fragment>
          );
        })}
      </div>

      {/* Selected Node Detail Card */}
      <div className="rounded-2xl bg-parchment/75 dark:bg-amber-950/20 border-l-4 border-maroon dark:border-amber-500 p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1 max-w-2xl">
          <div className="text-xs font-bold uppercase tracking-wider text-maroon dark:text-amber-400">
            {branch.label} • {activeNode.era}
          </div>
          <h4 className="font-serif font-bold text-lg text-ink dark:text-stone-100">
            {activeNode.name}
          </h4>
          <p className="text-sm text-stone-800 dark:text-stone-200 leading-relaxed">
            {activeNode.desc}
          </p>
        </div>
        {onSelectArticle && (
          <button
            type="button"
            onClick={() => onSelectArticle(activeNode.articleId)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-maroon text-amber-50 text-xs font-semibold hover:bg-maroon-dark transition shrink-0"
          >
            पूर्ण अध्याय पढ़ें <ArrowRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </section>
  );
}