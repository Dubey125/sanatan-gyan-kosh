// scripts/fix-step1-data.mjs
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();


// 2. Rename duplicate `paragraphs:` right after `formula: { ... },` -> `paragraphs2:` in part12Content.js
const p12Path = path.join(root, 'src/data/part12Content.js');
let p12 = fs.readFileSync(p12Path, 'utf8');

const dupFormulaParaRegex = /(formula\s*:\s*\{[^{}]*\},\s*(?:\r?\n|\r)\s*)paragraphs(\s*:\s*\[)/g;
const p12Matches = p12.match(dupFormulaParaRegex) || [];

if (p12Matches.length > 0) {
  p12 = p12.replace(dupFormulaParaRegex, '$1paragraphs2$2');
  fs.writeFileSync(p12Path, p12, 'utf8');
  console.log(`✓ part12Content.js: Fixed ${p12Matches.length} duplicate paragraphs keys after formula blocks.`);
} else {
  console.log('• part12Content.js: No duplicate paragraphs keys after formula found.');
}
