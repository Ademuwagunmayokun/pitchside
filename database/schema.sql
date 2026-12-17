create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique,
  created_at timestamptz not null default now(),
  customer_name text not null,
  customer_email text not null,
  customer_phone text not null,
  match_id text not null,
  match_title text not null,
  competition_name text not null,
  kickoff_at timestamptz not null,
  venue_display text not null,
  category_id text not null,
  category_name text not null,
  unit_price_usd numeric(12,2) not null,
  quantity integer not null check (quantity > 0),
  total_amount_usd numeric(12,2) not null,
  status text not null default 'PENDING PAYMENT VERIFICATION'
);

create table if not exists public.competitions (
  id uuid primary key default gen_random_uuid(),
  external_id text unique,
  name text not null,
  slug text unique,
  country text not null default '',
  logo text not null default '',
  filter_key text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.teams (
  id uuid primary key default gen_random_uuid(),
  external_id text unique,
  name text not null,
  short_name text not null,
  logo text not null default '',
  monogram text not null default '',
  accent_color text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.venues (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  city text not null default '',
  country text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.matches (
  id uuid primary key default gen_random_uuid(),
  external_id text unique,
  competition_id uuid references public.competitions(id) on delete set null,
  home_team_id uuid references public.teams(id) on delete set null,
  away_team_id uuid references public.teams(id) on delete set null,
  venue_id uuid references public.venues(id) on delete set null,
  kickoff_at timestamptz not null,
  phase text not null default 'upcoming' check (phase in ('upcoming', 'live', 'completed')),
  status_short text not null default '',
  status_long text not null default '',
  elapsed_minutes integer,
  home_goals integer,
  away_goals integer,
  image_url text not null default '',
  description text not null default '',
  tickets_approved boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.ticket_tiers (
  id uuid primary key default gen_random_uuid(),
  match_id uuid not null references public.matches(id) on delete cascade,
  category_id text not null,
  name text not null,
  description text not null default '',
  perks text[] not null default '{}',
  price_usd numeric(12,2) not null,
  availability_label text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (match_id, category_id)
);

create index if not exists orders_created_at_idx on public.orders(created_at desc);
create index if not exists matches_kickoff_at_idx on public.matches(kickoff_at);
