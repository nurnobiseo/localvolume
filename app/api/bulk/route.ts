import { NextResponse } from "next/server";
import { displayVolume, findBestMatch, findExact, opportunityScore } from "../../../lib/data";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }
  const keywords = (body as { keywords?: unknown }).keywords;
  if (!Array.isArray(keywords)) {
    return NextResponse.json({ error: "Body must be { keywords: string[] }." }, { status: 400 });
  }
  const list = keywords
    .filter((k): k is string => typeof k === "string")
    .map((k) => k.trim())
    .filter(Boolean)
    .slice(0, 50);

  const results = list.map((query) => {
    const exact = findExact(query);
    const row = exact ?? findBestMatch(query);
    return {
      query,
      found: row !== null,
      exact: exact !== null,
      row: row
        ? { ...row, volume: displayVolume(row), opportunity: Math.round(opportunityScore(row)) }
        : null,
    };
  });
  return NextResponse.json({
    results,
    total: results.length,
    found: results.filter((r) => r.found).length,
    missing: results.filter((r) => !r.found).length,
  });
}
