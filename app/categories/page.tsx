import Link from "next/link";
import { DataNote, PageHead } from "../../components/ui";
import { fmt, getCategories } from "../../lib/data";

export default function CategoriesPage() {
  const cats = getCategories();
  return (
    <div>
      <PageHead
        title="Categories"
        sub="421 service and product categories derived from the 4,040 keywords — the category is the keyword with its city removed. Each row shows how many city keywords it covers, its average volume and its strongest keyword."
      />
      <div className="overflow-x-auto border border-line bg-white">
        <table className="data-table">
          <thead>
            <tr>
              <th>Category</th>
              <th className="num">Keywords</th>
              <th className="num">Avg volume / mo</th>
              <th className="num">Avg difficulty</th>
              <th>Top keyword</th>
              <th className="num">Top volume</th>
            </tr>
          </thead>
          <tbody>
            {cats.map((c) => (
              <tr key={c.name}>
                <td className="font-medium">
                  <Link href={`/search?cat=${encodeURIComponent(c.name)}`} className="text-navy hover:underline">
                    {c.name}
                  </Link>
                </td>
                <td className="num tnum">{c.count}</td>
                <td className="num tnum">{fmt(c.avgVolume)}</td>
                <td className="num tnum">{c.avgDifficulty}</td>
                <td>
                  <Link href={`/keyword?q=${encodeURIComponent(c.topKeyword)}`} className="text-navy hover:underline">
                    {c.topKeyword}
                  </Link>
                </td>
                <td className="num tnum font-semibold">{fmt(c.topVolume)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-6">
        <DataNote compact />
      </div>
    </div>
  );
}
