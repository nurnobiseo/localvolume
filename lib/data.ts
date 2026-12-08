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

export function suggestLocal(q: string, n = 10): string[] {
  const needle = q.trim().toLowerCase();
  if (!needle) return [];
  const out: string[] = [];
  for (const r of KEYWORDS) {
    if (r.kw.toLowerCase().startsWith(needle)) {
      out.push(r.kw);
      if (out.length >= n) return out;
    }
  }
  for (const r of KEYWORDS) {
    if (out.length >= n) break;
    if (r.kw.toLowerCase().includes(needle) && !out.includes(r.kw)) out.push(r.kw);
  }
  return out;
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
