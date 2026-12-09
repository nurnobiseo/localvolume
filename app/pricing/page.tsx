import Link from "next/link";
import { PageHead } from "../../components/ui";

const INCLUDED = [
  "Keyword Search — all 4,040 USA local keywords",
  "Bulk Search — up to 50 keywords at once",
  "Opportunities — ranked by volume ÷ difficulty",
  "Categories — 421 service categories with averages",
  "Search History — saved in your browser",
  "CSV export on every results page",
  "Dataset-only keyword suggestions — no external API",
  "Keyword detail pages with related, long-tail and idea lists",
  "My Collection — star keywords, export CSV",
  "Volume labels (ACTUAL / ESTIMATED / MODELLED) with confidence scores",
  "No account needed for any of the above",
];

export default function PricingPage() {
  return (
    <div>
      <PageHead
        title="Pricing — Free"
        sub="LocalVolume is free to use. No trial period, no card, no paywall. An account is optional — it only saves your search history to your profile."
      />
      <div className="max-w-xl border-2 border-navy bg-white">
        <div className="border-b border-line bg-navy px-5 py-4 text-white">
          <div className="font-display text-xl font-bold">Free — forever</div>
          <div className="text-sm text-white/80">Everything included. $0 / month.</div>
        </div>
        <ul className="px-5 py-4 text-[14px]">
          {INCLUDED.map((item) => (
            <li key={item} className="flex gap-2 border-b border-line py-2 last:border-b-0">
              <span className="font-bold text-accent">—</span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
        <div className="flex gap-2 border-t border-line px-5 py-4">
          <Link href="/search" className="bg-accent px-5 py-2.5 font-semibold text-white hover:bg-accentDark">
            Start searching
          </Link>
          <Link href="/signup" className="border border-navy px-5 py-2.5 font-semibold text-navy hover:bg-navy hover:text-white">
            Create a free account
          </Link>
        </div>
      </div>
      <p className="mt-5 max-w-xl text-[13px] leading-relaxed text-muted">
        Why free? The volumes come from a fixed seed dataset, not a paid keyword API — there is
        no per-lookup cost to pass on. If live Google data or multi-user agency features are added
        later, they will be announced here first; nothing you use today will be taken behind a
        paywall without notice.
      </p>
    </div>
  );
}
