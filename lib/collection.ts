/** Saved-keyword collection, stored in the browser's localStorage only.
 *  Nothing is sent to a server. Volumes are the dataset volumes shown on
 *  the site (labelled ESTIMATED / MODELLED elsewhere) — the CSV export
 *  carries exactly two columns: "Keyword, Search volume". */

export interface SavedKeyword {
  kw: string;
  volume: number;
  diff: number;
  savedAt: string;
}

const KEY = "lv-collection";

/** Fired on window whenever the collection changes, so every star button
 *  on the page can re-render in sync. */
export const COLLECTION_EVENT = "lv-collection-changed";

function notify() {
  try {
    window.dispatchEvent(new Event(COLLECTION_EVENT));
  } catch {
    /* ignore */
  }
}

export function loadCollection(): SavedKeyword[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (e): e is SavedKeyword =>
        !!e && typeof e === "object" && typeof (e as SavedKeyword).kw === "string",
    );
  } catch {
    return [];
  }
}

function save(list: SavedKeyword[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    /* storage is best-effort */
  }
  notify();
}

export function isSaved(kw: string): boolean {
  return loadCollection().some((e) => e.kw.toLowerCase() === kw.toLowerCase());
}

/** Toggle a keyword in the collection. Returns true when it is saved
 *  afterwards, false when it was removed. */
export function toggleSaved(item: { kw: string; volume: number; diff: number }): boolean {
  const list = loadCollection();
  const idx = list.findIndex((e) => e.kw.toLowerCase() === item.kw.toLowerCase());
  if (idx >= 0) {
    list.splice(idx, 1);
    save(list);
    return false;
  }
  list.unshift({ ...item, savedAt: new Date().toISOString() });
  save(list);
  return true;
}

export function removeSaved(kw: string): void {
  save(loadCollection().filter((e) => e.kw.toLowerCase() !== kw.toLowerCase()));
}

export function clearCollection(): void {
  save([]);
}

function csvCell(v: string | number): string {
  const s = String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

/** Exactly two columns: Keyword, Search volume. */
export function collectionCsv(items: SavedKeyword[]): string {
  const lines = ["Keyword, Search volume"];
  for (const item of items) {
    lines.push([item.kw, item.volume].map(csvCell).join(","));
  }
  return lines.join("\n");
}
