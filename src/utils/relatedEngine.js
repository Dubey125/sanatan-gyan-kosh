// src/utils/relatedEngine.js
import { CURRICULUM } from '../data/curriculum';

const FLAT_META = (CURRICULUM || []).flatMap((part) =>
  (part.subparts || []).map((sub) => {
    const kwText = Array.isArray(sub.keywords)
      ? sub.keywords.join(' ')
      : String(sub.keywords || '');
    const tokens = new Set(
      `${sub.titleHi || ''} ${kwText} ${part.titleEn || ''}`
        .toLowerCase()
        .split(/[\s,।—–\-/]+/)
        .filter((w) => w.length >= 3)
    );
    return {
      id: sub.id,
      code: sub.code,
      partNumber: part.number,
      partTitle: part.titleHi,
      titleHi: sub.titleHi,
      tokens,
    };
  })
);

// Curated thematic bridges between parts when keyword overlap is small
const PART_BRIDGES = {
  1: [2, 3, 6, 11],
  2: [3, 1, 11, 13],
  3: [2, 6, 1, 13],
  4: [7, 9, 13, 14],
  5: [6, 7, 8, 9],
  6: [5, 3, 8, 1],
  7: [4, 9, 10, 14],
  8: [5, 6, 9, 4],
  9: [7, 4, 5, 6],
  10: [11, 12, 7, 14],
  11: [10, 2, 12, 1],
  12: [13, 10, 11, 2],
  13: [12, 3, 4, 2],
  14: [7, 10, 4, 15],
  15: [2, 4, 14, 12],
};

export function getAutoRelatedTopics(articleId, limit = 4) {
  const current = FLAT_META.find((m) => m.id === articleId);
  if (!current) return [];

  const preferredParts = PART_BRIDGES[current.partNumber] || [];

  const scored = [];
  for (const candidate of FLAT_META) {
    if (candidate.id === current.id) continue;

    let overlap = 0;
    for (const tok of current.tokens) {
      if (candidate.tokens.has(tok)) overlap++;
    }

    const isCrossPart = candidate.partNumber !== current.partNumber;
    const bridgeBonus = preferredParts.includes(candidate.partNumber) ? 2 : 0;
    const score = overlap * 5 + (isCrossPart ? 3 : 0) + bridgeBonus;

    if (score >= 5) {
      scored.push({
        targetId: candidate.id,
        code: candidate.code,
        title: candidate.titleHi,
        relation: isCrossPart
          ? `अंतर-ग्रंथ संबंध • भाग ${candidate.partNumber}: ${candidate.partTitle}`
          : `इसी भाग का पूरक अध्याय (भाग ${candidate.partNumber})`,
        score,
      });
    }
  }

  scored.sort((a, b) => b.score - a.score);

  // Diversify so at most 2 suggestions come from the same part
  const picked = [];
  const partCounts = {};
  for (const item of scored) {
    const pNum = item.targetId.split('-')[0];
    if ((partCounts[pNum] || 0) >= 2) continue;
    partCounts[pNum] = (partCounts[pNum] || 0) + 1;
    picked.push(item);
    if (picked.length >= limit) break;
  }

  return picked;
}