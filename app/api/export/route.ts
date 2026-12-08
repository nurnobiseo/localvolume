import { searchKeywords, toCsv } from "../../../lib/data";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const q = url.searchParams.get("q") ?? undefined;
  const city = url.searchParams.get("city") ?? undefined;
  const state = url.searchParams.get("state") ?? undefined;
  const cat = url.searchParams.get("cat") ?? undefined;
  const label = url.searchParams.get("label") ?? undefined;
  const sort = url.searchParams.get("sort") ?? "volume_desc";
  const { rows, total } = searchKeywords({ q, city, state, cat, label, sort, limit: 5000, offset: 0 });
  const csv = toCsv(rows);
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="localvolume-keywords.csv"',
      "X-Total-Rows": String(total),
    },
  });
}
