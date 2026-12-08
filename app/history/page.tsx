"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { PageHead } from "../../components/ui";

interface Entry {
  q: string;
  city: string;
  state: string;
  count: number;
  at: string;
}

export default function HistoryPage() {
  const [entries, setEntries] = useState<Entry[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("ssc-history");
      setEntries(raw ? (JSON.parse(raw) as Entry[]) : []);
    } catch { setEntries([]); }
  }, []);

  const clear = () => {
    try { localStorage.removeItem("ssc-history"); } catch { /* ignore */ }
    setEntries([]);
  };

  return (
    <div>
      <PageHead
        title="Search History"
        sub="Your recent searches on this device, saved in your browser only. Click any row to re-run it. Nothing here is sent to a server."
      />
      {entries.length === 0 ? (
        <div className="border border-line bg-white p-6 text-sm text-muted">
          No searches yet. Run a search from the <Link href="/search" className="font-semibold text-navy hover:underline">Keyword Search</Link> page and it will appear here.
        </div>
      ) : (
        <>
          <div className="overflow-x-auto border border-line bg-white">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Search</th>
                  <th>City</th>
                  <th>State</th>
                  <th className="num">Results</th>
                  <th>When</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {entries.map((e, i) => {
                  const p = new URLSearchParams();
                  if (e.q) p.set("q", e.q);
                  if (e.city) p.set("city", e.city);
                  if (e.state) p.set("state", e.state);
                  return (
                    <tr key={i}>
                      <td className="font-medium">{e.q || "— (browse all)"}</td>
                      <td>{e.city || "—"}</td>
                      <td>{e.state || "—"}</td>
                      <td className="num tnum">{e.count.toLocaleString("en-US")}</td>
                      <td className="text-muted">{new Date(e.at).toLocaleString()}</td>
                      <td>
                        <Link href={`/search?${p.toString()}`} className="font-semibold text-accent hover:underline">
                          Re-run →
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <button onClick={clear} className="mt-4 border border-line bg-white px-4 py-2 text-[13px] font-semibold text-navy hover:bg-paper">
            Clear history
          </button>
        </>
      )}
    </div>
  );
}
