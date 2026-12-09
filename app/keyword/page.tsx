import Link from "next/link";
import SearchBox from "../../components/SearchBox";
import KeywordIdeas from "../../components/KeywordIdeas";
import { WidgetList } from "../../components/KeywordWidgets";
import SaveButton from "../../components/SaveButton";
import { DataNote, DifficultyBadge, LabelBadge, PageHead } from "../../components/ui";
import {
  CITIES,
  STATS,
  confidenceWord,
  displayVolume,
  findBestMatch,
  findExact,
  fmt,
  getKeywordIdeas,
  getLongTailKeywords,
  getPeopleAlsoSearch,
  getRelatedKeywords,
  getSameCityOtherServices,
  getSameServiceOtherCities,
  suggestLocal,
} from "../../lib/data";

function Metric({
  label,
  children,
  sub,
}: {
  label: string;
  children: React.ReactNode;
  sub?: string;
}) {
  return (
    <div className="border border-line bg-white px-3 py-2.5 md:px-4 md:py-3">
      <div className="text-[11px] font-semibold uppercase tracking-wide text-muted">{label}</div>
      <div className="mt-1 font-display text-lg font-bold text-navy tnum sm:text-xl">{children}</div>
      {sub && <div className="mt-0.5 text-xs text-muted">{sub}</div>}
    </div>
  );
}

export default function KeywordPage({ searchParams }: { searchParams: { q?: string } }) {
  const q = (searchParams.q ?? "").trim();
  const row = q ? findExact(q) : null;

  if (!q || !row) {
    const best = q ? findBestMatch(q) : null;
    const suggestions = q ? suggestLocal(q, 10) : [];
    return (
      <div>
        <PageHead
          title={q ? `“${q}” not in the dataset` : "Keyword detail"}
          sub="Every volume on this site comes from the seed dataset of 4,040 USA local keywords. If a keyword is not in the file, no volume is shown for it — nothing is invented."
        />
        <SearchBox cities={CITIES} states={STATS.statesList} initialQ={q} />
        <div className="mt-6 border border-line bg-white p-6">
          <p className="text-sm leading-relaxed">
            {q ? (
              <>
                We do not have a volume for <strong className="text-navy">“{q}”</strong> in the
                dataset, so no number is shown. Try one of the closest matches below, or a shorter
                word such as “plumber”, “seo service” or “deck builder”.
              </>
            ) : (
              <>Type a keyword above to see its volume, difficulty and related keywords.</>
            )}
          </p>
          {(best || suggestions.length > 0) && (
            <div className="mt-4">
              <h2 className="font-display text-[15px] font-bold text-navy">Closest matches in the dataset</h2>
              <ul className="mt-2 space-y-1.5 text-[13px]">
                {best && (
                  <li>
                    <Link href={`/keyword?q=${encodeURIComponent(best.kw)}`} className="font-semibold text-accent hover:underline">
                      {best.kw}
                    </Link>{" "}
                    <span className="text-muted">
                      — {fmt(displayVolume(best))}/mo · difficulty {best.diff} · {best.label}
                    </span>
                  </li>
                )}
                {suggestions
                  .filter((s) => !best || s.toLowerCase() !== best.kw.toLowerCase())
                  .map((s) => (
                    <li key={s}>
                      <Link href={`/keyword?q=${encodeURIComponent(s)}`} className="font-medium text-navy hover:underline">
                        {s}
                      </Link>
                    </li>
                  ))}
              </ul>
            </div>
          )}
        </div>
        <div className="mt-6">
          <DataNote compact />
        </div>
      </div>
    );
  }

  const vol = displayVolume(row);
  const trendPct = Math.max(2, Math.min(100, Math.round(row.trend)));
  const related = getRelatedKeywords(row, 10);
  const alsoSearch = getPeopleAlsoSearch(row, 10);
  const longTail = getLongTailKeywords(row, 10);
  const ideas = getKeywordIdeas(row, 200);
  const sameService = getSameServiceOtherCities(row, 8);
  const sameCity = getSameCityOtherServices(row, 8);

  return (
    <div>
      <PageHead
        title={row.kw}
        sub={`${row.cat} · ${row.city}, ${row.state} — one keyword from the seed dataset, with its volume label, confidence and difficulty.`}
      />

      <SearchBox cities={CITIES} states={STATS.statesList} initialQ={row.kw} />

      {/* Keywords Everywhere-style metrics bar */}
      <div className="mt-5">
        <div className="flex items-center gap-2">
          <h2 className="font-display text-lg font-bold text-navy">Keyword overview</h2>
          <SaveButton kw={row.kw} volume={vol} diff={row.diff} />
          <span className="text-xs text-muted">Save to My Collection</span>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Metric label="Search volume / mo" sub={`label: ${row.label.toUpperCase()}`}>
            {fmt(vol)}
          </Metric>
          <Metric label="Difficulty" sub="modelled from the dataset">
            <DifficultyBadge score={row.diff} />
          </Metric>
          <Metric label="Trend (0–100)" sub="interest score in the file — not a monthly chart">
            <span className="flex items-center gap-2">
              <span className="inline-block h-2 w-20 bg-stone-200 align-middle">
                <span className="block h-2 bg-navy" style={{ width: `${trendPct}%` }} />
              </span>
              {row.trend.toFixed(1)}
            </span>
          </Metric>
          <Metric label="Volume label" sub={`confidence ${row.conf.toFixed(2)} (${confidenceWord(row.conf)})`}>
            <LabelBadge label={row.label} />
          </Metric>
          <Metric label="SERP results" sub="as recorded in the file">
            {row.serp !== null ? fmt(row.serp) : "—"}
          </Metric>
          <Metric label="Autocomplete count" sub="as recorded in the file">
            {row.ac}
          </Metric>
          <Metric label="CPC" sub="no CPC data in the dataset">
            N/A
          </Metric>
          <Metric label="Method" sub="how the volume was produced">
            <span className="font-sans text-[13px] font-medium leading-snug">{row.method}</span>
          </Metric>
        </div>
      </div>

      <div className="mt-6">
        <DataNote compact />
      </div>

      {/* Widgets */}
      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        <WidgetList
          title="Related keywords"
          note="Same category and/or same city, ranked by volume."
          rows={related}
        />
        <WidgetList
          title="People also search for"
          note="Dataset rows sharing a word or the category — derived from the dataset, not Google's “People also search for”."
          rows={alsoSearch}
        />
        <WidgetList
          title="Long-tail keywords"
          note={`Keywords containing “${row.cat}” with 3+ words, ranked by volume.`}
          rows={longTail}
        />
      </div>

      {/* Keyword ideas — Surfer style */}
      <section className="mt-8">
        <div className="mb-3 flex items-baseline justify-between">
          <h2 className="font-display text-lg font-bold text-navy">Keyword ideas</h2>
          <span className="text-[13px] text-muted">Click a column to sort · 10 per page</span>
        </div>
        <KeywordIdeas ideas={ideas} />
      </section>

      {/* Cross-sections */}
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <WidgetList
          title={`Same service, other cities — ${row.cat}`}
          note="The same service in other US cities, ranked by volume."
          rows={sameService}
          empty="No other cities for this service in the dataset."
        />
        <WidgetList
          title={`Same city, other services — ${row.city}`}
          note="Other services searched in the same city, ranked by volume."
          rows={sameCity}
          empty="No other services for this city in the dataset."
        />
      </div>

      <p className="mt-8 text-[13px]">
        <Link href={`/search?q=${encodeURIComponent(row.kw)}`} className="font-semibold text-accent hover:underline">
          See “{row.kw}” in full search results →
        </Link>
      </p>
    </div>
  );
}
