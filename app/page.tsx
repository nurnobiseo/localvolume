import Link from "next/link";
import SearchBox from "../components/SearchBox";
import { DataNote, KeywordTable, Stat } from "../components/ui";
import { CITIES, STATS, fmt, getCategories, getOpportunities } from "../lib/data";

export default function HomePage() {
  const topOpps = getOpportunities({ limit: 10 });
  const topCats = getCategories().slice(0, 10);
  const labelCounts = STATS.labelCounts;

  return (
    <div>
      <div className="mb-5">
        <p className="text-[11px] font-bold uppercase tracking-wide text-accent">
          USA-first · Zero paid APIs · Seed dataset, January 2025
        </p>
        <h1 className="mt-1 font-display text-3xl font-bold leading-tight text-navy">
          Keyword volume intelligence for US local markets
        </h1>
        <p className="mt-2 max-w-3xl text-[15px] text-muted">
          Type a service and a city — “plumber Austin”, “seo service Birmingham”, “deck builder
          Plano” — and see the volume, difficulty, trend and opportunity score from the dataset,
          with the label that says exactly how each number was produced.
        </p>
      </div>

      <SearchBox cities={CITIES} states={STATS.statesList} />

      <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Keywords in database" value={fmt(STATS.total)} sub="service + US city pairs" />
        <Stat label="Service categories" value={fmt(STATS.categories)} sub="e.g. plumber, seo service" />
        <Stat label="US cities covered" value={fmt(STATS.cities)} sub={`${STATS.states} states in the file`} />
        <Stat
          label="Average confidence"
          value={STATS.avgConfidence.toFixed(2)}
          sub={`median volume ${fmt(STATS.medianVolume)}/mo · range ${fmt(STATS.minVolume)}–${fmt(STATS.maxVolume)}`}
        />
      </div>

      <div className="mt-5">
        <DataNote />
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-5">
        <section className="lg:col-span-3">
          <div className="mb-3 flex items-baseline justify-between">
            <h2 className="font-display text-lg font-bold text-navy">Top opportunities right now</h2>
            <Link href="/opportunities" className="text-[13px] font-semibold text-accent hover:underline">
              Full ranking →
            </Link>
          </div>
          <p className="mb-3 text-[13px] text-muted">
            Ranked by opportunity score = volume ÷ difficulty. High volume, low difficulty first.
          </p>
          <KeywordTable rows={topOpps.map((o) => o.row)} showOpportunity />
        </section>

        <section className="lg:col-span-2">
          <div className="mb-3 flex items-baseline justify-between">
            <h2 className="font-display text-lg font-bold text-navy">Browse by category</h2>
            <Link href="/categories" className="text-[13px] font-semibold text-accent hover:underline">
              All {STATS.categories} →
            </Link>
          </div>
          <div className="border border-line bg-white">
            {topCats.map((c, i) => (
              <Link
                key={c.name}
                href={`/search?cat=${encodeURIComponent(c.name)}`}
                className={`flex items-center justify-between px-3 py-2.5 text-[13px] hover:bg-paper ${
                  i > 0 ? "border-t border-line" : ""
                }`}
              >
                <span>
                  <span className="font-semibold text-navy">{c.name}</span>{" "}
                  <span className="text-muted">· avg {fmt(c.avgVolume)}/mo</span>
                </span>
                <span className="tnum text-muted">{c.count} keywords</span>
              </Link>
            ))}
          </div>

          <h2 className="mb-3 mt-8 font-display text-lg font-bold text-navy">How to read a volume</h2>
          <div className="space-y-3 text-[13px] leading-relaxed">
            <div className="border border-line bg-white p-3">
              <strong className="text-navy">ACTUAL</strong> — multi-source verified figure.{" "}
              <span className="text-muted">
                No keyword in the current dataset carries this label (0 of 4,040).
              </span>
            </div>
            <div className="border border-line bg-white p-3">
              <strong className="text-navy">ESTIMATED</strong> — composite algorithm (trends +
              autocomplete + SERP proxy) with a confidence score.{" "}
              <span className="text-muted">{fmt(labelCounts.estimated ?? 0)} keywords.</span>
            </div>
            <div className="border border-line bg-white p-3">
              <strong className="text-navy">MODELLED</strong> — category benchmark + city
              population adjustment. A projection, with its period and confidence shown.{" "}
              <span className="text-muted">{fmt(labelCounts.modelled ?? 0)} keywords.</span>
            </div>
            <div className="border border-line bg-white p-3">
              <strong className="text-navy">Confidence</strong> — 0.90–1.00 Very High, 0.70–0.89
              High, 0.50–0.69 Medium, 0.30–0.49 Low, below 0.30 Very Low. Dataset average is{" "}
              {STATS.avgConfidence.toFixed(2)} (Medium/Low border).
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
