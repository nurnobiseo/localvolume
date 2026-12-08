import { NextResponse } from "next/server";
import { suggestLocal } from "../../../lib/data";

export const dynamic = "force-dynamic";

/** Live Google Autocomplete — the free suggest endpoint, no API key.
 *  On any failure, fall back to local prefix matches from the seed dataset,
 *  and say so in the response. Never invent suggestions. */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const q = (url.searchParams.get("q") ?? "").trim();
  if (!q) return NextResponse.json({ suggestions: [], source: "local" });

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 10000);
    const res = await fetch(
      `https://suggestqueries.google.com/complete/search?client=firefox&q=${encodeURIComponent(q)}`,
      {
        signal: controller.signal,
        headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36" },
      },
    );
    clearTimeout(timer);
    if (!res.ok) throw new Error(`autocomplete HTTP ${res.status}`);
    const data = (await res.json()) as unknown;
    const suggestions = Array.isArray(data) && Array.isArray(data[1])
      ? (data[1] as unknown[]).filter((s): s is string => typeof s === "string").slice(0, 10)
      : [];
    if (suggestions.length === 0) throw new Error("no suggestions returned");
    return NextResponse.json({ suggestions, source: "google" });
  } catch {
    return NextResponse.json({ suggestions: suggestLocal(q, 10), source: "local" });
  }
}
