import { NextResponse } from "next/server";
import { suggestLocal } from "../../../lib/data";

export const dynamic = "force-dynamic";

/** Dataset-only keyword suggestions. No external API, no Google
 *  Autocomplete — prefix, substring and token matches from the bundled
 *  seed dataset only. Never invents suggestions. */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const q = (url.searchParams.get("q") ?? "").trim();
  if (!q) return NextResponse.json({ suggestions: [], source: "dataset" });
  return NextResponse.json({ suggestions: suggestLocal(q, 10), source: "dataset" });
}
