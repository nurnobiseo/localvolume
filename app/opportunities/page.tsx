"use client";
import { useEffect, useState } from "react";
import { DataNote, KeywordTable, PageHead } from "../../components/ui";
import { STATS } from "../../lib/data";
import type { KeywordRow } from "../../lib/data";

interface Opp {
  row: KeywordRow;
  volume: number;
  score: number;
}

export default function OpportunitiesPage() {
  const [category, setCategory] = useState("");
  const [state, setState] = useState("");
  const [limit, setLimit] = useState(50);
  const [opps, setOpps] = useState<Opp[]>([]);
  const [categories, setCategories] = useState<{ name: string; count: number }[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/categories");
        const data = await res.json();
        setCategories(Array.isArray(data.categories) ? data.categories : []);
      } catch { /* ignore */ }
    })();
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const p = new URLSearchParams();
        if (category) p.set("category", category);
        if (state) p.set("state", state);
        p.set("limit", String(limit));
        const res = await fetch(`/api/opportunities?${p.toString()}`);
        const data = await res.json();
        if (!cancelled) setOpps(Array.isArray(data.opportunities) ? data.opportunities : []);
      } catch {
        if (!cancelled) setOpps([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [category, state, limit]);

  return (
    <div>
      <PageHead
        title="Keyword Opportunities"
        sub="Opportunity score = volume ÷ difficulty. High volume with low difficulty ranks first — the keywords where a local business can win fastest. Scores come from the seed dataset volumes, labelled ESTIMATED or MODELLED."
      />
      <div className="mb-4 flex flex-wrap items-center gap-2 text-[13px]">
        <label className="flex items-center gap-1.5">
          <span className="text-muted">Category</span>
          <select value={category} onChange={(e) => setCategory(e.target.value)} className="border border-line bg-white px-2 py-1.5">
            <option value="">All categories</option>
            {categories.map((c) => <option key={c.name} value={c.name}>{c.name} ({c.count})</option>)}
          </select>
        </label>
        <label className="flex items-center gap-1.5">
          <span className="text-muted">State</span>
          <select value={state} onChange={(e) => setState(e.target.value)} className="border border-line bg-white px-2 py-1.5">
            <option value="">All states</option>
            {STATS.statesList.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </label>
        <label className="flex items-center gap-1.5">
          <span className="text-muted">Show</span>
          <select value={limit} onChange={(e) => setLimit(Number(e.target.value))} className="border border-line bg-white px-2 py-1.5">
            <option value={25}>Top 25</option>
            <option value={50}>Top 50</option>
            <option value={100}>Top 100</option>
          </select>
        </label>
      </div>
      <p className="mb-2 text-[13px] text-muted">
        {loading ? "Ranking opportunities…" : `${opps.length} opportunities ranked.`}
      </p>
      <KeywordTable rows={opps.map((o) => o.row)} showOpportunity />
      <div className="mt-6">
        <DataNote compact />
      </div>
    </div>
  );
}
