// scripts/final-audit.mjs
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const root = process.cwd();
const errors = [];
const warnings = [];

function walkFiles(dir, exts = ['.js', '.jsx', '.mjs']) {
  if (!fs.existsSync(dir)) return [];
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (['node_modules', 'dist', '.git'].includes(entry.name)) continue;
      results.push(...walkFiles(full, exts));
    } else if (exts.some((ext) => entry.name.endsWith(ext))) {
      results.push(full);
    }
  }
  return results;
}

function rel(p) {
  return path.relative(root, p).replace(/\\/g, '/');
}

async function main() {
  console.log('=== Sanatan Gyan Kosh — Final Pre-Launch Audit ===\n');

  // 1. Load curriculum.js & validate structure
  const currUrl = pathToFileURL(path.join(root, 'src/data/curriculum.js')).href;
  const { CURRICULUM } = await import(currUrl);

  const validIds = new Set();
  const seenCodes = new Set();
  let partCount = 0;

  for (const part of CURRICULUM || []) {
    partCount++;
    for (const sub of part.subparts || []) {
      if (validIds.has(sub.id)) {
        errors.push(`Duplicate curriculum id: ${sub.id}`);
      }
      if (seenCodes.has(sub.code)) {
        errors.push(`Duplicate curriculum code: ${sub.code}`);
      }
      validIds.add(sub.id);
      seenCodes.add(sub.code);
    }
  }

  console.log(`Curriculum: ${partCount} parts, ${validIds.size} subparts.`);
  const stalePart15 = ['15-6', '15-7', '15-8', '15-9', '15-10', '15-11', '15-12'].filter((id) =>
    validIds.has(id)
  );
  if (stalePart15.length) {
    errors.push(`Curriculum still contains removed Part 15 IDs: ${stalePart15.join(', ')}`);
  }

  // 2. Scan src/ for forbidden storage APIs, leftover firebase imports, & dead internal links
  const srcFiles = walkFiles(path.join(root, 'src'));
  const storageHits = [];
  const deadLinks = [];
  const firebaseHits = [];
  const missingShlokas = [];
  let totalContentKeys = 0;

  for (const file of srcFiles) {
    const r = rel(file);
    const text = fs.readFileSync(file, 'utf8');

    // Strip single-line comments to avoid false positives
    const codeNoComments = text.replace(/\/\/.*$/gm, '');

    if (/\b(localStorage|sessionStorage)\b/.test(codeNoComments)) {
      storageHits.push(r);
    }
    if (/from\s+['"]firebase\//.test(codeNoComments)) {
      firebaseHits.push(r);
    }

    // Check internal article links in components/data/utils (skip content files' own keys)
    const isContentFile = /^src\/data\/part\d+Content\.js$/.test(r);
    if (!isContentFile) {
      const linkRe =
        /(?:onSelect|onSelectArticle)\(\s*['"](\d+-\d+)['"]|articleId\s*:\s*['"](\d+-\d+)['"]|\/gyan\/(\d+-\d+)/g;
      for (const m of codeNoComments.matchAll(linkRe)) {
        const target = m[1] || m[2] || m[3];
        if (target && !validIds.has(target)) {
          deadLinks.push(`${r} -> ${target}`);
        }
      }
    }

    // Check partNContent.js keys vs curriculum
    if (isContentFile) {
      const matches = [...text.matchAll(/^[ \t]*['"](\d+-\d+)['"]\s*:\s*\{/gm)];
      for (let i = 0; i < matches.length; i++) {
        const id = matches[i][1];
        totalContentKeys++;
        if (!validIds.has(id)) {
          errors.push(`Orphan content key in ${r}: ${id} (not in curriculum.js)`);
        }
        const chunkEnd = i + 1 < matches.length ? matches[i + 1].index : text.length;
        const block = text.slice(matches[i].index, chunkEnd);
        if (!/\bshloka\s*:/.test(block)) {
          missingShlokas.push(id);
        }
        for (const rt of block.matchAll(/targetId\s*:\s*['"](\d+-\d+)['"]/g)) {
          if (!validIds.has(rt[1])) {
            deadLinks.push(`${r} (${id} relatedTopics) -> ${rt[1]}`);
          }
        }
      }
    }
  }

  if (storageHits.length) {
    errors.push(`Found localStorage/sessionStorage usage in: ${storageHits.join(', ')}`);
  }
  if (firebaseHits.length) {
    warnings.push(`Unused Firebase imports found in: ${firebaseHits.join(', ')}`);
  }
  if (deadLinks.length) {
    errors.push(`Dead internal article links:\n  - ${deadLinks.join('\n  - ')}`);
  }
  if (totalContentKeys !== validIds.size) {
    warnings.push(
      `Content keys (${totalContentKeys}) vs Curriculum subparts (${validIds.size}) count mismatch.`
    );
  }
  console.log(`Content keys checked: ${totalContentKeys} (missing anchor shloka: ${missingShlokas.length}).`);

  // 3. Verify PWA & SEO files inside public/
  const requiredPublic = [
    'public/logo.png',
    'public/logo.webp',
    'public/logo-512.png',
    'public/manifest.webmanifest',
    'public/sw.js',
    'public/robots.txt',
    'public/sitemap.xml',
    'public/search-index.json',
  ];
  for (const p of requiredPublic) {
    if (!fs.existsSync(path.join(root, p))) {
      errors.push(`Missing required file: ${p}`);
    }
  }

  // Check SPA rewrite config for direct deep links
  const hasRedirects = fs.existsSync(path.join(root, 'public/_redirects'));
  const hasVercel = fs.existsSync(path.join(root, 'vercel.json'));
  if (!hasRedirects && !hasVercel) {
    warnings.push(
      'Neither public/_redirects (Cloudflare Pages) nor vercel.json (Vercel) found. Direct routes like /gyan/6-6 may 404 on refresh.'
    );
  }

  // Check sitemap URL count
  const sitemapPath = path.join(root, 'public/sitemap.xml');
  if (fs.existsSync(sitemapPath)) {
    const sm = fs.readFileSync(sitemapPath, 'utf8');
    const urlCount = (sm.match(/<url>/g) || []).length;
    console.log(`Sitemap URLs: ${urlCount} (expected ${validIds.size + 4}).`);
    if (urlCount !== validIds.size + 4) {
      warnings.push(
        `Sitemap URL count (${urlCount}) != expected (${validIds.size + 4}). Run npm run build to refresh.`
      );
    }
    if (/\/gyan\/15-(6|7|8|9|10|11|12)</.test(sm)) {
      errors.push('Sitemap still contains pruned Part 15 URLs.');
    }
  }

  // Check search-index.json count
  const searchPath = path.join(root, 'public/search-index.json');
  if (fs.existsSync(searchPath)) {
    const siRaw = fs.readFileSync(searchPath, 'utf8');
    if (/"id"\s*:\s*"15-(6|7|8|9|10|11|12)"/.test(siRaw)) {
      errors.push('search-index.json still contains pruned Part 15 entries.');
    }
    try {
      const parsed = JSON.parse(siRaw);
      const list = Array.isArray(parsed) ? parsed : parsed.entries || parsed.items || [];
      console.log(`Search index entries: ${list.length}`);
    } catch {
      errors.push('public/search-index.json is invalid JSON.');
    }
  }

  // Check index.html manifest link
  const htmlPath = path.join(root, 'index.html');
  if (fs.existsSync(htmlPath)) {
    const html = fs.readFileSync(htmlPath, 'utf8');
    if (!html.includes('manifest.webmanifest')) {
      errors.push('index.html is missing <link rel="manifest" href="/manifest.webmanifest">');
    }
  }

  // Print Results
  console.log('');
  if (warnings.length) {
    console.log('WARNINGS:');
    for (const w of warnings) console.log(`  ⚠ ${w}`);
    console.log('');
  }

  if (errors.length) {
    console.error('CRITICAL ERRORS:');
    for (const e of errors) console.error(`  ✗ ${e}`);
    process.exit(1);
  }

  console.log('✓ ALL CRITICAL CHECKS PASSED — Ready to deploy!');
}

main().catch((err) => {
  console.error('Audit script crashed:', err);
  process.exit(1);
});