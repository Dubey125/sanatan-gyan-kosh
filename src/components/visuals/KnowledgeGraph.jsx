// src/components/visuals/KnowledgeGraph.jsx
import React, { useState, useMemo } from 'react';
import { Network, ArrowRight, RotateCcw } from 'lucide-react';

const NODES = [
  { id: 'dharma', label: 'सनातन धर्म', group: 'core', x: 320, y: 210, articleId: '1-1', desc: 'ऋत, पुरुषार्थ, कर्म और मोक्ष पर आधारित शाश्वत जीवन-दर्शन।' },
  { id: 'veda', label: 'चार वेद (श्रुति)', group: 'scripture', x: 170, y: 95, articleId: '2-1', desc: 'ऋग्वेद, यजुर्वेद, सामवेद एवं अथर्ववेद — सनातन ज्ञान का मूल स्रोत।' },
  { id: 'upanishad', label: 'उपनिषद व वेदांत', group: 'darshana', x: 320, y: 65, articleId: '3-1', desc: 'ब्रह्म, आत्मा और महावाक्यों का सर्वोच्च दार्शनिक चिंतन।' },
  { id: 'shaddarshana', label: 'षड्दर्शन', group: 'darshana', x: 485, y: 90, articleId: '3-2', desc: 'सांख्य, योग, न्याय, वैशेषिक, पूर्व मीमांसा और वेदांत।' },
  { id: 'purana', label: '18 महापुराण', group: 'scripture', x: 115, y: 215, articleId: '4-1', desc: 'सृष्टि, मन्वंतर, देव-कथाएँ, वंश और तीर्थ परंपरा का विशाल कोष।' },
  { id: 'ramayana', label: 'रामायण', group: 'itihasa', x: 170, y: 335, articleId: '5-1', desc: 'आदिकाव्य वाल्मीकि रामायण, रामचरितमानस एवं आदर्श मर्यादा।' },
  { id: 'mahabharata', label: 'महाभारत व गीता', group: 'itihasa', x: 320, y: 360, articleId: '6-6', desc: 'धर्म, कर्मयोग, भक्तियोग और ज्ञानयोग का महाग्रंथ।' },
  { id: 'devata', label: 'त्रिदेव एवं अवतार', group: 'culture', x: 495, y: 210, articleId: '7-1', desc: 'एकं सद् विप्रा बहुधा वदन्ति — देवतत्त्व, अवतार और उपासना।' },
  { id: 'panchang', label: 'ज्योतिष व पंचांग', group: 'science', x: 545, y: 325, articleId: '12-1', desc: 'तिथि, वार, नक्षत्र, योग, करण, मुहूर्त और वेदांग ज्योतिष।' },
  { id: 'cosmology', label: 'युग एवं ब्रह्मांड', group: 'science', x: 455, y: 375, articleId: '13-1', desc: 'चतुर्युग, मन्वंतर, कल्प और चौदह लोकों की कालगणना।' },
  { id: 'tirtha', label: 'तीर्थ व मंदिर कला', group: 'culture', x: 95, y: 315, articleId: '14-1', desc: 'चार धाम, 12 ज्योतिर्लिंग, सप्तपुरी और नागर-द्रविड़ स्थापत्य।' },
  { id: 'sanskar', label: 'पूजा, यज्ञ व संस्कार', group: 'culture', x: 550, y: 140, articleId: '11-1', desc: 'षोडश संस्कार, दैनिक उपासना और वैदिक यज्ञ परंपरा।' },
];

const EDGES = [
  ['dharma', 'veda', 'श्रुति आधार'],
  ['dharma', 'upanishad', 'तत्वज्ञान'],
  ['dharma', 'mahabharata', 'धर्म-व्यवहार'],
  ['dharma', 'ramayana', 'आदर्श आचरण'],
  ['dharma', 'devata', 'उपासना तत्व'],
  ['veda', 'upanishad', 'वेदांत शिखर'],
  ['veda', 'sanskar', 'यज्ञ व मंत्र'],
  ['veda', 'purana', 'कथात्मक विस्तार'],
  ['upanishad', 'shaddarshana', 'दार्शनिक शाखाएँ'],
  ['upanishad', 'mahabharata', 'भगवद्गीता सार'],
  ['shaddarshana', 'cosmology', 'सांख्य सृष्टि-तत्त्व'],
  ['purana', 'devata', 'अवतार चरित'],
  ['purana', 'tirtha', 'तीर्थ माहात्म्य'],
  ['purana', 'cosmology', 'कल्प व मन्वंतर'],
  ['ramayana', 'tirtha', 'तीर्थ परिपथ'],
  ['ramayana', 'devata', 'अवतार परंपरा'],
  ['mahabharata', 'devata', 'श्रीकृष्ण उपदेश'],
  ['devata', 'sanskar', 'आगम व पूजा विधि'],
  ['panchang', 'sanskar', 'मुहूर्त व व्रत'],
  ['panchang', 'cosmology', 'कालगणना सूत्र'],
];

const GROUP_COLOR = {
  core: '#7F1D1D',
  scripture: '#B45309',
  darshana: '#4338CA',
  itihasa: '#C2410C',
  culture: '#047857',
  science: '#0369A1',
};

export function KnowledgeGraph({ onSelectArticle }) {
  const [selectedId, setSelectedId] = useState('dharma');

  const activeNode = NODES.find((n) => n.id === selectedId) || NODES[0];

  const connectedInfo = useMemo(() => {
    const neighborIds = new Set([selectedId]);
    const relations = [];
    for (const [a, b, rel] of EDGES) {
      if (a === selectedId) {
        neighborIds.add(b);
        const target = NODES.find((n) => n.id === b);
        if (target) relations.push({ node: target, relation: rel });
      } else if (b === selectedId) {
        neighborIds.add(a);
        const target = NODES.find((n) => n.id === a);
        if (target) relations.push({ node: target, relation: rel });
      }
    }
    return { neighborIds, relations };
  }, [selectedId]);

  return (
    <section className="rounded-2xl border border-stone-200 dark:border-slatebg-border bg-white dark:bg-slatebg-card p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-maroon dark:text-amber-400 flex items-center gap-1.5">
            <Network className="w-3.5 h-3.5" />
            2D इंटरैक्टिव ज्ञान मानचित्र
          </div>
          <h3 className="font-serif font-bold text-xl text-ink dark:text-stone-100 mt-0.5">
            सनातन शास्त्रों, दर्शन और संस्कृति का अंतर्संबंध नेटवर्क
          </h3>
        </div>

        <button
          type="button"
          onClick={() => setSelectedId('dharma')}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-stone-300 dark:border-slate-700 text-xs font-semibold text-stone-600 dark:text-stone-300 hover:border-maroon dark:hover:border-amber-500 transition"
        >
          <RotateCcw className="w-3.5 h-3.5" /> केंद्र रीसेट
        </button>
      </div>

      <div className="grid lg:grid-cols-12 gap-5 items-start">
        {/* Interactive SVG Graph */}
        <div className="lg:col-span-8 rounded-2xl bg-parchment/55 dark:bg-slate-900/75 border border-stone-200 dark:border-slate-800 p-2 overflow-hidden">
          <svg viewBox="0 0 640 430" className="w-full h-auto select-none">
            {/* Edges */}
            {EDGES.map(([aId, bId], idx) => {
              const a = NODES.find((n) => n.id === aId);
              const b = NODES.find((n) => n.id === bId);
              if (!a || !b) return null;
              const isHighlighted = aId === selectedId || bId === selectedId;
              return (
                <line
                  key={idx}
                  x1={a.x}
                  y1={a.y}
                  x2={b.x}
                  y2={b.y}
                  stroke={isHighlighted ? '#B45309' : '#A8A29E'}
                  strokeWidth={isHighlighted ? 2.5 : 1.1}
                  strokeOpacity={isHighlighted ? 0.9 : 0.35}
                />
              );
            })}

            {/* Nodes */}
            {NODES.map((n) => {
              const isSelected = n.id === selectedId;
              const isConnected = connectedInfo.neighborIds.has(n.id);
              const fill = GROUP_COLOR[n.group] || '#7F1D1D';

              return (
                <g
                  key={n.id}
                  onClick={() => setSelectedId(n.id)}
                  className="cursor-pointer transition-opacity"
                  opacity={isConnected ? 1 : 0.32}
                >
                  {isSelected && (
                    <circle cx={n.x} cy={n.y} r="32" fill={fill} opacity="0.18" />
                  )}
                  <circle
                    cx={n.x}
                    cy={n.y}
                    r={isSelected ? 22 : n.group === 'core' ? 20 : 16}
                    fill={fill}
                    stroke="#FFFFFF"
                    strokeWidth={isSelected ? 3 : 2}
                  />
                  <rect
                    x={n.x - 54}
                    y={n.y + 22}
                    width="108"
                    height="20"
                    rx="6"
                    className="fill-white/90 dark:fill-slate-900/90"
                  />
                  <text
                    x={n.x}
                    y={n.y + 36}
                    textAnchor="middle"
                    className={`text-[10.5px] font-bold ${
                      isSelected
                        ? 'fill-maroon dark:fill-amber-300'
                        : 'fill-stone-800 dark:fill-stone-200'
                    }`}
                  >
                    {n.label}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Selected Node Details & Connected Concepts */}
        <div className="lg:col-span-4 space-y-4">
          <div className="rounded-2xl bg-parchment/75 dark:bg-amber-950/20 border-l-4 border-maroon dark:border-amber-500 p-4 space-y-2">
            <h4 className="font-serif font-bold text-lg text-maroon dark:text-amber-300">
              {activeNode.label}
            </h4>
            <p className="text-xs sm:text-sm text-stone-800 dark:text-stone-200 leading-relaxed">
              {activeNode.desc}
            </p>
            {onSelectArticle && (
              <button
                type="button"
                onClick={() => onSelectArticle(activeNode.articleId)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-maroon text-amber-50 text-xs font-semibold hover:bg-maroon-dark transition mt-1"
              >
                संबंधित अध्याय खोलें <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="space-y-2">
            <div className="text-xs font-bold uppercase tracking-wider text-stone-500">
              जुड़े हुए विषय ({connectedInfo.relations.length})
            </div>
            <div className="space-y-1.5">
              {connectedInfo.relations.map(({ node, relation }) => (
                <button
                  key={node.id}
                  type="button"
                  onClick={() => setSelectedId(node.id)}
                  className="w-full px-3 py-2 rounded-xl bg-stone-50 dark:bg-slate-900/60 border border-stone-200 dark:border-slate-800 hover:border-maroon dark:hover:border-amber-500 text-left flex items-center justify-between gap-2 transition"
                >
                  <span className="text-xs font-bold text-ink dark:text-stone-100">
                    {node.label}
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-parchment dark:bg-slate-800 text-maroon dark:text-amber-300 font-medium">
                    {relation}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}