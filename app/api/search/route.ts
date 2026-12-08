import { NextResponse } from "next/server";
import { displayVolume, opportunityScore, searchKeywords } from "../../../lib/data";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const q = url.searchParams.get("q") ?? undefined;
  const city = url.searchParams.get("city") ?? undefined;
  const state = url.searchParams.get("state") ?? undefined;
  const cat = url.searchParams.get("cat") ?? undefined;
  const label = url.searchParams.get("label") ?? undefined;
  const sort = url.searchParams.get("sort") ?? "volume_desc";
  const limit = Number(url.searchParams.get("limit") ?? "100") || 100;
  const offset = Number(url.searchParams.get("offset") ?? "0") || 0;

  const { rows, total } = searchKeywords({ q, city, state, cat, label, sort, limit, offset });
  return NextResponse.json({
    rows: rows.map((r) => ({
      ...r,
      volume: displayVolume(r),
      opportunity: Math.round(opportunityScore(r)),
    })),
    total,
    limit,
    offset,
  });
}
