import type { Metadata } from "next";
import Link from "next/link";
import MobileNav from "../components/MobileNav";
import "./globals.css";

export const metadata: Metadata = {
  title: "LocalVolume — USA Local Keyword Volume Intelligence",
  description:
    "Search 4,040 USA local keywords for volume, difficulty and opportunity. Estimated and modelled volumes, labelled honestly. No paid APIs, free to use.",
};

const NAV = [
  { section: "Research" },
  { href: "/search", label: "Keyword Search" },
  { href: "/bulk", label: "Bulk Search" },
  { href: "/opportunities", label: "Opportunities" },
  { href: "/categories", label: "Categories" },
  { href: "/collection", label: "My Collection" },
  { section: "Account" },
  { href: "/history", label: "Search History" },
  { href: "/pricing", label: "Pricing — Free" },
  { href: "/login", label: "Log in" },
  { href: "/signup", label: "Sign up" },
];

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Space+Grotesk:wght@500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-paper text-ink antialiased">
        <header className="relative bg-navy text-white">
          <div className="mx-auto flex max-w-[1400px] items-center gap-6 px-4 py-3">
            <Link href="/" className="flex items-baseline gap-2">
              <span className="inline-block h-3 w-3 bg-accent" aria-hidden />
              <span className="font-display text-lg font-bold tracking-tight">
                LocalVolume
              </span>
            </Link>
            <span className="hidden text-xs text-white/70 md:inline">
              USA local keyword volume intelligence
            </span>
            <nav className="ml-auto hidden items-center gap-1 text-[13px] md:flex">
              <Link href="/search" className="px-2 py-1 hover:bg-navyLight">Keyword Search</Link>
              <Link href="/bulk" className="px-2 py-1 hover:bg-navyLight">Bulk</Link>
              <Link href="/opportunities" className="px-2 py-1 hover:bg-navyLight">Opportunities</Link>
              <Link href="/login" className="ml-2 border border-white/40 px-3 py-1 font-semibold hover:bg-white hover:text-navy">
                Log in
              </Link>
              <Link href="/signup" className="bg-accent px-3 py-1 font-semibold text-white hover:bg-accentDark">
                Sign up free
              </Link>
            </nav>
            <MobileNav />
          </div>
        </header>

        <div className="mx-auto flex max-w-[1400px] items-start">
          <aside className="sticky top-0 hidden w-56 shrink-0 border-r border-line bg-cream px-3 py-5 md:block">
            <nav className="space-y-0.5 text-[13px]">
              {NAV.map((item, i) =>
                "section" in item ? (
                  <div key={i} className="pb-1 pt-4 text-[11px] font-bold uppercase tracking-wide text-muted first:pt-0">
                    {item.section}
                  </div>
                ) : (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="block border-l-2 border-transparent px-3 py-1.5 text-navy hover:border-accent hover:bg-paper"
                  >
                    {item.label}
                  </Link>
                ),
              )}
            </nav>
            <div className="mt-6 border border-line bg-paper p-3 text-xs leading-relaxed text-muted">
              <strong className="text-navy">4,040 keywords.</strong> 421 service categories.
              83 US cities. Volumes labelled ESTIMATED or MODELLED — never presented as live
              Google data.
            </div>
          </aside>

          <main className="min-w-0 flex-1 px-4 py-6 md:px-6">{children}</main>
        </div>

        <footer className="border-t border-line bg-cream">
          <div className="mx-auto max-w-[1400px] px-4 py-4 text-xs text-muted">
            <strong className="text-navy">LocalVolume</strong> — USA-first local search
            volume intelligence. Free to use, no card, no trial. No DataForSEO, Ahrefs, SEMrush or
            SerpApi data is used anywhere. Volumes come from the seed dataset and are labelled
            ESTIMATED / MODELLED with confidence scores.
          </div>
        </footer>
      </body>
    </html>
  );
}
