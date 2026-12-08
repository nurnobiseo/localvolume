-- LocalVolume — Supabase schema
-- Follows the project brief's schema, simplified: no PostGIS (geo is stored
-- as plain lat/lng floats, nullable). Run this in the Supabase SQL editor.
--
-- NOTE: the MVP reads keywords from the bundled seed dataset
-- (lib/keywords.json, 4,040 rows from volumes_searchvolume.csv). These tables
-- are for the future DB-backed deployment and for auth + search history.
-- Do NOT import the CSV into `keywords` expecting live Google volumes:
-- every row is ESTIMATED or MODELLED, and the file's city/state pairs are
-- sometimes mismatched (shown as-is in the app, never silently corrected).

create extension if not exists "pgcrypto";

-- Categories (hierarchical service/product categories)
create table if not exists categories (
  id serial primary key,
  name text not null,
  slug text unique not null,
  parent_id integer references categories(id) on delete set null,
  benchmark_volume integer not null default 0,
  search_intent text check (search_intent in ('informational','navigational','transactional')),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- USA cities (geo context for volume adjustment)
create table if not exists usa_cities (
  id serial primary key,
  city text not null,
  state text not null,
  state_code text not null,
  population integer,
  lat double precision,
  lng double precision,
  dma_region text,
  metro_area text,
  geo_hash text,
  created_at timestamptz not null default now()
);

-- Keywords — one row per "service/product + city" keyword
create table if not exists keywords (
  id uuid primary key default gen_random_uuid(),
  keyword text unique not null,
  category_id integer references categories(id) on delete set null,
  city_id integer references usa_cities(id) on delete set null,
  state text,
  volume_actual integer,
  volume_estimated integer,
  volume_modelled integer,
  confidence_score double precision not null default 0.5 check (confidence_score >= 0 and confidence_score <= 1),
  volume_label text not null default 'estimated' check (volume_label in ('actual','estimated','modelled')),
  methodology text,
  trend_interest double precision,
  difficulty_score integer not null default 0 check (difficulty_score >= 0 and difficulty_score <= 100),
  serp_count integer,
  autocomplete_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  last_verified timestamptz
);

create index if not exists idx_keywords_keyword on keywords using gin (to_tsvector('english', keyword));
create index if not exists idx_keywords_category on keywords (category_id);
create index if not exists idx_keywords_city on keywords (city_id);
create index if not exists idx_keywords_label on keywords (volume_label);
create index if not exists idx_keywords_volume on keywords (volume_estimated desc);

-- Search history (per-user when logged in; anonymous searches are kept in
-- the browser's localStorage instead)
create table if not exists search_history (
  id serial primary key,
  user_id uuid references auth.users(id) on delete cascade,
  session_token text,
  keyword text,
  keyword_id uuid references keywords(id) on delete set null,
  city_id integer references usa_cities(id) on delete set null,
  city text,
  filters jsonb not null default '{}'::jsonb,
  searched_at timestamptz not null default now(),
  result_count integer not null default 0
);

create index if not exists idx_search_history_user on search_history (user_id, searched_at desc);

-- Row Level Security
alter table categories enable row level security;
alter table usa_cities enable row level security;
alter table keywords enable row level security;
alter table search_history enable row level security;

-- Public read for the reference data (the app is free; no login needed to search)
create policy "public read categories" on categories for select using (true);
create policy "public read usa_cities" on usa_cities for select using (true);
create policy "public read keywords" on keywords for select using (true);

-- Search history: anyone may insert their own searches; users read only their own
create policy "insert own history" on search_history for insert with check (true);
create policy "read own history" on search_history for select using (auth.uid() = user_id);
