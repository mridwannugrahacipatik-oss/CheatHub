-- CheatHub initial schema for Supabase PostgreSQL.
-- Run only in a new Supabase project after reviewing the policies.

create extension if not exists pgcrypto;

create type public.resource_kind as enum ('cheat', 'mod', 'tutorial', 'save', 'trainer_reference');
create type public.moderation_state as enum ('pending', 'approved', 'rejected');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique check (username is null or char_length(username) between 3 and 24),
  display_name text check (display_name is null or char_length(display_name) <= 60),
  created_at timestamptz not null default now()
);

create table public.games (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  platforms text[] not null default '{}',
  genre text,
  description text,
  created_at timestamptz not null default now()
);

create table public.resources (
  id uuid primary key default gen_random_uuid(),
  game_id uuid not null references public.games(id) on delete cascade,
  author_id uuid references public.profiles(id) on delete set null,
  title text not null check (char_length(title) between 3 and 140),
  kind public.resource_kind not null,
  platform text[] not null default '{}',
  body text not null check (char_length(body) <= 12000),
  source_url text,
  moderation public.moderation_state not null default 'pending',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.favorites (
  user_id uuid not null references public.profiles(id) on delete cascade,
  resource_id uuid not null references public.resources(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, resource_id)
);

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles(id) on delete cascade,
  resource_id uuid not null references public.resources(id) on delete cascade,
  reason text not null check (char_length(reason) between 5 and 500),
  created_at timestamptz not null default now(),
  unique (reporter_id, resource_id)
);

create index resources_game_kind_idx on public.resources(game_id, kind);
create index resources_moderation_created_idx on public.resources(moderation, created_at desc);
create index favorites_user_created_idx on public.favorites(user_id, created_at desc);

alter table public.profiles enable row level security;
alter table public.games enable row level security;
alter table public.resources enable row level security;
alter table public.favorites enable row level security;
alter table public.reports enable row level security;

create policy "Profiles are readable" on public.profiles for select using (true);
create policy "Users create own profile" on public.profiles for insert with check (auth.uid() = id);
create policy "Users update own profile" on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);

create policy "Games are publicly readable" on public.games for select using (true);
-- Game catalog writes are reserved for trusted administrators via dashboard/service role.

create policy "Approved resources are public" on public.resources for select using (moderation = 'approved' or author_id = auth.uid());
create policy "Authenticated users submit resources" on public.resources for insert to authenticated with check (author_id = auth.uid() and moderation = 'pending');
create policy "Authors edit pending resources" on public.resources for update to authenticated using (author_id = auth.uid() and moderation = 'pending') with check (author_id = auth.uid() and moderation = 'pending');

create policy "Users read own favorites" on public.favorites for select to authenticated using (user_id = auth.uid());
create policy "Users add own favorites" on public.favorites for insert to authenticated with check (user_id = auth.uid());
create policy "Users remove own favorites" on public.favorites for delete to authenticated using (user_id = auth.uid());

create policy "Users read own reports" on public.reports for select to authenticated using (reporter_id = auth.uid());
create policy "Users submit own reports" on public.reports for insert to authenticated with check (reporter_id = auth.uid());
