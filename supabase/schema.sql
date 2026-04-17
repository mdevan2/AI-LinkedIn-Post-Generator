-- PostPilot — AI LinkedIn Post Generator schema
-- Run this in your Supabase SQL Editor

-- Profiles (1-1 with auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  plan text not null default 'free' check (plan in ('free', 'pro')),
  polar_customer_id text unique,
  polar_subscription_id text unique,
  polar_product_id text,
  subscription_status text,
  current_period_end timestamptz,
  created_at timestamptz not null default now()
);

-- Generated posts
create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  topic text not null,
  tone text not null,
  length text not null,
  content text not null,
  created_at timestamptz not null default now()
);
create index if not exists posts_user_id_created_idx on public.posts(user_id, created_at desc);

-- Daily usage tracking (for free-tier rate limit)
create table if not exists public.usage_daily (
  user_id uuid not null references auth.users(id) on delete cascade,
  day date not null default current_date,
  count int not null default 0,
  primary key (user_id, day)
);

-- ===== Row Level Security =====
alter table public.profiles enable row level security;
alter table public.posts    enable row level security;
alter table public.usage_daily enable row level security;

-- Profiles: user can read & update own row
drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own" on public.profiles
  for select using (auth.uid() = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
  for update using (auth.uid() = id);

-- Posts: user can CRUD own rows
drop policy if exists "posts_select_own" on public.posts;
create policy "posts_select_own" on public.posts
  for select using (auth.uid() = user_id);

drop policy if exists "posts_insert_own" on public.posts;
create policy "posts_insert_own" on public.posts
  for insert with check (auth.uid() = user_id);

drop policy if exists "posts_delete_own" on public.posts;
create policy "posts_delete_own" on public.posts
  for delete using (auth.uid() = user_id);

-- Usage: read own
drop policy if exists "usage_select_own" on public.usage_daily;
create policy "usage_select_own" on public.usage_daily
  for select using (auth.uid() = user_id);

-- ===== Auto-create profile on signup =====
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, new.raw_user_meta_data->>'full_name')
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ===== Helper: increment daily usage atomically =====
create or replace function public.bump_usage(p_user uuid)
returns int
language plpgsql
security definer set search_path = public
as $$
declare
  v_count int;
begin
  insert into public.usage_daily (user_id, day, count)
  values (p_user, current_date, 1)
  on conflict (user_id, day)
  do update set count = public.usage_daily.count + 1
  returning count into v_count;
  return v_count;
end;
$$;
