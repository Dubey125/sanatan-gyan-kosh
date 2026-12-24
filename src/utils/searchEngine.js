// src/utils/searchEngine.js
import { CURRICULUM } from '../data/curriculum';
import { hasDevanagari, toPhoneticHinglish } from './transliterate';

let preparedIndex = null;
let loadPromise = null;

function buildFallbackEntries() {
  const entries = [];
  for (const part of CURRICULUM || []) {
    for (const sub of part.subparts || []) {
      const kw = Array.isArray(sub.keywords)
        ? sub.keywords.join(' ')
        : String(sub.keywords || '');
      const rawText = `${sub.code} ${sub.titleHi} ${part.titleHi} ${part.titleEn || ''} ${kw}`;
      entries.push({
        key: `art:${sub.id}`,
        matchType: 'article',
        id: sub.id,
        hash: '',
        code: sub.code,
        partNumber: part.number,
        partTitle: part.titleHi,
        title: sub.titleHi,
        subtitle: `भाग ${part.number}: ${part.titleHi}`,
        snippet: '',
        rawLower: rawText.toLowerCase(),
        titleLower: String(sub.titleHi || '').toLowerCase(),
        phoneticTitle: toPhoneticHinglish(sub.titleHi),
        phoneticBody: toPhoneticHinglish(rawText),
      });
    }
  }
  return entries;
}

function hydrateIndex(data) {
  const entries = [];

  for (const art of data.articles || []) {
    const artRaw = `${art.c} ${art.t} ${art.st} ${art.pt} ${art.kw || ''}`;
    entries.push({
      key: `art:${art.id}`,
      matchType: 'article',
      id: art.id,
      hash: '',
      code: art.c,
      partNumber: art.p,
      partTitle: art.pt,
      title: art.t,
      subtitle: art.st,
      snippet: art.st,
      rawLower: artRaw.toLowerCase(),
      titleLower: art.t.toLowerCase(),
      phoneticTitle: toPhoneticHinglish(`${art.t} ${art.kw || ''}`),
      phoneticBody: toPhoneticHinglish(artRaw),
    });

    // Featured Shloka entry
    if (art.sh && art.sh[0]) {
      const [sanskrit, meaning, source] = art.sh;
      const shRaw = `${sanskrit} ${meaning} ${source} ${art.t}`;
      entries.push({
        key: `sh:${art.id}`,
        matchType: 'shloka',
        id: art.id,
        hash: '',
        code: art.c,
        partNumber: art.p,
        partTitle: art.pt,
        title: sanskrit.split('\n')[0],
        subtitle: `${source || art.t}`,
        snippet: meaning || sanskrit,
        rawLower: shRaw.toLowerCase(),
        titleLower: sanskrit.toLowerCase(),
        phoneticTitle: toPhoneticHinglish(`${sanskrit} ${source}`),
        phoneticBody: toPhoneticHinglish(shRaw),
      });
    }

    // Glossary / KeyTerm entries
    for (let gIdx = 0; gIdx < (art.gl || []).length; gIdx++) {
      const [term, meaning] = art.gl[gIdx];
      const gRaw = `${term} ${meaning} ${art.t}`;
      entries.push({
        key: `gl:${art.id}:${gIdx}`,
        matchType: 'glossary',
        id: art.id,
        hash: '',
        code: art.c,
        partNumber: art.p,
        partTitle: art.pt,
        title: term,
        subtitle: `${art.c} ${art.t}`,
        snippet: meaning,
        rawLower: gRaw.toLowerCase(),
        titleLower: term.toLowerCase(),
        phoneticTitle: toPhoneticHinglish(term),
        phoneticBody: toPhoneticHinglish(gRaw),
      });
    }

    // Section entries (deep-linkable via #secId)
    for (let sIdx = 0; sIdx < (art.sc || []).length; sIdx++) {
      const [secId, heading, body] = art.sc[sIdx];
      const secRaw = `${heading} ${body} ${art.t}`;
      entries.push({
        key: `sec:${art.id}:${secId}:${sIdx}`,
        matchType: 'section',
        id: art.id,
        hash: secId,
        code: art.c,
        partNumber: art.p,
        partTitle: art.pt,
        title: heading || art.t,
        subtitle: `${art.c} ${art.t}`,
        snippet: body,
        rawLower: secRaw.toLowerCase(),
        titleLower: (heading || '').toLowerCase(),
        phoneticTitle: toPhoneticHinglish(heading),
        phoneticBody: toPhoneticHinglish(`${heading} ${body}`),
      });
    }
  }

  return entries;
}

export async function ensureSearchIndex() {
  if (preparedIndex) return preparedIndex;
  if (!loadPromise) {
    loadPromise = fetch('/search-index.json')
      .then((res) => {
        if (!res.ok) throw new Error('search-index.json not found');
        return res.json();
      })
      .then((json) => {
        preparedIndex = hydrateIndex(json);
        return preparedIndex;
      })
      .catch(() => {
        preparedIndex = buildFallbackEntries();
        return preparedIndex;
      });
  }
  return loadPromise;
}

function buildExcerpt(text, rawToken) {
  const str = String(text || '');
  if (!str) return '';
  if (str.length <= 155) return str;
  const idx = rawToken ? str.toLowerCase().indexOf(rawToken.toLowerCase()) : -1;
  if (idx === -1) return `${str.slice(0, 150)}…`;
  const start = Math.max(0, idx - 45);
  const end = Math.min(str.length, idx + 110);
  return `${start > 0 ? '…' : ''}${str.slice(start, end).trim()}${end < str.length ? '…' : ''}`;
}

function escapeRegex(str) {
  return String(str || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function searchEntries(
  entries,
  query,
  { partFilter = 'all', typeFilter = 'all', limit = 24 } = {}
) {
  const trimmed = String(query || '').trim();
  if (!trimmed || !entries?.length) return [];

  const qLower = trimmed.toLowerCase();
  const qPhonetic = toPhoneticHinglish(trimmed);
  const rawTokens = qLower.split(/\s+/).filter(Boolean);
  const phoneticTokens = qPhonetic.split(/\s+/).filter(Boolean);
  const codeLike = trimmed.replace('-', '.');

  const wholeWordPhoneticRe =
    qPhonetic.length >= 2 ? new RegExp(`\\b${escapeRegex(qPhonetic)}\\b`) : null;
  const prefixWordPhoneticRe =
    qPhonetic.length >= 2 ? new RegExp(`\\b${escapeRegex(qPhonetic)}`) : null;

  const scored = [];

  for (const entry of entries) {
    if (partFilter !== 'all' && entry.partNumber !== Number(partFilter)) continue;
    if (typeFilter !== 'all' && entry.matchType !== typeFilter) continue;

    let score = 0;

    // 1. Exact chapter code match (e.g., "12.1", "6-6")
    if (entry.matchType === 'article' && (entry.code === codeLike || entry.id === qLower)) {
      score += 160;
    }

    // 2. Direct substring match (Devanagari or English)
    if (entry.titleLower.includes(qLower)) {
      score += entry.matchType === 'article' ? 110 : entry.matchType === 'glossary' ? 95 : 80;
    } else if (entry.rawLower.includes(qLower)) {
      score += entry.matchType === 'article' ? 58 : 38;
    }

    // 3. Phonetic Hinglish match — prioritize whole-word & prefix matches over mid-word substrings
    if (qPhonetic.length >= 2) {
      if (wholeWordPhoneticRe.test(entry.phoneticTitle)) {
        score += entry.matchType === 'article' ? 105 : entry.matchType === 'glossary' ? 90 : 75;
      } else if (prefixWordPhoneticRe.test(entry.phoneticTitle)) {
        score += entry.matchType === 'article' ? 80 : entry.matchType === 'glossary' ? 70 : 58;
      } else if (entry.phoneticTitle.includes(qPhonetic)) {
        // Mid-word match (e.g. "git" inside "sangit") gets much lower score
        score += 24;
      } else if (wholeWordPhoneticRe.test(entry.phoneticBody)) {
        score += entry.matchType === 'article' ? 52 : 34;
      } else if (entry.phoneticBody.includes(qPhonetic)) {
        score += 14;
      }
    }

    // 4. Multi-token AND match (e.g., "bhagavad gita", "ekadashi vrat")
    if (score === 0 && rawTokens.length > 1) {
      const allRaw = rawTokens.every((tok) => entry.rawLower.includes(tok));
      const allPhon =
        !allRaw &&
        phoneticTokens.length > 0 &&
        phoneticTokens.every((tok) => entry.phoneticBody.includes(tok));

      if (allRaw) {
        score += entry.matchType === 'article' ? 46 : 30;
      } else if (allPhon) {
        score += entry.matchType === 'article' ? 38 : 24;
      }
    }

    if (score > 0) {
      if (entry.matchType === 'article') score += 8;
      else if (entry.matchType === 'glossary') score += 5;
      else if (entry.matchType === 'shloka') score += 3;

      scored.push({
        ...entry,
        score,
        excerpt: buildExcerpt(entry.snippet, rawTokens[0]),
      });
    }
  }

  scored.sort((a, b) => b.score - a.score || a.partNumber - b.partNumber);
  return scored.slice(0, limit);
}