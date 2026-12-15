-- LIFEOS initial Supabase schema
-- Apply in the Supabase SQL Editor or with Supabase CLI migrations.
-- No credentials belong in this file.

create extension if not exists pgcrypto;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  username text unique,
  headline text,
  bio text,
  location text,
  avatar_url text,
  visibility text not null default 'public'
    check (visibility in ('public', 'connections', 'private')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.skills (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  name text not null,
  proficiency text check (proficiency in ('beginner', 'intermediate', 'advanced', 'expert')),
  category text,
  created_at timestamptz not null default now(),
  unique (user_id, name)
);

create table if not exists public.education (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  institution text not null,
  qualification text,
  field_of_study text,
  start_date date,
  end_date date,
  currently_studying boolean not null default false,
  description text,
  created_at timestamptz not null default now(),
  check (end_date is null or start_date is null or end_date >= start_date)
);

create table if not exists public.experience (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  organization text not null,
  role text not null,
  employment_type text,
  location text,
  start_date date,
  end_date date,
  currently_working boolean not null default false,
  description text,
  created_at timestamptz not null default now(),
  check (end_date is null or start_date is null or end_date >= start_date)
);

create table if not exists public.opportunities (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  organization text not null,
  description text,
  opportunity_type text,
  location text,
  work_mode text,
  source_name text,
  source_url text,
  closing_date date,
  published_at timestamptz,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (source_url)
);

create table if not exists public.saved (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  opportunity_id uuid not null references public.opportunities(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, opportunity_id)
);

create table if not exists public.dismissed (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  opportunity_id uuid not null references public.opportunities(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, opportunity_id)
);

create table if not exists public.applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  opportunity_id uuid references public.opportunities(id) on delete set null,
  organization text,
  role_title text,
  status text not null default 'saved'
    check (status in ('saved', 'applied', 'assessment', 'interview', 'offer', 'rejected', 'withdrawn')),
  applied_at date,
  notes text,
  external_application_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.connections (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  connected_user_id uuid not null references public.profiles(id) on delete cascade,
  status text not null default 'pending'
    check (status in ('pending', 'accepted', 'declined')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (user_id <> connected_user_id),
  unique (user_id, connected_user_id)
);

create table if not exists public.blocks (
  id uuid primary key default gen_random_uuid(),
  blocker_id uuid not null references public.profiles(id) on delete cascade,
  blocked_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  check (blocker_id <> blocked_id),
  unique (blocker_id, blocked_id)
);

create index if not exists skills_user_id_idx on public.skills(user_id);
create index if not exists education_user_id_idx on public.education(user_id);
create index if not exists experience_user_id_idx on public.experience(user_id);
create index if not exists opportunities_active_closing_idx on public.opportunities(is_active, closing_date);
create index if not exists saved_user_id_idx on public.saved(user_id);
create index if not exists dismissed_user_id_idx on public.dismissed(user_id);
create index if not exists applications_user_status_idx on public.applications(user_id, status);
create index if not exists connections_connected_user_idx on public.connections(connected_user_id);
create index if not exists blocks_blocked_id_idx on public.blocks(blocked_id);

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at before update on public.profiles
for each row execute function public.set_updated_at();
drop trigger if exists opportunities_set_updated_at on public.opportunities;
create trigger opportunities_set_updated_at before update on public.opportunities
for each row execute function public.set_updated_at();
drop trigger if exists applications_set_updated_at on public.applications;
create trigger applications_set_updated_at before update on public.applications
for each row execute function public.set_updated_at();
drop trigger if exists connections_set_updated_at on public.connections;
create trigger connections_set_updated_at before update on public.connections
for each row execute function public.set_updated_at();

-- Create a profile automatically when a user signs up.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', ''))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.skills enable row level security;
alter table public.education enable row level security;
alter table public.experience enable row level security;
alter table public.opportunities enable row level security;
alter table public.saved enable row level security;
alter table public.dismissed enable row level security;
alter table public.applications enable row level security;
alter table public.connections enable row level security;
alter table public.blocks enable row level security;

-- Respect profile visibility while allowing a member to view their own profile.
create policy "Users can read visible profiles" on public.profiles
for select to authenticated using (
  auth.uid() = id
  or visibility = 'public'
  or (
    visibility = 'connections'
    and exists (
      select 1 from public.connections c
      where c.status = 'accepted'
        and (
          (c.user_id = auth.uid() and c.connected_user_id = profiles.id)
          or (c.connected_user_id = auth.uid() and c.user_id = profiles.id)
        )
    )
  )
);
create policy "Users can insert their own profile" on public.profiles
for insert to authenticated with check (auth.uid() = id);
create policy "Users can update their own profile" on public.profiles
for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);

create policy "Users manage own skills" on public.skills
for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users manage own education" on public.education
for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users manage own experience" on public.experience
for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Public opportunity listings are readable without login; client writes are intentionally blocked.
create policy "Anyone can read active opportunities" on public.opportunities
for select to anon, authenticated using (is_active = true);

create policy "Users manage own saved opportunities" on public.saved
for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users manage own dismissed opportunities" on public.dismissed
for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users manage own applications" on public.applications
for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users read connections they participate in" on public.connections
for select to authenticated
using (auth.uid() = user_id or auth.uid() = connected_user_id);
create policy "Users create connection requests" on public.connections
for insert to authenticated with check (auth.uid() = user_id);
-- Only the recipient can accept/decline a request; the requester cannot change its status.
create policy "Recipients respond to connection requests" on public.connections
for update to authenticated
using (auth.uid() = connected_user_id)
with check (auth.uid() = connected_user_id);
create policy "Users delete their own connection requests" on public.connections
for delete to authenticated using (auth.uid() = user_id);

create policy "Users read blocks they created" on public.blocks
for select to authenticated using (auth.uid() = blocker_id);
create policy "Users create their own blocks" on public.blocks
for insert to authenticated with check (auth.uid() = blocker_id);
create policy "Users remove their own blocks" on public.blocks
for delete to authenticated using (auth.uid() = blocker_id);

grant usage on schema public to anon, authenticated;
grant select on public.opportunities to anon, authenticated;
grant select, insert, update on public.profiles to authenticated;
grant select, insert, update, delete on public.skills, public.education, public.experience,
  public.saved, public.dismissed, public.applications, public.connections, public.blocks to authenticated;

-- Verify schema after applying:
-- select table_name from information_schema.tables
-- where table_schema = 'public' order by table_name;
