import Link from "next/link";
import { confidenceWord, displayVolume, fmt, type KeywordRow, type VolumeLabel } from "../lib/data";
import SaveButton from "./SaveButton";

/* Shared presentational pieces — plain, dense, tool-like. No decoration. */

export function DifficultyBadge({ score }: { score: number }) {
  const cls =
    score <= 30
      ? "bg-green-100 text-green-800 border-green-300"
      : score <= 60
        ? "bg-yellow-100 text-yellow-800 border-yellow-300"
        : "bg-red-100 text-red-800 border-red-300";
  const word = score <= 30 ? "Easy" : score <= 60 ? "Medium" : "Hard";
  return (
    <span className={`inline-block border px-1.5 py-0.5 text-xs font-semibold tnum ${cls}`}>
      {score} · {word}
    </span>
  );
}

export function LabelBadge({ label }: { label: VolumeLabel }) {
  const cls =
    label === "actual"
      ? "bg-navy text-white border-navy"
      : label === "estimated"
        ? "bg-amber-100 text-amber-900 border-amber-400"
        : "bg-stone-200 text-stone-700 border-stone-400";
  return (
    <span className={`inline-block border px-1.5 py-0.5 text-[11px] font-bold uppercase tracking-wide ${cls}`}>
      {label}
    </span>
  );
}

export function VolumeBar({ value, max }: { value: number; max: number }) {
  const pct = max > 0 ? Math.max(2, Math.min(100, Math.round((value / max) * 100))) : 0;
  return (
    <div className="flex items-center gap-2">
      <span className="tnum font-semibold">{fmt(value)}</span>
      <span className="inline-block h-2 w-20 bg-stone-200 align-middle">
        <span className="block h-2 bg-navy" style={{ width: `${pct}%` }} />
      </span>
    </div>
  );
}

export function KeywordTable({ rows, showOpportunity = false }: { rows: KeywordRow[]; showOpportunity?: boolean }) {
  const maxVolume = rows.reduce((m, r) => Math.max(m, displayVolume(r)), 0);
  if (rows.length === 0) {
    return (
      <div className="border border-line bg-cream p-6 text-sm text-muted">
        No keywords match. Try a shorter word — for example “plumber”, “seo service” or “deck builder”.
      </div>
    );
  }
  return (
    <div className="overflow-x-auto border border-line bg-white">
      <table className="data-table">
        <thead>
          <tr>
            <th></th>
            <th>Keyword</th>
            <th>Category</th>
            <th>City</th>
            <th>State</th>
            <th className="num">Volume / mo</th>
            <th>Label</th>
            <th className="num">Confidence</th>
            <th>Difficulty</th>
            <th className="num">Trend</th>
            <th className="num">SERP results</th>
            <th className="num">Autocomplete</th>
            {showOpportunity && <th className="num">Opportunity</th>}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => {
            const vol = displayVolume(r);
            return (
              <tr key={r.id}>
                <td>
                  <SaveButton kw={r.kw} volume={vol} diff={r.diff} />
                </td>
                <td className="font-medium">
                  <Link href={`/keyword?q=${encodeURIComponent(r.kw)}`} className="text-navy hover:underline">
                    {r.kw}
                  </Link>
                  {r.va !== null && (
                    <div className="text-[11px] text-muted">actual in file: {fmt(r.va)}</div>
                  )}
                </td>
                <td className="text-muted">{r.cat}</td>
                <td>{r.city}</td>
                <td className="tnum">{r.state}</td>
                <td className="num">
                  <VolumeBar value={vol} max={maxVolume} />
                </td>
                <td>
                  <LabelBadge label={r.label} />
                </td>
                <td className="num">
                  <span className="tnum">{r.conf.toFixed(2)}</span>{" "}
                  <span className="text-muted">({confidenceWord(r.conf)})</span>
                </td>
                <td>
                  <DifficultyBadge score={r.diff} />
                </td>
                <td className="num tnum">{r.trend.toFixed(1)}</td>
                <td className="num tnum">{r.serp !== null ? fmt(r.serp) : "—"}</td>
                <td className="num tnum">{r.ac}</td>
                {showOpportunity && (
                  <td className="num tnum font-semibold">{fmt(Math.round(vol / Math.max(r.diff, 1)))}</td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export function Stat({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="border border-line bg-white px-4 py-3">
      <div className="text-[11px] font-semibold uppercase tracking-wide text-muted">{label}</div>
      <div className="font-display text-2xl font-bold text-navy tnum">{value}</div>
      {sub && <div className="text-xs text-muted">{sub}</div>}
    </div>
  );
}

export function PageHead({ title, sub }: { title: string; sub?: string }) {
  return (
    <div className="mb-5 border-b-2 border-navy pb-3">
      <h1 className="break-words font-display text-xl font-bold text-navy sm:text-2xl">{title}</h1>
      {sub && <p className="mt-1 max-w-3xl text-sm text-muted">{sub}</p>}
    </div>
  );
}

/** The honest-data notice shown wherever volumes appear. */
export function DataNote({ compact = false }: { compact?: boolean }) {
  return (
    <div className="border border-amber-400 bg-amber-50 px-4 py-3 text-[13px] leading-relaxed">
      <strong className="text-navy">About these volumes — read first.</strong>{" "}
      Every volume on this site comes from the seed dataset (4,040 USA local keywords, January 2025).
      Each number is labelled <strong>ESTIMATED</strong> or <strong>MODELLED</strong> with its confidence
      score and method — these are <strong>not live Google search volumes</strong> and no paid keyword
      API (DataForSEO, Ahrefs, SEMrush, SerpApi) is used anywhere here. A few city/state pairs in
      the source file are mismatched (for example “deck builder Plano” is listed under NC, but Plano
      is in Texas); they are shown exactly as filed, not silently corrected.
      {!compact && (
        <>
          {" "}Use the labels and confidence scores to judge a keyword — a MODELLED volume at 0.30
          confidence is a rough projection, not a fact.
        </>
      )}
    </div>
  );
}
