import psalmsData from '@/assets/data/psalms-en.json';
import psalmsIndex from '@/assets/data/psalms-index.json';
import themeNames from '@/assets/data/themes.json';
import psalmThemes from '@/assets/data/psalm-themes.json';

export type Psalm = {
  id: number;
  title: string;
  verses: string[];
  summary?: string;
  themes: string[];
};

export type PsalmIndexEntry = {
  id: number;
  title: string;
  firstLine: string;
  tokens: string[];
};

export type SearchResult = {
  id: number;
  title: string;
  firstLine: string;
  score: number;
};

// In-memory maps for fast lookups
const PSALMS: Psalm[] = psalmsData as unknown as Psalm[];
const INDEX: PsalmIndexEntry[] = psalmsIndex as unknown as PsalmIndexEntry[];
const THEMES: string[] = themeNames as unknown as string[];
const THEME_MAP: Record<string, string[]> = psalmThemes as unknown as Record<string, string[]>;
const BY_ID: Map<number, Psalm> = new Map(PSALMS.map((p) => [p.id, p]));

export function getAllPsalms(): Psalm[] {
  return PSALMS;
}

export function getPsalm(id: number): Psalm | undefined {
  return BY_ID.get(id);
}

export function getThemes(): string[] {
  return THEMES;
}

export function getPsalmThemes(id: number): string[] {
  return THEME_MAP[String(id)] ?? [];
}

function tokenize(text: string): string[] {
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

export function searchPsalms(
  query: string,
  opts?: { limit?: number; theme?: string | null }
): SearchResult[] {
  const limit = opts?.limit ?? 25;
  const q = (query || '').trim();
  if (!q) return [];

  // Numeric direct hit (e.g., "23")
  const maybeId = Number(q);
  if (Number.isInteger(maybeId) && maybeId > 0) {
    const hit = INDEX.find((e) => e.id === maybeId);
    if (hit) return [{ id: hit.id, title: hit.title, firstLine: hit.firstLine, score: 1e6 }];
  }

  const qTokens = tokenize(q);
  if (qTokens.length === 0) return [];

  const results: SearchResult[] = [];
  for (const entry of INDEX) {
    if (opts?.theme) {
      const themes = getPsalmThemes(entry.id);
      if (!themes.includes(opts.theme)) continue;
    }
    let score = 0;
    // Token overlap with index tokens
    for (const t of qTokens) {
      if (entry.tokens.includes(t)) score += 10; // base token match
    }
    // Bonus for substring matches in title/first line
    const lcTitle = entry.title.toLowerCase();
    const lcFirst = entry.firstLine.toLowerCase();
    if (lcTitle.includes(q.toLowerCase())) score += 15;
    if (lcFirst.includes(q.toLowerCase())) score += 5;

    if (score > 0) {
      results.push({ id: entry.id, title: entry.title, firstLine: entry.firstLine, score });
    }
  }

  results.sort((a, b) => b.score - a.score || a.id - b.id);
  return results.slice(0, limit);
}

export function getPsalmOfTheDay(date: Date = new Date()): Psalm {
  const start = new Date(date.getFullYear(), 0, 0);
  const diff = Number(date) - Number(start);
  const day = Math.floor(diff / (1000 * 60 * 60 * 24)); // 1..366
  const id = ((day - 1) % 150) + 1; // 1..150
  return BY_ID.get(id) || PSALMS[0];
}

export function getFirstLine(psalm: Psalm): string {
  return psalm.verses?.[0] ?? '';
}

export function getTitle(psalm: Psalm): string {
  return psalm.title || `Psalm ${psalm.id}`;
}

export function getByTheme(theme: string, opts?: { limit?: number }): SearchResult[] {
  const ids = Object.keys(THEME_MAP)
    .filter((id) => (THEME_MAP[id] || []).includes(theme))
    .map((s) => Number(s));
  const picked = INDEX.filter((e) => ids.includes(e.id)).map((e) => ({
    id: e.id,
    title: e.title,
    firstLine: e.firstLine,
    score: 100, // flat score; ordering by id below
  }));
  picked.sort((a, b) => a.id - b.id);
  const limit = opts?.limit ?? 25;
  return picked.slice(0, limit);
}
