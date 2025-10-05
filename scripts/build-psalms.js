#!/usr/bin/env node
/**
 * Aggregates chapter JSON files from `api/english/` into
 * - assets/data/psalms-en.json
 * - assets/data/psalms-index.json
 *
 * Psalm shape (MVP):
 * { id:number, title:string, verses:string[], summary?:string, themes:string[] }
 * Index shape: { id:number, title:string, firstLine:string, tokens:string[] }
 */

const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const srcDir = path.join(root, 'api', 'english');
const outDir = path.join(root, 'assets', 'data');

function ensureDir(p) {
  fs.mkdirSync(p, { recursive: true });
}

function readJson(p) {
  return JSON.parse(fs.readFileSync(p, 'utf8'));
}

function toTitle(psalmNumber, content) {
  const sub = content.find((c) => c.type === 'hebrew_subtitle');
  if (sub && Array.isArray(sub.content) && sub.content.length > 0) {
    const first = typeof sub.content[0] === 'string' ? sub.content[0] : '';
    return first && first.trim().length > 0 ? first.trim() : `Psalm ${psalmNumber}`;
  }
  return `Psalm ${psalmNumber}`;
}

function verseText(verseItem) {
  if (!verseItem || verseItem.type !== 'verse' || !Array.isArray(verseItem.content)) return '';
  return verseItem.content.map((part) => (part && part.text ? String(part.text) : '')).join(' ').replace(/\s+/g, ' ').trim();
}

function summarize(verses) {
  const first = verses[0] || '';
  return first.length > 180 ? first.slice(0, 177) + '…' : first;
}

function tokenize(text) {
  return Array.from(
    new Set(
      String(text)
        .toLowerCase()
        .normalize('NFKD')
        .replace(/[^a-z0-9\s]+/g, ' ')
        .split(/\s+/)
        .filter((t) => t.length >= 2)
    )
  );
}

function build() {
  if (!fs.existsSync(srcDir)) {
    console.error(`Source directory not found: ${srcDir}`);
    process.exit(1);
  }
  ensureDir(outDir);

  const files = fs
    .readdirSync(srcDir)
    .filter((f) => f.endsWith('.json'))
    .sort((a, b) => parseInt(a, 10) - parseInt(b, 10));

  const psalms = [];
  const index = [];

  for (const file of files) {
    const full = path.join(srcDir, file);
    const data = readJson(full);

    const num = data?.chapter?.number ?? parseInt(path.basename(file, '.json'), 10);
    const content = Array.isArray(data?.chapter?.content) ? data.chapter.content : [];

    // Gather verses in order by verse.number
    const verses = [];
    for (const item of content) {
      if (item.type === 'verse') {
        const n = Number(item.number) || verses.length + 1;
        const text = verseText(item);
        if (text) {
          verses[n - 1] = text;
        }
      }
    }

    const cleanedVerses = verses.filter(Boolean);
    const title = toTitle(num, content);

    const psalm = {
      id: num,
      title,
      verses: cleanedVerses,
      summary: summarize(cleanedVerses),
      themes: [],
    };
    psalms.push(psalm);

    const firstLine = cleanedVerses[0] || '';
    const tokens = tokenize(`${title} ${cleanedVerses.slice(0, 3).join(' ')}`).slice(0, 100);
    index.push({ id: num, title, firstLine, tokens });
  }

  // Sort by id to be safe
  psalms.sort((a, b) => a.id - b.id);
  index.sort((a, b) => a.id - b.id);

  const outMain = path.join(outDir, 'psalms-en.json');
  const outIndex = path.join(outDir, 'psalms-index.json');
  fs.writeFileSync(outMain, JSON.stringify(psalms, null, 2));
  fs.writeFileSync(outIndex, JSON.stringify(index, null, 2));

  console.log(`Wrote ${psalms.length} psalms to ${path.relative(root, outMain)}`);
  console.log(`Wrote index to ${path.relative(root, outIndex)}`);
}

if (require.main === module) {
  build();
}

