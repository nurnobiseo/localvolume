"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { displayVolume, fmt, type KeywordIdea } from "../lib/data";
import { DifficultyBadge } from "./ui";
import SaveButton from "./SaveButton";

type SortKey = "similarity" | "volume" | "keyword";

const PAGE_SIZE = 10;

/** Keyword Surfer-style ideas table: Keyword / Similarity / Volume,
 *  sortable by each column, 10 per page. Similarity is a lexical score
 *  (shared words + same category/city) — NOT SERP overlap. */
export default function KeywordIdeas({ ideas }: { ideas: KeywordIdea[] }) {
  const [sortKey, setSortKey] = useState<SortKey>("similarity");
  const [dir, setDir] = useState<1 | -1>(-1);
  const [page, setPage] = useState(0);

  const sorted = useMemo(() => {
    const arr = [...ideas];
    const cmp: Record<SortKey, (a: KeywordIdea, b: KeywordIdea) => number> = {
      similarity: (a, b) => a.similarity - b.similarity,
      volume: (a, b) => displayVolume(a.row) - displayVolume(b.row),
      keyword: (a, b) => a.row.kw.localeCompare(b.row.kw),
    };
    arr.sort((a, b) => dir * cmp[sortKey](a, b));
    return arr;
  }, [ideas, sortKey, dir]);

  const pageCount = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount - 1);
  const rows = sorted.slice(safePage * PAGE_SIZE, safePage * PAGE_SIZE + PAGE_SIZE);

  const head = (key: SortKey, label: string, cls = "") => (
    <th className={cls}>
      <button
        type="button"
        onClick={() => {
          if (sortKey === key) setDir(dir === -1 ? 1 : -1);
          else {
            setSortKey(key);
            setDir(key === "keyword" ? 1 : -1);
          }
          setPage(0);
        }}
        className="font-semibold uppercase tracking-wide text-muted hover:text-navy"
      >
        {label} {sortKey === key ? (dir === -1 ? "↓" : "↑") : ""}
      </button>
    </th>
  );

  if (ideas.length === 0) {
    return (
      <p className="border border-line bg-white px-3 py-4 text-[13px] text-muted">
        No similar keywords in the dataset.
      </p>
    );
  }

  return (
    <div>
      <div className="overflow-x-auto border border-line bg-white">
        <table className="data-table">
          <thead>
            <tr>
              <th></th>
              {head("keyword", "Keyword")}
              {head("similarity", "Similarity", "num")}
              {head("volume", "Volume / mo", "num")}
              <th>Difficulty</th>
              <th className="num">Trend</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ row, similarity }) => (
              <tr key={row.id}>
                <td>
                  <SaveButton kw={row.kw} volume={displayVolume(row)} diff={row.diff} />
                </td>
                <td className="font-medium">
                  <Link href={`/keyword?q=${encodeURIComponent(row.kw)}`} className="text-navy hover:underline">
                    {row.kw}
                  </Link>
                </td>
                <td className="num">
                  <span className="tnum font-semibold">{Math.round(similarity * 100)}%</span>
                </td>
                <td className="num tnum font-semibold">{fmt(displayVolume(row))}</td>
                <td>
                  <DifficultyBadge score={row.diff} />
                </td>
                <td className="num tnum">{row.trend.toFixed(1)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-xs text-muted">
        Similarity is lexical — shared words with the seed keyword, plus a bonus for the
        same category or city. It is not SERP overlap: the dataset has no ranking data.
      </p>
      {pageCount > 1 && (
        <div className="mt-3 flex items-center gap-2 text-[13px]">
          <button
            disabled={safePage === 0}
            onClick={() => setPage(Math.max(0, safePage - 1))}
            className="border border-line bg-white px-3 py-1.5 font-semibold disabled:opacity-40"
          >
            ← Previous 10
          </button>
          <button
            disabled={safePage >= pageCount - 1}
            onClick={() => setPage(Math.min(pageCount - 1, safePage + 1))}
            className="border border-line bg-white px-3 py-1.5 font-semibold disabled:opacity-40"
          >
            Next 10 →
          </button>
          <span className="text-muted">
            Page {safePage + 1} of {pageCount} · {sorted.length} ideas
          </span>
        </div>
      )}
    </div>
  );
}
