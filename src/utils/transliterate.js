// src/utils/transliterate.js

const DEVANAGARI_VOWELS = {
  'अ': 'a', 'आ': 'aa', 'इ': 'i', 'ई': 'ee', 'उ': 'u', 'ऊ': 'oo',
  'ऋ': 'ri', 'ॠ': 'ri', 'ए': 'e', 'ऐ': 'ai', 'ओ': 'o', 'औ': 'au',
  'ऑ': 'o', 'ॲ': 'a',
};

const DEVANAGARI_MATRAS = {
  'ा': 'aa', 'ि': 'i', 'ी': 'ee', 'ु': 'u', 'ू': 'oo',
  'ृ': 'ri', 'ॄ': 'ri', 'े': 'e', 'ै': 'ai', 'ो': 'o', 'ौ': 'au',
  'ॉ': 'o', 'ॅ': 'a',
};

const DEVANAGARI_CONSONANTS = {
  'क': 'k', 'ख': 'kh', 'ग': 'g', 'घ': 'gh', 'ङ': 'n',
  'च': 'ch', 'छ': 'chh', 'ज': 'j', 'झ': 'jh', 'ञ': 'n',
  'ट': 't', 'ठ': 'th', 'ड': 'd', 'ढ': 'dh', 'ण': 'n',
  'त': 't', 'थ': 'th', 'द': 'd', 'ध': 'dh', 'न': 'n',
  'प': 'p', 'फ': 'ph', 'ब': 'b', 'भ': 'bh', 'म': 'm',
  'य': 'y', 'र': 'r', 'ल': 'l', 'ळ': 'l', 'व': 'v',
  'श': 'sh', 'ष': 'sh', 'स': 's', 'ह': 'h',
  'क़': 'k', 'ख़': 'kh', 'ग़': 'g', 'ज़': 'z', 'ड़': 'd', 'ढ़': 'dh', 'फ़': 'f',
};

const DEVANAGARI_DIGITS = {
  '०': '0', '१': '1', '२': '2', '३': '3', '४': '4',
  '५': '5', '६': '6', '७': '7', '८': '8', '९': '9',
};

const HALANT = '्';
const NUKTA = '़';

export function hasDevanagari(str) {
  return /[\u0900-\u097F]/.test(String(str || ''));
}

export function devanagariToRoman(input) {
  const text = String(input || '').normalize('NFC');
  let out = '';

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];

    // Special conjuncts: क्ष, त्र, ज्ञ, श्र
    if (ch === 'क' && text[i + 1] === HALANT && text[i + 2] === 'ष') {
      out += 'ksh';
      i += 2;
      if (text[i + 1] === HALANT) {
        i += 1;
      } else if (DEVANAGARI_MATRAS[text[i + 1]]) {
        out += DEVANAGARI_MATRAS[text[i + 1]];
        i += 1;
      } else {
        out += 'a';
      }
      continue;
    }

    if (ch === 'ज' && text[i + 1] === HALANT && text[i + 2] === 'ञ') {
      out += 'gy';
      i += 2;
      if (text[i + 1] === HALANT) {
        i += 1;
      } else if (DEVANAGARI_MATRAS[text[i + 1]]) {
        out += DEVANAGARI_MATRAS[text[i + 1]];
        i += 1;
      } else {
        out += 'a';
      }
      continue;
    }

    if (DEVANAGARI_CONSONANTS[ch]) {
      let base = DEVANAGARI_CONSONANTS[ch];
      if (text[i + 1] === NUKTA) {
        if (ch === 'फ') base = 'f';
        else if (ch === 'ज') base = 'z';
        i += 1;
      }

      const next = text[i + 1];
      if (next === HALANT) {
        out += base;
        i += 1;
      } else if (DEVANAGARI_MATRAS[next]) {
        out += base + DEVANAGARI_MATRAS[next];
        i += 1;
      } else {
        // Inherent schwa 'a'
        out += base + 'a';
      }
      continue;
    }

    if (DEVANAGARI_VOWELS[ch]) {
      out += DEVANAGARI_VOWELS[ch];
      continue;
    }

    if (ch === 'ं' || ch === 'ँ') {
      out += 'n';
      continue;
    }

    if (ch === 'ः') {
      out += 'h';
      continue;
    }

    if (ch === 'ऽ') {
      out += 'a';
      continue;
    }

    if (DEVANAGARI_DIGITS[ch]) {
      out += DEVANAGARI_DIGITS[ch];
      continue;
    }

    if (ch === '।' || ch === '॥') {
      out += ' ';
      continue;
    }

    out += ch;
  }

  return out;
}

/**
 * Normalizes both Romanized Devanagari and user Hinglish queries into a shared phonetic form
 * e.g. "Geeta" / "Gita" / "गीता" -> "git"
 *      "Jyotirlinga" / "Jyotirling" / "ज्योतिर्लिंग" -> "jyotirling"
 *      "Manvantara" / "Manvantar" / "मन्वंतर" -> "manvantar"
 */
export function toPhoneticHinglish(input) {
  const raw = hasDevanagari(input) ? devanagariToRoman(input) : String(input || '');
  return raw
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // strip IAST diacritics (ā, ī, ū, ś, ṣ, ṛ, ṇ...)
    .replace(/[^a-z0-9.\-\s]/g, ' ')
    .replace(/ee/g, 'i')
    .replace(/oo/g, 'u')
    .replace(/aa/g, 'a')
    .replace(/ph/g, 'f')
    .replace(/w/g, 'v')
    .replace(/jn/g, 'gy')
    .replace(/gn/g, 'gy')
    .replace(/x/g, 'ksh')
    .replace(/z/g, 'j')
    .replace(/sh/g, 's')
    .replace(/([a-z])\1+/g, '$1') // collapse double consonants/vowels (tt -> t)
    .replace(/\b([a-z]{3,})a\b/g, '$1') // drop trailing schwa 'a' (ramayana -> ramayan)
    .replace(/\s+/g, ' ')
    .trim();
}