"use client";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

/** Main search box: keyword + city + state, with live Google Autocomplete
 *  suggestions (free endpoint, via /api/suggestions) and local fallback. */
export default function SearchBox({ cities, states, initialQ = "", initialCity = "", initialState = "" }: {
  cities: string[];
  states: string[];
  initialQ?: string;
  initialCity?: string;
  initialState?: string;
}) {
  const router = useRouter();
  const [q, setQ] = useState(initialQ);
  const [city, setCity] = useState(initialCity);
  const [state, setState] = useState(initialState);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [open, setOpen] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (timer.current) clearTimeout(timer.current);
    if (q.trim().length < 2) { setSuggestions([]); return; }
    timer.current = setTimeout(async () => {
      try {
        const res = await fetch(`/api/suggestions?q=${encodeURIComponent(q.trim())}`);
        const data = await res.json();
        setSuggestions(Array.isArray(data.suggestions) ? data.suggestions.slice(0, 8) : []);
        setOpen(true);
      } catch { setSuggestions([]); }
    }, 300);
    return () => { if (timer.current) clearTimeout(timer.current); };
  }, [q]);

  const go = (keyword?: string) => {
    const params = new URLSearchParams();
    const kw = (keyword ?? q).trim();
    if (kw) params.set("q", kw);
    if (city.trim()) params.set("city", city.trim());
    if (state) params.set("state", state);
    setOpen(false);
    router.push(`/search?${params.toString()}`);
  };

  return (
    <form
      onSubmit={(e) => { e.preventDefault(); go(); }}
      className="border border-line bg-white p-3"
    >
      <div className="flex flex-col gap-2 md:flex-row">
        <div className="relative flex-1">
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onFocus={() => { if (suggestions.length > 0) setOpen(true); }}
            onBlur={() => setTimeout(() => setOpen(false), 150)}
            placeholder="Keyword — e.g. plumber, seo service, deck builder…"
            className="w-full border border-line bg-cream px-3 py-2.5"
            autoComplete="off"
          />
          {open && suggestions.length > 0 && (
            <ul className="absolute z-20 mt-1 w-full border border-line bg-white shadow-md">
              {suggestions.map((s) => (
                <li key={s}>
                  <button
                    type="button"
                    onMouseDown={() => go(s)}
                    className="block w-full px-3 py-2 text-left text-[13px] hover:bg-paper"
                  >
                    {s}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
        <input
          value={city}
          onChange={(e) => setCity(e.target.value)}
          list="ssc-cities"
          placeholder="City (optional)"
          className="w-full border border-line bg-cream px-3 py-2.5 md:w-48"
          autoComplete="off"
        />
        <datalist id="ssc-cities">
          {cities.map((c) => <option key={c} value={c} />)}
        </datalist>
        <select
          value={state}
          onChange={(e) => setState(e.target.value)}
          className="w-full border border-line bg-cream px-3 py-2.5 md:w-32"
        >
          <option value="">All states</option>
          {states.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <button type="submit" className="bg-accent px-5 py-2.5 font-semibold text-white hover:bg-accentDark">
          Search
        </button>
      </div>
      <p className="mt-2 text-xs text-muted">
        Searches 4,040 USA local keywords in the seed dataset. No login needed. Suggestions come
        from Google Autocomplete (free endpoint); if it fails, local matches are used instead.
      </p>
    </form>
  );
}
