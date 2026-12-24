// scripts/prune-part15.mjs
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();

// 1. Prune & renumber src/data/part15Content.js (keep 15-1, 15-2, 15-6->15-3, 15-7->15-4, 15-8->15-5)
const p15Path = path.join(root, 'src/data/part15Content.js');
const p15Raw = fs.readFileSync(p15Path, 'utf8');

const keyRegex = /^[ \t]*['"](15-\d+)['"]\s*:\s*\{/gm;
const matches = [...p15Raw.matchAll(keyRegex)];

const entryMap = new Map();
for (let i = 0; i < matches.length; i++) {
  const key = matches[i][1];
  const start = matches[i].index;
  const end =
    i + 1 < matches.length ? matches[i + 1].index : p15Raw.lastIndexOf('};');
  entryMap.set(key, p15Raw.slice(start, end).trimEnd());
}

const KEEP_REMAP = [
  { oldId: '15-1', newId: '15-1', oldCode: '15.1', newCode: '15.1' },
  { oldId: '15-2', newId: '15-2', oldCode: '15.2', newCode: '15.2' },
  { oldId: '15-6', newId: '15-3', oldCode: '15.6', newCode: '15.3' },
  { oldId: '15-7', newId: '15-4', oldCode: '15.7', newCode: '15.4' },
  { oldId: '15-8', newId: '15-5', oldCode: '15.8', newCode: '15.5' },
];

const keptBlocks = [];
for (const { oldId, newId, oldCode, newCode } of KEEP_REMAP) {
  let block = entryMap.get(oldId);
  if (!block) {
    console.error(`✗ Could not find ${oldId} in part15Content.js. Already pruned?`);
    process.exit(1);
  }
  if (oldId !== newId) {
    block = block
      .replace(new RegExp(`(['"])${oldId}\\1(\\s*:\\s*\\{)`), `$1${newId}$1$2`)
      .replace(new RegExp(`(id\\s*:\\s*['"])${oldId}(['"])`), `$1${newId}$2`)
      .replace(
        new RegExp(`(code\\s*:\\s*['"])${oldCode.replace('.', '\\.')}(['"])`),
        `$1${newCode}$2`
      );
  }
  keptBlocks.push(block);
}

const newP15 = `export const PART_15_CONTENT = {\n${keptBlocks.join('\n')}\n};\n`;
fs.writeFileSync(p15Path, newP15, 'utf8');
console.log(
  `✓ Updated src/data/part15Content.js (kept & renumbered 5 chapters: 15-1 to 15-5).`
);

// 2. Replace Part 15 block in src/data/curriculum.js
const currPath = path.join(root, 'src/data/curriculum.js');
const currRaw = fs.readFileSync(currPath, 'utf8');

const part15BlockRegex = /\{\s*id:\s*['"]part-15['"][\s\S]*?\}\s*,?\s*(?=\];)/;
const newPart15Curriculum = `{
    id: 'part-15',
    number: 15,
    titleHi: 'ऐतिहासिक अभिलेखागार एवं शोध पद्धति',
    titleEn: 'Historical Archive & Research Methodology',
    status: 'ready',
    subparts: [
      {
        id: '15-1',
        code: '15.1',
        titleHi: 'ऐतिहासिक चित्र एवं पांडुलिपि संग्रह',
        keywords: 'manuscripts pandulipi paintings archive bhojpatra tadpatra scripts copyright license',
      },
      {
        id: '15-2',
        code: '15.2',
        titleHi: 'शोध एवं प्रमाण नीति',
        keywords: 'editorial policy research badges evidence variants pathantar fact checking review',
      },
      {
        id: '15-3',
        code: '15.3',
        titleHi: 'डिजिटल ग्रंथालय एवं ऐतिहासिक स्रोत संग्रह',
        keywords: 'digital library granthalaya manuscript catalogue primary secondary sources nmm bori ignca',
      },
      {
        id: '15-4',
        code: '15.4',
        titleHi: 'शिलालेख, ताम्रपत्र एवं अभिलेख',
        keywords: 'epigraphy shilalekh inscriptions tamrapatra copper plates brahmi asi records',
      },
      {
        id: '15-5',
        code: '15.5',
        titleHi: 'ऐतिहासिक एवं तुलनात्मक शोध-पद्धति',
        keywords: 'research methodology textual philology comparative archaeology art history oral traditions',
      },
    ],
  },
`;

if (!part15BlockRegex.test(currRaw)) {
  console.error('✗ Could not locate part-15 block in src/data/curriculum.js');
  process.exit(1);
}

const newCurr = currRaw.replace(part15BlockRegex, newPart15Curriculum);
fs.writeFileSync(currPath, newCurr, 'utf8');
console.log('✓ Updated src/data/curriculum.js (Part 15 now has 5 subparts: 15.1–15.5).');