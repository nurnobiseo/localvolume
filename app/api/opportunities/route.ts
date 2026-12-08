import { NextResponse } from "next/server";
import { getOpportunities } from "../../../lib/data";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const category = url.searchParams.get("category") ?? undefined;
  const state = url.searchParams.get("state") ?? undefined;
  const limit = Number(url.searchParams.get("limit") ?? "100") || 100;
  const opportunities = getOpportunities({ category, state, limit });
  return NextResponse.json({
    opportunities: opportunities.map((o) => ({
      row: { ...o.row, volume: o.volume, opportunity: Math.round(o.score) },
      volume: o.volume,
      score: o.score,
    })),
    total: opportunities.length,
  });
}
