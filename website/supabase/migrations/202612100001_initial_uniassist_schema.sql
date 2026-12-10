create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  avatar_url text,
  timezone text,
  preferences jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.dashboard_activity (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  activity_type text not null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.plugin_preferences (
  user_id uuid not null references auth.users(id) on delete cascade,
  plugin_key text not null,
  enabled boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, plugin_key)
);

create table if not exists public.plugin_catalog (
  key text primary key,
  name text not null,
  category text not null,
  description text not null,
  status text not null check (status in ('available', 'planned')),
  sort_order integer not null default 0,
  is_public boolean not null default true
);

create or replace function public.handle_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_updated_at on public.profiles;
create trigger profiles_updated_at
before update on public.profiles
for each row execute function public.handle_updated_at();

drop trigger if exists plugin_preferences_updated_at on public.plugin_preferences;
create trigger plugin_preferences_updated_at
before update on public.plugin_preferences
for each row execute function public.handle_updated_at();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name'),
    new.raw_user_meta_data->>'avatar_url'
  )
  on conflict (id) do update
  set display_name = excluded.display_name,
      avatar_url = excluded.avatar_url;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.dashboard_activity enable row level security;
alter table public.plugin_preferences enable row level security;
alter table public.plugin_catalog enable row level security;

create policy "Users read own profile"
on public.profiles for select
to authenticated
using ((select auth.uid()) = id);

create policy "Users update own profile"
on public.profiles for update
to authenticated
using ((select auth.uid()) = id)
with check ((select auth.uid()) = id);

create policy "Users read own activity"
on public.dashboard_activity for select
to authenticated
using ((select auth.uid()) = user_id);

create policy "Users insert own activity"
on public.dashboard_activity for insert
to authenticated
with check ((select auth.uid()) = user_id);

create policy "Users read own plugin preferences"
on public.plugin_preferences for select
to authenticated
using ((select auth.uid()) = user_id);

create policy "Users insert own plugin preferences"
on public.plugin_preferences for insert
to authenticated
with check ((select auth.uid()) = user_id);

create policy "Users update own plugin preferences"
on public.plugin_preferences for update
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy "Anyone can read public plugin catalog"
on public.plugin_catalog for select
to anon, authenticated
using (is_public = true);

insert into public.plugin_catalog (key, name, category, description, status, sort_order)
values
  ('page-scanner', 'Page Scanner', 'Web Intelligence', 'Detect page controls and explain what they do.', 'available', 10),
  ('voice-bridge', 'Voice Bridge', 'Accessibility', 'Use Hindi or English voice input and response playback.', 'available', 20),
  ('screenshot-vision', 'Screenshot Vision', 'Visual AI', 'Understand a consent-approved browser capture.', 'available', 30),
  ('workflow-assistant', 'Workflow Assistant', 'Automation', 'Prepare guided task plans for common website workflows.', 'planned', 40),
  ('cloud-sync', 'Cloud Sync', 'Account', 'Synchronize preferences and conversations across devices.', 'planned', 50),
  ('team-workspace', 'Team Workspace', 'Collaboration', 'Share approved workflows with a team workspace.', 'planned', 60)
on conflict (key) do update
set name = excluded.name,
    category = excluded.category,
    description = excluded.description,
    status = excluded.status,
    sort_order = excluded.sort_order;
