"use client";
import { useState } from "react";
import { DataNote, KeywordTable, PageHead } from "../../components/ui";
import type { KeywordRow } from "../../lib/data";

interface BulkResult {
  query: string;
  found: boolean;
  row: KeywordRow | null;
}

const SAMPLE = [
  "plumber Austin",
  "seo service Birmingham",
  "deck builder Plano",
  "immigration lawyer Cary",
  "dog food Oklahoma City",
  "not a real keyword xyz",
].join("\n");

export default function BulkPage() {
  const [text, setText] = useState("");
  const [results, setResults] = useState<BulkResult[]>([]);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  const run = async () => {
    const keywords = text.split("\n").map((s) => s.trim()).filter(Boolean).slice(0, 50);
    if (keywords.length === 0) { setMsg("Paste at least one keyword — one per line."); return; }
    setBusy(true); setMsg(""); setResults([]);
    try {
      const res = await fetch("/api/bulk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ keywords }),
      });
      const data = await res.json();
      setResults(Array.isArray(data.results) ? data.results : []);
      setMsg(`${data.found ?? 0} of ${keywords.length} found in the dataset.`);
    } catch {
      setMsg("The bulk check failed. Try again.");
    } finally {
      setBusy(false);
    }
  };

  const downloadCsv = () => {
    const header = "query,found,keyword,category,city,state,volume,volume_label,confidence,difficulty,trend_interest,serp_count,autocomplete_count";
    const lines = results.map((r) => {
      const row = r.row;
      const cell = (v: string | number | null | undefined) => {
        if (v === null || v === undefined) return "";
        const s = String(v);
        return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
      };
      return [
        r.query, r.found ? "yes" : "no", row?.kw ?? "", row?.cat ?? "", row?.city ?? "",
        row?.state ?? "", row ? (row.ve ?? row.vm ?? row.va ?? "") : "",
        row?.label ?? "", row?.conf ?? "", row?.diff ?? "", row?.trend ?? "",
        row?.serp ?? "", row?.ac ?? "",
      ].map(cell).join(",");
    });
    const blob = new Blob([[header, ...lines].join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "localvolume-bulk-results.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const foundRows = results.filter((r) => r.row).map((r) => r.row as KeywordRow);
  const missing = results.filter((r) => !r.found);

  return (
    <div>
      <PageHead
        title="Bulk Search"
        sub="Paste up to 50 keywords, one per line. Each one is looked up in the 4,040-keyword seed dataset — exact match first, then the closest partial match. Keywords not in the dataset are reported as not found, never invented."
      />
      <div className="grid gap-5 lg:grid-cols-2">
        <div>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={14}
            placeholder={"plumber Austin\nseo service Birmingham\ndeck builder Plano\n…one keyword per line, up to 50"}
            className="w-full border border-line bg-white p-3 font-mono text-[13px]"
          />
          <div className="mt-3 flex gap-2">
            <button onClick={() => void run()} disabled={busy} className="bg-accent px-5 py-2.5 font-semibold text-white hover:bg-accentDark disabled:opacity-50">
              {busy ? "Checking…" : "Check keywords"}
            </button>
            <button onClick={() => setText(SAMPLE)} className="border border-line bg-white px-4 py-2.5 font-semibold text-navy hover:bg-paper">
              Fill sample
            </button>
            {results.length > 0 && (
              <button onClick={downloadCsv} className="border border-navy bg-white px-4 py-2.5 font-semibold text-navy hover:bg-navy hover:text-white">
                Export CSV ↓
              </button>
            )}
          </div>
          {msg && <p className="mt-3 text-[13px] text-muted">{msg}</p>}
          {missing.length > 0 && (
            <div className="mt-4 border border-line bg-white p-3 text-[13px]">
              <strong className="text-navy">Not found in the dataset ({missing.length}):</strong>
              <ul className="mt-1 list-disc pl-5 text-muted">
                {missing.map((m) => <li key={m.query}>{m.query}</li>)}
              </ul>
            </div>
          )}
        </div>
        <div>
          <h2 className="mb-2 font-display text-base font-bold text-navy">Results</h2>
          {results.length === 0 ? (
            <p className="text-[13px] text-muted">No bulk check run yet. Results appear here with volume, label, confidence and difficulty for each found keyword.</p>
          ) : (
            <KeywordTable rows={foundRows} />
          )}
        </div>
      </div>
      <div className="mt-6">
        <DataNote compact />
      </div>
    </div>
  );
}
