"use client";
import Link from "next/link";
import { useEffect, useState } from "react";

const LINKS = [
  { href: "/search", label: "Keyword Search" },
  { href: "/bulk", label: "Bulk Search" },
  { href: "/opportunities", label: "Opportunities" },
  { href: "/categories", label: "Categories" },
  { href: "/collection", label: "My Collection" },
  { href: "/history", label: "Search History" },
  { href: "/pricing", label: "Pricing — Free" },
  { href: "/login", label: "Log in" },
  { href: "/signup", label: "Sign up free" },
];

/** Mobile hamburger menu. Visible only below the md breakpoint; the panel
 *  drops down directly under the header, full width, navy background.
 *  The panel is absolutely positioned against the relative <header>. */
export default function MobileNav() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open ]);

  return (
    <>
      <button
        type="button"
        aria-expanded={open}
        aria-label={open ? "Close menu" : "Open menu"}
        onClick={() => setOpen((v) => !v)}
        className="ml-auto flex min-h-[44px] items-center gap-1.5 px-3 py-2 text-sm font-semibold text-white hover:bg-navyLight md:hidden"
      >
        <span aria-hidden className="text-lg leading-none">
          ≡
        </span>
        Menu
      </button>
      {open && (
        <nav className="absolute inset-x-0 top-full z-50 border-t border-white/20 bg-navy md:hidden">
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              className="flex min-h-[44px] items-center border-b border-white/10 px-4 py-2.5 text-sm font-medium text-white hover:bg-navyLight"
            >
              {l.label}
            </Link>
          ))}
        </nav>
      )}
    </>
  );
}
