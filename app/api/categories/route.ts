import { NextResponse } from "next/server";
import { getCategories, STATS } from "../../../lib/data";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({
    categories: getCategories(),
    total: STATS.categories,
  });
}
