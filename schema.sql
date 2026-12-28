-- OPPORTUNITY OS database schema
-- Run this entire file in Supabase Dashboard > SQL Editor.
-- RLS is enabled. Students can access only their own profile and activity.
-- Opportunity publishing is intentionally admin-controlled; do not expose service-role keys.

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  age integer check (age is null or age between 13 and 100),
  country text,
  education_level text,
  interests text[] not null default '{}',
  skills text[] not null default '{}',
  goals text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.opportunities (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  organization text not null,
  category text not null check (category in ('Scholarship','Competition','Program','Training','Research','Volunteering')),
  format text,
  funding text,
  description text not null,
  interest_tags text[] not null default '{}',
  skill_tags text[] not null default '{}',
  min_age integer,
  max_age integer,
  education_level text,
  country_restrictions text[] not null default '{}',
  deadline date,
  official_url text not null,
  verified_at date,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint valid_age_range check (min_age is null or max_age is null or min_age <= max_age)
);

create table if not exists public.saved_opportunities (
  user_id uuid not null references auth.users(id) on delete cascade,
  opportunity_id uuid not null references public.opportunities(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, opportunity_id)
);

create table if not exists public.applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  opportunity_id uuid not null references public.opportunities(id) on delete cascade,
  status text not null default 'preparing' check (status in ('not_started','preparing','applied','accepted','not_selected')),
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, opportunity_id)
);

alter table public.profiles enable row level security;
alter table public.opportunities enable row level security;
alter table public.saved_opportunities enable row level security;
alter table public.applications enable row level security;

drop policy if exists "Profiles: read own" on public.profiles;
create policy "Profiles: read own" on public.profiles for select to authenticated using (auth.uid() = id);
drop policy if exists "Profiles: insert own" on public.profiles;
create policy "Profiles: insert own" on public.profiles for insert to authenticated with check (auth.uid() = id);
drop policy if exists "Profiles: update own" on public.profiles;
create policy "Profiles: update own" on public.profiles for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists "Published opportunities are readable" on public.opportunities;
create policy "Published opportunities are readable" on public.opportunities for select to anon, authenticated using (is_published = true);

drop policy if exists "Users read own saved opportunities" on public.saved_opportunities;
create policy "Users read own saved opportunities" on public.saved_opportunities for select to authenticated using (auth.uid() = user_id);
drop policy if exists "Users save own opportunities" on public.saved_opportunities;
create policy "Users save own opportunities" on public.saved_opportunities for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists "Users remove own saved opportunities" on public.saved_opportunities;
create policy "Users remove own saved opportunities" on public.saved_opportunities for delete to authenticated using (auth.uid() = user_id);

drop policy if exists "Users read own applications" on public.applications;
create policy "Users read own applications" on public.applications for select to authenticated using (auth.uid() = user_id);
drop policy if exists "Users create own applications" on public.applications;
create policy "Users create own applications" on public.applications for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists "Users update own applications" on public.applications;
create policy "Users update own applications" on public.applications for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "Users delete own applications" on public.applications;
create policy "Users delete own applications" on public.applications for delete to authenticated using (auth.uid() = user_id);

-- Profile creation after sign-up. The browser can subsequently update its own profile.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, coalesce(new.raw_user_meta_data ->> 'full_name', ''))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();

-- NOTE: Do not add public INSERT/UPDATE policies for opportunities.
-- Add or edit opportunity records through a trusted admin workflow only.
