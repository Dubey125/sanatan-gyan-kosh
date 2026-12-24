// src/data/contentRegistry.js
const PART_LOADERS = {
  1: () => import('./part1Content.js').then((m) => m.PART_1_CONTENT),
  2: () => import('./part2Content.js').then((m) => m.PART_2_CONTENT),
  3: () => import('./part3Content.js').then((m) => m.PART_3_CONTENT),
  4: () => import('./part4Content.js').then((m) => m.PART_4_CONTENT),
  5: () => import('./part5Content.js').then((m) => m.PART_5_CONTENT),
  6: () => import('./part6Content.js').then((m) => m.PART_6_CONTENT),
  7: () => import('./part7Content.js').then((m) => m.PART_7_CONTENT),
  8: () => import('./part8Content.js').then((m) => m.PART_8_CONTENT),
  9: () => import('./part9Content.js').then((m) => m.PART_9_CONTENT),
  10: () => import('./part10Content.js').then((m) => m.PART_10_CONTENT),
  11: () => import('./part11Content.js').then((m) => m.PART_11_CONTENT),
  12: () => import('./part12Content.js').then((m) => m.PART_12_CONTENT),
  13: () => import('./part13Content.js').then((m) => m.PART_13_CONTENT),
  14: () => import('./part14Content.js').then((m) => m.PART_14_CONTENT),
  15: () => import('./part15Content.js').then((m) => m.PART_15_CONTENT),
};

const partCache = new Map();
const inFlightRequests = new Map();

export function getPartNumberFromId(articleId) {
  if (!articleId) return null;
  const num = Number(String(articleId).split('-')[0]);
  return Number.isInteger(num) && PART_LOADERS[num] ? num : null;
}

export async function loadPart(partNumber) {
  if (partCache.has(partNumber)) {
    return partCache.get(partNumber);
  }
  const loader = PART_LOADERS[partNumber];
  if (!loader) return null;

  if (!inFlightRequests.has(partNumber)) {
    const promise = loader()
      .then((content) => {
        partCache.set(partNumber, content);
        inFlightRequests.delete(partNumber);
        return content;
      })
      .catch((err) => {
        inFlightRequests.delete(partNumber);
        throw err;
      });
    inFlightRequests.set(partNumber, promise);
  }

  return inFlightRequests.get(partNumber);
}

export async function loadArticleById(articleId) {
  const partNum = getPartNumberFromId(articleId);
  if (!partNum) return null;
  const partContent = await loadPart(partNum);
  return partContent?.[articleId] || null;
}

export function getCachedArticleById(articleId) {
  const partNum = getPartNumberFromId(articleId);
  if (!partNum || !partCache.has(partNum)) return null;
  return partCache.get(partNum)?.[articleId] || null;
}

export function preloadArticlePart(articleId) {
  const partNum = getPartNumberFromId(articleId);
  if (partNum && !partCache.has(partNum)) {
    loadPart(partNum).catch(() => {});
  }
}