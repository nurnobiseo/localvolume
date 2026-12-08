# LocalVolume — USA Local Keyword Volume Intelligence

Paste a service and a US city — “plumber Austin”, “seo service Birmingham”, “deck builder
Plano” — and see the volume, difficulty, trend and opportunity score from the dataset, with
the label that says exactly how each number was produced.

**Free to use. No trial, no card, no paid plans.** Search works without an account.

## What the numbers are — read first

Every volume on this site comes from the seed dataset: **4,040 USA local keywords**
(`volumes_searchvolume.csv`, January 2025). Each number is labelled:

- **ESTIMATED** (2,039 keywords) — composite algorithm: trends + autocomplete + SERP proxy,
  with a confidence score (0.0–1.0).
- **MODELLED** (2,001 keywords) — category benchmark + city population adjustment.
- **ACTUAL** — multi-source verified figure. **0 keywords in the current dataset carry this label.**

These are **not live Google search volumes**. No paid keyword API is used anywhere in this
app: no DataForSEO, no Ahrefs, no SEMrush, no SerpApi/Serper, no CAPTCHA bypass, no Maps
scraping. The only live call is Google Autocomplete's free suggest endpoint (for search
suggestions), with a local fallback if it fails.

Known data flaws, shown honestly and not silently fixed:

- The brief claimed 29,187 CSV rows; the file actually contains **4,040**.
- Some city/state pairs in the source file are mismatched (e.g. “deck builder Plano” is
  listed under NC, but Plano is in Texas). They are shown exactly as filed.
- Some volumes are implausibly high for a local keyword (e.g. “lunch box San Antonio”
  998,803/month at 0.39 confidence). Treat low-confidence MODELLED numbers as rough
  projections, not facts.

## Features

- **Keyword Search** (`/search`) — text + city + state filters, sort by volume / difficulty /
  confidence, filter by volume label, CSV export.
- **Bulk Search** (`/bulk`) — up to 50 keywords, one per line; exact match, then closest
  partial match; missing keywords reported as not found, never invented.
- **Opportunities** (`/opportunities`) — ranked by opportunity score = volume ÷ difficulty,
  filterable by category and state.
- **Categories** (`/categories`) — 421 service categories derived from the keywords, with
  counts and average volumes.
- **Search History** (`/history`) — recent searches saved in the browser's localStorage.
- **Auth** (`/login`, `/signup`, `/forgot-password`, `/auth/callback`, `/auth/reset-password`) —
  real Supabase Auth with Google OAuth. Search works without login.
- **API** — `GET /api/search`, `GET /api/suggestions`, `GET /api/opportunities`,
  `GET /api/categories`, `GET /api/export` (CSV), `POST /api/bulk`.

## Design

Researched from real SEO tools (Ahrefs Keywords Explorer, SEMrush Keyword Magic Tool):
dense data tables, small type, a top bar + left sidebar, real numbers first, minimal
decoration. Cream paper background `#f5f3ee`, navy `#1e3a5f`, red accent `#dc2626`
(from the project brief). Deliberately **no** gradients, no glassmorphism, no generic
“AI SaaS” hero.

## Tech

- Next.js 14.2.35 App Router + TypeScript + Tailwind CSS
- Data: bundled `lib/keywords.json` (generated from `volumes_searchvolume.csv` by the
  import script — category and city derived from each keyword; two-word cities such as
  “Fort Worth” and “San Diego” detected by suffix frequency)
- Auth: Supabase (`@supabase/ssr`, `@supabase/supabase-js`), schema in `supabase/schema.sql`
- Deploy target: Vercel + GitHub + Supabase (free tiers)

## Run locally

```bash
npm install
npm run build
npm run dev   # http://localhost:3000
```

Copy `.env.example` to `.env.local` and fill in `NEXT_PUBLIC_SUPABASE_URL` /
`NEXT_PUBLIC_SUPABASE_ANON_KEY` to enable login. Without them the search still works
fully; the login pages say so honestly.

## Test the API locally

```bash
curl "http://localhost:3000/api/search?q=deck%20builder"
curl "http://localhost:3000/api/search?q=seo%20service%20Birmingham"
curl "http://localhost:3000/api/suggestions?q=plumber"
curl "http://localhost:3000/api/opportunities?limit=5"
```
