"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  clearCollection,
  collectionCsv,
  loadCollection,
  removeSaved,
  type SavedKeyword,
} from "../../lib/collection";
import { fmt } from "../../lib/data";
import { DifficultyBadge, PageHead } from "../../components/ui";

type SortKey = "volume_desc" | "volume_asc" | "difficulty_asc" | "keyword_asc";

export default function CollectionPage() {
  const [items, setItems] = useState<SavedKeyword[]>([]);
  const [sort, setSort] = useState<SortKey>("volume_desc");
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setItems(loadCollection());
    setLoaded(true);
  }, []);

  const sorted = useMemo(() => {
    const arr = [...items];
    const by: Record<SortKey, (a: SavedKeyword, b: SavedKeyword) => number> = {
      volume_desc: (a, b) => b.volume - a.volume,
      volume_asc: (a, b) => a.volume - b.volume,
      difficulty_asc: (a, b) => a.diff - b.diff,
      keyword_asc: (a, b) => a.kw.localeCompare(b.kw),
    };
    return arr.sort(by[sort]);
  }, [items, sort]);

  const removeOne = (kw: string) => {
    removeSaved(kw);
    setItems(loadCollection());
  };

  const clearAll = () => {
    clearCollection();
    setItems([]);
  };

  const downloadCsv = () => {
    const csv = collectionCsv(sorted);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "localvolume-collection.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <PageHead
        title="My Collection"
        sub="Keywords you starred (★) anywhere on the site. Saved in your browser only — nothing is sent to a server. Volumes are the dataset volumes, labelled ESTIMATED / MODELLED on the keyword pages."
      />

      {!loaded ? (
        <p className="text-sm text-muted">Loading your collection…</p>
      ) : items.length === 0 ? (
        <div className="border border-line bg-white p-6 text-sm text-muted">
          Nothing saved yet. Star (★) any keyword in a search result, on a keyword page, or in a
          widget list and it will appear here.{" "}
          <Link href="/search" className="font-semibold text-navy hover:underline">
            Go to Keyword Search →
          </Link>
        </div>
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-2 text-[13px]">
            <label className="flex items-center gap-1.5">
              <span className="text-muted">Sort by</span>
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as SortKey)}
                className="border border-line bg-white px-2 py-1.5"
              >
                <option value="volume_desc">Volume — high to low</option>
                <option value="volume_asc">Volume — low to high</option>
                <option value="difficulty_asc">Difficulty — easy first</option>
                <option value="keyword_asc">Keyword A–Z</option>
              </select>
            </label>
            <button
              onClick={downloadCsv}
              className="ml-auto border border-navy bg-white px-3 py-1.5 font-semibold text-navy hover:bg-navy hover:text-white"
            >
              Export CSV ↓
            </button>
            <button
              onClick={clearAll}
              className="border border-line bg-white px-3 py-1.5 font-semibold text-navy hover:bg-paper"
            >
              Clear all
            </button>
          </div>

          <p className="mt-4 text-[13px] text-muted">
            {items.length} keyword{items.length === 1 ? "" : "s"} saved.
          </p>

          <div className="mt-2 overflow-x-auto border border-line bg-white">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Keyword</th>
                  <th className="num">Search volume / mo</th>
                  <th>Difficulty</th>
                  <th>Saved</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {sorted.map((item) => (
                  <tr key={item.kw}>
                    <td className="font-medium">
                      <Link href={`/keyword?q=${encodeURIComponent(item.kw)}`} className="text-navy hover:underline">
                        {item.kw}
                      </Link>
                    </td>
                    <td className="num tnum font-semibold">{fmt(item.volume)}</td>
                    <td>
                      <DifficultyBadge score={item.diff} />
                    </td>
                    <td className="text-muted">{new Date(item.savedAt).toLocaleString()}</td>
                    <td>
                      <button
                        onClick={() => removeOne(item.kw)}
                        className="font-semibold text-accent hover:underline"
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
