// scripts/build-search-index.mjs
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const root = process.cwd();

function cleanText(str, maxLen = 0) {
  const s = String(str || '')
    .replace(/\s+/g, ' ')
    .trim();
  if (maxLen > 0 && s.length > maxLen) {
    return s.slice(0, maxLen).trim();
  }
  return s;
}

async function importModule(relPath) {
  const abs = path.join(root, relPath);
  return import(pathToFileURL(abs).href);
}

async function main() {
  const { CURRICULUM } = await importModule('src/data/curriculum.js');

  // Map curriculum metadata by article ID
  const currMeta = new Map();
  for (const part of CURRICULUM || []) {
    for (const sub of part.subparts || []) {
      currMeta.set(sub.id, {
        partNumber: part.number,
        partTitle: part.titleHi || '',
        partTitleEn: part.titleEn || '',
        code: sub.code || '',
        titleHi: sub.titleHi || '',
        keywords: Array.isArray(sub.keywords)
          ? sub.keywords.join(' ')
          : String(sub.keywords || ''),
      });
    }
  }

  const articles = [];
  let totalSections = 0;
  let totalGlossary = 0;

  for (let partNum = 1; partNum <= 15; partNum++) {
    const mod = await importModule(`src/data/part${partNum}Content.js`);
    const partObj = mod[`PART_${partNum}_CONTENT`] || {};

    for (const [id, art] of Object.entries(partObj)) {
      if (!art || typeof art !== 'object') continue;
      const meta = currMeta.get(id) || {};

      const badgesText = Array.isArray(art.badges) ? art.badges.join(' ') : '';
      const keywords = cleanText(
        [meta.keywords, meta.partTitleEn, badgesText].filter(Boolean).join(' '),
        420
      );

      // Extract deduplicated glossary + section keyTerms
      const glMap = new Map();
      for (const g of art.glossary || []) {
        if (g?.term && g?.meaning) {
          glMap.set(cleanText(g.term, 80), cleanText(g.meaning, 180));
        }
      }

      const sections = [];
      for (let idx = 0; idx < (art.sections || []).length; idx++) {
        const sec = art.sections[idx];
        if (!sec) continue;
        const secId = sec.id || `section-${idx}`;
        const heading = cleanText(sec.heading, 180);

        // Collect keyTerms from inside sections too
        for (const kt of sec.keyTerms || []) {
          if (kt?.term && kt?.meaning && !glMap.has(cleanText(kt.term, 80))) {
            glMap.set(cleanText(kt.term, 80), cleanText(kt.meaning, 180));
          }
        }

        // Build rich searchable snippet text for this section
        const parts = [];
        if (sec.paragraphs?.length) parts.push(sec.paragraphs.join(' '));
        if (sec.formula) {
          parts.push(
            typeof sec.formula === 'string'
              ? sec.formula
              : `${sec.formula.label || ''} ${sec.formula.expression || ''}`
          );
        }
        if (sec.paragraphs2?.length) parts.push(sec.paragraphs2.join(' '));
        if (sec.paragraphsAfterTable?.length) {
          parts.push(sec.paragraphsAfterTable.join(' '));
        }
        if (sec.subsections?.length) {
          for (const sub of sec.subsections) {
            if (sub?.heading) parts.push(sub.heading);
            if (sub?.description) parts.push(sub.description);
            if (sub?.shloka?.sanskrit) parts.push(sub.shloka.sanskrit);
          }
        }
        if (sec.table?.rows?.length) {
          const col0 = sec.table.rows
            .slice(0, 10)
            .map((r) => (Array.isArray(r) ? r[0] : ''))
            .filter(Boolean)
            .join(' • ');
          if (col0) parts.push(col0);
        }
        if (sec.points?.length) parts.push(sec.points.join(' '));

        const body = cleanText(parts.join(' '), 440);
        if (heading || body) {
          sections.push([secId, heading, body]);
          totalSections++;
        }
      }

      const glossary = Array.from(glMap.entries()).slice(0, 25);
      totalGlossary += glossary.length;

      const shloka = art.shloka?.sanskrit
        ? [
            cleanText(art.shloka.sanskrit, 220),
            cleanText(art.shloka.meaning, 200),
            cleanText(art.shloka.source, 100),
          ]
        : null;

      articles.push({
        id,
        c: art.code || meta.code || id.replace('-', '.'),
        p: art.partNumber || meta.partNumber || partNum,
        pt: cleanText(art.partTitle || meta.partTitle, 100),
        t: cleanText(art.title || meta.titleHi, 180),
        st: cleanText(art.subtitle, 220),
        kw: keywords,
        ...(shloka ? { sh: shloka } : {}),
        ...(glossary.length ? { gl: glossary } : {}),
        sc: sections,
      });
    }
  }

  const outPath = path.join(root, 'public', 'search-index.json');
  const payload = JSON.stringify({ v: 1, articles });
  fs.writeFileSync(outPath, payload, 'utf8');

  const sizeKB = (Buffer.byteLength(payload, 'utf8') / 1024).toFixed(1);
  console.log(
    `✓ Built public/search-index.json (${sizeKB} KB): ${articles.length} articles, ${totalSections} sections, ${totalGlossary} glossary terms.`
  );
}

main().catch((err) => {
  console.error('✗ Failed to build search index:', err);
  process.exit(1);
});