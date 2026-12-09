import Link from "next/link";
import { displayVolume, fmt, type KeywordRow } from "../lib/data";
import { DifficultyBadge } from "./ui";
import SaveButton from "./SaveButton";

/** A dense list widget for the keyword page: star, keyword link, volume,
 *  difficulty and trend per row. */
export function WidgetList({
  title,
  note,
  rows,
  empty,
}: {
  title: string;
  note?: string;
  rows: KeywordRow[];
  empty?: string;
}) {
  return (
    <section className="border border-line bg-white">
      <div className="border-b border-line bg-cream px-3 py-2">
        <h2 className="font-display text-[15px] font-bold text-navy">{title}</h2>
        {note && <p className="mt-0.5 text-xs text-muted">{note}</p>}
      </div>
      {rows.length === 0 ? (
        <p className="px-3 py-4 text-[13px] text-muted">{empty ?? "No matching keywords in the dataset."}</p>
      ) : (
        <ul>
          {rows.map((r, i) => (
            <li
              key={r.id}
              className={`flex items-center gap-2 px-3 py-2 text-[13px] hover:bg-paper ${
                i > 0 ? "border-t border-line" : ""
              }`}
            >
              <SaveButton kw={r.kw} volume={displayVolume(r)} diff={r.diff} />
              <Link href={`/keyword?q=${encodeURIComponent(r.kw)}`} className="min-w-0 flex-1 truncate font-medium text-navy hover:underline">
                {r.kw}
              </Link>
              <span className="tnum font-semibold">{fmt(displayVolume(r))}</span>
              <span className="hidden sm:inline">
                <DifficultyBadge score={r.diff} />
              </span>
              <span className="tnum w-10 text-right text-muted">{r.trend.toFixed(0)}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
