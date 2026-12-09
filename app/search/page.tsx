"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";
import SearchBox from "../../components/SearchBox";
import { WidgetList } from "../../components/KeywordWidgets";
import { CITIES, STATS, findBestMatch, getLongTailKeywords, getPeopleAlsoSearch, getRelatedKeywords } from "../../lib/data";
import { DataNote, KeywordTable, PageHead } from "../../components/ui";
import type { KeywordRow } from "../../lib/data";

function saveToHistory(q: string, city: string, state: string, count: number) {
  try {
    const raw = localStorage.getItem("ssc-history");
    const list = raw ? (JSON.parse(raw) as { q: string; city: string; state: string; count: number; at: string }[]) : [];
    const entry = { q, city, state, count, at: new Date().toISOString() };
    const deduped = [entry, ...list.filter((e) => !(e.q === q && e.city === city && e.state === state))].slice(0, 30);
    localStorage.setItem("ssc-history", JSON.stringify(deduped));
  } catch { /* history is best-effort */ }
}

function SearchInner() {
  const params = useSearchParams();
  const q = params.get("q") ?? "";
  const city = params.get("city") ?? "";
  const state = params.get("state") ?? "";
  const cat = params.get("cat") ?? "";
  const [label, setLabel] = useState(params.get("label") ?? "");
  const [sort, setSort] = useState("volume_desc");
  const [rows, setRows] = useState<KeywordRow[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [offset, setOffset] = useState(0);
  const limit = 100;

  // The closest dataset keyword to the query — its related keywords are shown
  // below the results, like on the keyword detail page.
  const best = useMemo(() => (q ? findBestMatch(q) : null), [q]);

  useEffect(() => { setOffset(0); }, [q, city, state, cat, label, sort]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const p = new URLSearchParams();
        if (q) p.set("q", q);
        if (city) p.set("city", city);
        if (state) p.set("state", state);
        if (cat) p.set("cat", cat);
        if (label) p.set("label", label);
        p.set("sort", sort);
        p.set("limit", String(limit));
        p.set("offset", String(offset));
        const res = await fetch(`/api/search?${p.toString()}`);
        const data = await res.json();
        if (cancelled) return;
        setRows(Array.isArray(data.rows) ? data.rows : []);
        setTotal(typeof data.total === "number" ? data.total : 0);
        if (offset === 0 && (q || city || state || cat)) saveToHistory(q, city, state, data.total ?? 0);
      } catch {
        if (!cancelled) { setRows([]); setTotal(0); }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [q, city, state, cat, label, sort, offset]);

  const exportHref = (() => {
    const p = new URLSearchParams();
    if (q) p.set("q", q);
    if (city) p.set("city", city);
    if (state) p.set("state", state);
    if (cat) p.set("cat", cat);
    if (label) p.set("label", label);
    p.set("sort", sort);
    return `/api/export?${p.toString()}`;
  })();

  const title = cat
    ? `Category: ${cat}`
    : q || city || state
      ? `Results for “${[q, city, state].filter(Boolean).join(" ")}”`
      : "Browse all keywords";

  return (
    <div>
      <PageHead
        title={title}
        sub="Every row is one keyword from the seed dataset, with its volume label, confidence score and difficulty. Sort, filter and export below."
      />
      <SearchBox cities={CITIES} states={STATS.statesList} initialQ={q} initialCity={city} initialState={state} />

      <div className="mt-4 flex flex-wrap items-center gap-2 text-[13px]">
        <label className="flex items-center gap-1.5">
          <span className="text-muted">Label</span>
          <select value={label} onChange={(e) => setLabel(e.target.value)} className="border border-line bg-white px-2 py-1.5">
            <option value="">All labels</option>
            <option value="estimated">Estimated</option>
            <option value="modelled">Modelled</option>
            <option value="actual">Actual</option>
          </select>
        </label>
        <label className="flex items-center gap-1.5">
          <span className="text-muted">Sort by</span>
          <select value={sort} onChange={(e) => setSort(e.target.value)} className="border border-line bg-white px-2 py-1.5">
            <option value="volume_desc">Volume — high to low</option>
            <option value="volume_asc">Volume — low to high</option>
            <option value="difficulty_asc">Difficulty — easy first</option>
            <option value="difficulty_desc">Difficulty — hard first</option>
            <option value="confidence_desc">Confidence — high first</option>
            <option value="keyword_asc">Keyword A–Z</option>
          </select>
        </label>
        <a href={exportHref} className="ml-auto border border-navy bg-white px-3 py-1.5 font-semibold text-navy hover:bg-navy hover:text-white">
          Export CSV ↓
        </a>
      </div>

      <p className="mt-4 text-[13px] text-muted">
        {loading ? "Searching the dataset…" : `${total.toLocaleString("en-US")} keyword${total === 1 ? "" : "s"} found — showing ${rows.length === 0 ? 0 : offset + 1}–${offset + rows.length}.`}
      </p>

      <div className="mt-2">
        <KeywordTable rows={rows} />
      </div>

      {total > limit && (
        <div className="mt-4 flex items-center gap-2 text-[13px]">
          <button
            disabled={offset === 0}
            onClick={() => setOffset(Math.max(0, offset - limit))}
            className="border border-line bg-white px-3 py-1.5 font-semibold disabled:opacity-40"
          >
            ← Previous 100
          </button>
          <button
            disabled={offset + limit >= total}
            onClick={() => setOffset(offset + limit)}
            className="border border-line bg-white px-3 py-1.5 font-semibold disabled:opacity-40"
          >
            Next 100 →
          </button>
          <span className="text-muted">Page {Math.floor(offset / limit) + 1} of {Math.ceil(total / limit)}</span>
        </div>
      )}

      {best && (
        <section className="mt-8">
          <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-display text-lg font-bold text-navy">Relevant keywords</h2>
            <Link
              href={`/keyword?q=${encodeURIComponent(best.kw)}`}
              className="text-[13px] font-semibold text-accent hover:underline"
            >
              See full detail for “{best.kw}” →
            </Link>
          </div>
          <div className="grid gap-6 lg:grid-cols-3">
            <WidgetList
              title="Related keywords"
              note="Same category and/or same city, ranked by volume."
              rows={getRelatedKeywords(best, 10)}
            />
            <WidgetList
              title="People also search for"
              note="Dataset rows sharing a word or the category — derived from the dataset, not Google's “People also search for”."
              rows={getPeopleAlsoSearch(best, 10)}
            />
            <WidgetList
              title="Long-tail keywords"
              note={`Keywords containing “${best.cat}” with 3+ words, ranked by volume.`}
              rows={getLongTailKeywords(best, 10)}
            />
          </div>
        </section>
      )}

      <div className="mt-6">
        <DataNote compact />
      </div>
      <p className="mt-4 text-[13px]">
        <Link href="/bulk" className="font-semibold text-accent hover:underline">Check up to 50 keywords at once →</Link>
      </p>
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="p-6 text-sm text-muted">Loading search…</div>}>
      <SearchInner />
    </Suspense>
  );
}
