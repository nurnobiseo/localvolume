import raw from "./keywords.json";
import statsRaw from "./stats.json";

export type VolumeLabel = "actual" | "estimated" | "modelled";

export interface KeywordRow {
  id: number;
  kw: string;
  cat: string;
  city: string;
  state: string;
  va: number | null;
  ve: number | null;
  vm: number | null;
  label: VolumeLabel;
  conf: number;
  method: string;
  trend: number;
  diff: number;
  serp: number | null;
  ac: number;
}

export const KEYWORDS = raw as KeywordRow[];

export interface Stats {
  total: number;
  cities: number;
  categories: number;
  states: number;
  labelCounts: Record<string, number>;
  actualWithValue: number;
  avgConfidence: number;
  medianVolume: number;
  maxVolume: number;
  minVolume: number;
  topCities: [string, number][];
  topCategories: [string, number][];
  statesList: string[];
}

export const STATS = statsRaw as unknown as Stats;

export const CITIES: string[] = Array.from(new Set(KEYWORDS.map((r) => r.city))).sort((a, b) =>
  a.localeCompare(b),
);

/** The volume shown in tables: the CSV's estimated volume (present on every
 *  row). The label next to it says exactly how that number was produced. */
export function displayVolume(r: KeywordRow): number {
  return r.ve ?? r.vm ?? r.va ?? 0;
}

export function opportunityScore(r: KeywordRow): number {
  return displayVolume(r) / Math.max(r.diff, 1);
}

export interface SearchParams {
  q?: string;
  city?: string;
  state?: string;
  cat?: string;
  label?: string;
  sort?: string;
  limit?: number;
  offset?: number;
}

export type SortKey =
  | "volume_desc"
  | "volume_asc"
  | "difficulty_asc"
  | "difficulty_desc"
  | "confidence_desc"
  | "keyword_asc";

export function searchKeywords(p: SearchParams): { rows: KeywordRow[]; total: number } {
  const q = (p.q ?? "").trim().toLowerCase();
  const tokens = q ? q.split(/\s+/) : [];
  const city = (p.city ?? "").trim().toLowerCase();
  const state = (p.state ?? "").trim().toUpperCase();
  const cat = (p.cat ?? "").trim().toLowerCase();
  const label = (p.label ?? "").trim().toLowerCase();

  let rows = KEYWORDS.filter((r) => {
    if (tokens.length > 0) {
      const hay = r.kw.toLowerCase();
      if (!tokens.every((t) => hay.includes(t))) return false;
    }
    if (city && r.city.toLowerCase() !== city) return false;
    if (state && r.state.toUpperCase() !== state) return false;
    if (cat && r.cat.toLowerCase() !== cat) return false;
    if (label && r.label !== label) return false;
    return true;
  });

  const sort = (p.sort ?? "volume_desc") as SortKey;
  const by: Record<SortKey, (a: KeywordRow, b: KeywordRow) => number> = {
    volume_desc: (a, b) => displayVolume(b) - displayVolume(a),
    volume_asc: (a, b) => displayVolume(a) - displayVolume(b),
    difficulty_asc: (a, b) => a.diff - b.diff,
    difficulty_desc: (a, b) => b.diff - a.diff,
    confidence_desc: (a, b) => b.conf - a.conf,
    keyword_asc: (a, b) => a.kw.localeCompare(b.kw),
  };
  rows = [...rows].sort(by[sort] ?? by.volume_desc);

  const total = rows.length;
  const limit = Math.min(Math.max(p.limit ?? 100, 1), 5000);
  const offset = Math.max(p.offset ?? 0, 0);
  return { rows: rows.slice(offset, offset + limit), total };
}

export function findExact(keyword: string): KeywordRow | null {
  const needle = keyword.trim().toLowerCase();
  if (!needle) return null;
  return KEYWORDS.find((r) => r.kw.toLowerCase() === needle) ?? null;
}

export function findBestMatch(keyword: string): KeywordRow | null {
  const needle = keyword.trim().toLowerCase();
  if (!needle) return null;
  const exact = findExact(needle);
  if (exact) return exact;
  // Best partial: the row whose keyword contains the query, highest volume first.
  const partial = KEYWORDS.filter((r) => r.kw.toLowerCase().includes(needle));
  if (partial.length === 0) return null;
  return [...partial].sort((a, b) => displayVolume(b) - displayVolume(a))[0];
}

/** Split a keyword into lowercase word tokens. */
export function tokenize(s: string): string[] {
  return s.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
}

/** Dataset-only suggestions, in tiers, each tier ranked by volume:
 *  1. keyword starts with the query
 *  2. keyword contains the query
 *  3. every query token appears in the keyword (e.g. "deck plano")
 *  4. any single query token appears in the keyword
 *  No external API, no Google Autocomplete — the bundled dataset only. */
export function suggestLocal(q: string, n = 10): string[] {
  const needle = q.trim().toLowerCase();
  if (!needle) return [];
  const tokens = needle.split(/\s+/).filter(Boolean);
  const byVol = (a: KeywordRow, b: KeywordRow) => displayVolume(b) - displayVolume(a);
  const seen = new Set<string>();
  const out: string[] = [];
  const push = (rows: KeywordRow[]) => {
    for (const r of [...rows].sort(byVol)) {
      if (out.length >= n) return;
      if (!seen.has(r.kw)) {
        seen.add(r.kw);
        out.push(r.kw);
      }
    }
  };
  push(KEYWORDS.filter((r) => r.kw.toLowerCase().startsWith(needle)));
  push(KEYWORDS.filter((r) => r.kw.toLowerCase().includes(needle)));
  if (tokens.length > 1) {
    push(
      KEYWORDS.filter((r) => {
        const hay = r.kw.toLowerCase();
        return tokens.every((t) => hay.includes(t));
      }),
    );
  }
  push(
    KEYWORDS.filter((r) => {
      const hay = r.kw.toLowerCase();
      return tokens.some((t) => hay.includes(t));
    }),
  );
  return out;
}

/** Lexical similarity between a seed keyword and another dataset row, 0–1.
 *  Jaccard similarity on word tokens, +0.15 when the category matches and
 *  +0.15 when the city matches (capped at 1). This is a lexical score only —
 *  it is NOT SERP overlap, which is not in the dataset. */
export function similarity(seed: KeywordRow, row: KeywordRow): number {
  const a = new Set(tokenize(seed.kw));
  const b = new Set(tokenize(row.kw));
  let inter = 0;
  for (const t of a) if (b.has(t)) inter++;
  const union = new Set([...a, ...b]).size;
  let sim = union === 0 ? 0 : inter / union;
  if (row.cat === seed.cat) sim += 0.15;
  if (row.city === seed.city) sim += 0.15;
  return Math.min(1, sim);
}

/** "Related keywords": same category and/or same city, ranked by volume. */
export function getRelatedKeywords(row: KeywordRow, n = 10): KeywordRow[] {
  return KEYWORDS
    .filter((r) => r.id !== row.id && (r.cat === row.cat || r.city === row.city))
    .sort((a, b) => displayVolume(b) - displayVolume(a))
    .slice(0, n);
}

/** "People also search for": dataset rows sharing a word with the seed
 *  keyword, or in the same category, ranked by volume. These are derived
 *  from the dataset — NOT Google's "People also search for" box. */
export function getPeopleAlsoSearch(row: KeywordRow, n = 10): KeywordRow[] {
  const tokens = tokenize(row.kw);
  // Never repeat the Related widget: exclude every row it already shows.
  const relatedIds = new Set(getRelatedKeywords(row, 10).map((r) => r.id));
  const sharesToken = (r: KeywordRow) => {
    const hay = tokenize(r.kw);
    return tokens.some((t) => hay.includes(t));
  };
  // First: adjacent topics — rows sharing a word with the seed but from a
  // different category and a different city.
  const adjacent = KEYWORDS.filter(
    (r) =>
      r.id !== row.id &&
      !relatedIds.has(r.id) &&
      sharesToken(r) &&
      r.cat !== row.cat &&
      r.city !== row.city,
  ).sort((a, b) => displayVolume(b) - displayVolume(a));
  // Backfill: same-category rows not already shown in Related.
  const adjacentIds = new Set(adjacent.map((r) => r.id));
  const backfill = KEYWORDS.filter(
    (r) => r.id !== row.id && !relatedIds.has(r.id) && !adjacentIds.has(r.id) && r.cat === row.cat,
  ).sort((a, b) => displayVolume(b) - displayVolume(a));
  return [...adjacent, ...backfill].slice(0, n);
}

/** "Long-tail keywords": dataset keywords containing the seed's service
 *  phrase with 3 or more words, ranked by volume. */
export function getLongTailKeywords(row: KeywordRow, n = 10): KeywordRow[] {
  const phrase = row.cat.toLowerCase();
  return KEYWORDS
    .filter((r) => {
      if (r.id === row.id) return false;
      if (!r.kw.toLowerCase().includes(phrase)) return false;
      return r.kw.trim().split(/\s+/).length >= 3;
    })
    .sort((a, b) => displayVolume(b) - displayVolume(a))
    .slice(0, n);
}

export interface KeywordIdea {
  row: KeywordRow;
  /** Lexical similarity to the seed keyword, 0–1. NOT SERP overlap. */
  similarity: number;
}

/** Keyword ideas: every other dataset row with any lexical similarity to
 *  the seed, best similarity first (ties broken by volume). */
export function getKeywordIdeas(row: KeywordRow, limit = 200): KeywordIdea[] {
  return KEYWORDS.filter((r) => r.id !== row.id)
    .map((r) => ({ row: r, similarity: similarity(row, r) }))
    .filter((i) => i.similarity > 0)
    .sort(
      (a, b) =>
        b.similarity - a.similarity || displayVolume(b.row) - displayVolume(a.row),
    )
    .slice(0, limit);
}

/** Same service (category) in other cities, ranked by volume. */
export function getSameServiceOtherCities(row: KeywordRow, n = 8): KeywordRow[] {
  return KEYWORDS
    .filter((r) => r.id !== row.id && r.cat === row.cat && r.city !== row.city)
    .sort((a, b) => displayVolume(b) - displayVolume(a))
    .slice(0, n);
}

/** Same city, other services (categories), ranked by volume. */
export function getSameCityOtherServices(row: KeywordRow, n = 8): KeywordRow[] {
  return KEYWORDS
    .filter((r) => r.id !== row.id && r.city === row.city && r.cat !== row.cat)
    .sort((a, b) => displayVolume(b) - displayVolume(a))
    .slice(0, n);
}

export interface CategoryAgg {
  name: string;
  count: number;
  avgVolume: number;
  avgDifficulty: number;
  topKeyword: string;
  topVolume: number;
}

export function getCategories(): CategoryAgg[] {
  const map = new Map<string, KeywordRow[]>();
  for (const r of KEYWORDS) {
    const arr = map.get(r.cat) ?? [];
    arr.push(r);
    map.set(r.cat, arr);
  }
  const out: CategoryAgg[] = [];
  for (const [name, rows] of map) {
    const top = [...rows].sort((a, b) => displayVolume(b) - displayVolume(a))[0];
    out.push({
      name,
      count: rows.length,
      avgVolume: Math.round(rows.reduce((s, r) => s + displayVolume(r), 0) / rows.length),
      avgDifficulty: Math.round(rows.reduce((s, r) => s + r.diff, 0) / rows.length),
      topKeyword: top.kw,
      topVolume: displayVolume(top),
    });
  }
  return out.sort((a, b) => b.count - a.count);
}

export function getOpportunities(p: { category?: string; state?: string; limit?: number }): {
  row: KeywordRow;
  volume: number;
  score: number;
}[] {
  const category = (p.category ?? "").trim().toLowerCase();
  const state = (p.state ?? "").trim().toUpperCase();
  const limit = Math.min(Math.max(p.limit ?? 100, 1), 500);
  const rows = KEYWORDS.filter((r) => {
    if (category && r.cat.toLowerCase() !== category) return false;
    if (state && r.state.toUpperCase() !== state) return false;
    return true;
  });
  return rows
    .map((row) => ({ row, volume: displayVolume(row), score: opportunityScore(row) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

const CSV_HEADER = "keyword,category,city,state,volume,volume_label,confidence,difficulty,trend_interest,serp_count,autocomplete_count,volume_actual,volume_modelled,methodology";

function csvCell(v: string | number | null): string {
  if (v === null || v === undefined) return "";
  const s = String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function toCsv(rows: KeywordRow[]): string {
  const lines = [CSV_HEADER];
  for (const r of rows) {
    lines.push(
      [
        r.kw, r.cat, r.city, r.state, displayVolume(r), r.label, r.conf, r.diff, r.trend,
        r.serp ?? "", r.ac, r.va ?? "", r.vm ?? "", r.method,
      ]
        .map(csvCell)
        .join(","),
    );
  }
  return lines.join("\n");
}

export function fmt(n: number): string {
  return n.toLocaleString("en-US");
}

export function confidenceWord(conf: number): string {
  if (conf >= 0.9) return "Very High";
  if (conf >= 0.7) return "High";
  if (conf >= 0.5) return "Medium";
  if (conf >= 0.3) return "Low";
  return "Very Low";
}
