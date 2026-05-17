-- Orkhan Live Life - schema
-- Run this once in Supabase SQL Editor.
-- Uses auth.users for users; everything is per-user via row level security.

create extension if not exists pgcrypto;

-- ============ SLEEP ============
create table if not exists public.sleep_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  sleep_date date not null,
  bedtime timestamptz,
  wake_time timestamptz,
  duration_minutes int,
  quality smallint check (quality between 1 and 10),
  notes text,
  created_at timestamptz default now()
);
create index if not exists sleep_entries_user_date on public.sleep_entries(user_id, sleep_date desc);

-- ============ BOOKS ============
create table if not exists public.books (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  author text,
  total_pages int,
  current_page int default 0,
  status text not null default 'reading' check (status in ('want','reading','finished','paused')),
  rating smallint check (rating between 1 and 5),
  notes text,
  started_at date,
  finished_at date,
  created_at timestamptz default now()
);
create index if not exists books_user on public.books(user_id, created_at desc);

-- ============ NUTRITION ============
create table if not exists public.meals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  meal_date date not null,
  meal_type text check (meal_type in ('breakfast','lunch','dinner','snack')),
  description text not null,
  calories int,
  protein_g numeric(6,2),
  carbs_g numeric(6,2),
  fat_g numeric(6,2),
  ai_analyzed boolean default false,
  created_at timestamptz default now()
);
create index if not exists meals_user_date on public.meals(user_id, meal_date desc);

-- ============ ACTIVITY (walks/rest/exercise) ============
create table if not exists public.activities (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  activity_date date not null,
  type text not null check (type in ('walk','run','workout','rest','meditation','other')),
  duration_minutes int,
  distance_km numeric(6,2),
  steps int,
  intensity smallint check (intensity between 1 and 5),
  notes text,
  created_at timestamptz default now()
);
create index if not exists activities_user_date on public.activities(user_id, activity_date desc);

-- ============ AI CONVERSATIONS ============
create table if not exists public.ai_messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('user','assistant')),
  content text not null,
  context_module text,
  created_at timestamptz default now()
);
create index if not exists ai_messages_user on public.ai_messages(user_id, created_at desc);

-- ============ RLS ============
alter table public.sleep_entries enable row level security;
alter table public.books enable row level security;
alter table public.meals enable row level security;
alter table public.activities enable row level security;
alter table public.ai_messages enable row level security;

do $$ begin
  create policy "sleep own" on public.sleep_entries
    for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
exception when duplicate_object then null; end $$;

do $$ begin
  create policy "books own" on public.books
    for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
exception when duplicate_object then null; end $$;

do $$ begin
  create policy "meals own" on public.meals
    for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
exception when duplicate_object then null; end $$;

do $$ begin
  create policy "activities own" on public.activities
    for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
exception when duplicate_object then null; end $$;

do $$ begin
  create policy "ai own" on public.ai_messages
    for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
exception when duplicate_object then null; end $$;
