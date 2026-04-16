-- =========================================================
-- VINCULO - Esquema completo Supabase
-- =========================================================

create extension if not exists "pgcrypto";
create extension if not exists "pg_trgm";

-- =========================================================
-- ENUMS
-- =========================================================
do $$ begin
  create type relationship_type as enum ('friend','purpose_friend','dating','marriage');
exception when duplicate_object then null; end $$;

do $$ begin
  create type relationship_status as enum ('active','blocked','ended');
exception when duplicate_object then null; end $$;

do $$ begin
  create type request_status as enum ('pending','accepted','rejected','cancelled');
exception when duplicate_object then null; end $$;

do $$ begin
  create type routine_type as enum ('individual','shared');
exception when duplicate_object then null; end $$;

do $$ begin
  create type routine_level as enum ('beginner','intermediate','advanced');
exception when duplicate_object then null; end $$;

do $$ begin
  create type routine_location as enum ('home','gym','outdoor');
exception when duplicate_object then null; end $$;

do $$ begin
  create type reminder_type as enum ('alarm','habit','prayer','devotional','relationship','custom');
exception when duplicate_object then null; end $$;

do $$ begin
  create type reminder_repeat as enum ('none','daily','weekly','weekdays','weekends','monthly');
exception when duplicate_object then null; end $$;

-- =========================================================
-- USERS (perfil público ligado a auth.users)
-- =========================================================
create table if not exists public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  username text not null unique check (char_length(username) between 3 and 24),
  display_name text,
  avatar_url text,
  bio text,
  timezone text default 'UTC',
  theme text default 'dark' check (theme in ('dark','light','system')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists users_username_trgm on public.users using gin (username gin_trgm_ops);

-- =========================================================
-- RELATIONSHIPS
-- =========================================================
create table if not exists public.relationships (
  id uuid primary key default gen_random_uuid(),
  user_1_id uuid not null references public.users(id) on delete cascade,
  user_2_id uuid not null references public.users(id) on delete cascade,
  type relationship_type not null,
  status relationship_status not null default 'active',
  created_at timestamptz not null default now(),
  constraint relationships_distinct check (user_1_id <> user_2_id),
  constraint relationships_unique_pair unique (user_1_id, user_2_id)
);
create index if not exists relationships_user_1 on public.relationships(user_1_id);
create index if not exists relationships_user_2 on public.relationships(user_2_id);

-- Exclusividad para dating/marriage: un usuario solo puede tener UNA activa
create unique index if not exists relationships_exclusive_u1
  on public.relationships(user_1_id)
  where type in ('dating','marriage') and status = 'active';
create unique index if not exists relationships_exclusive_u2
  on public.relationships(user_2_id)
  where type in ('dating','marriage') and status = 'active';

-- =========================================================
-- RELATIONSHIP SETTINGS (uno por relación)
-- =========================================================
create table if not exists public.relationship_settings (
  relationship_id uuid primary key references public.relationships(id) on delete cascade,
  share_routines boolean not null default true,
  share_devotionals boolean not null default true,
  share_progress boolean not null default true,
  shared_reminders boolean not null default false,
  updated_at timestamptz not null default now()
);

-- =========================================================
-- RELATIONSHIP REQUESTS
-- =========================================================
create table if not exists public.relationship_requests (
  id uuid primary key default gen_random_uuid(),
  from_user_id uuid not null references public.users(id) on delete cascade,
  to_user_id uuid not null references public.users(id) on delete cascade,
  proposed_type relationship_type not null default 'friend',
  message text,
  status request_status not null default 'pending',
  created_at timestamptz not null default now(),
  responded_at timestamptz,
  constraint requests_distinct check (from_user_id <> to_user_id)
);
create index if not exists requests_to_user on public.relationship_requests(to_user_id, status);
create index if not exists requests_from_user on public.relationship_requests(from_user_id, status);

-- =========================================================
-- MESSAGES
-- =========================================================
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  relationship_id uuid not null references public.relationships(id) on delete cascade,
  sender_id uuid not null references public.users(id) on delete cascade,
  content text not null check (char_length(content) between 1 and 5000),
  read_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists messages_rel_created on public.messages(relationship_id, created_at desc);

-- =========================================================
-- ROUTINES
-- =========================================================
create table if not exists public.routines (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  relationship_id uuid references public.relationships(id) on delete set null,
  title text not null,
  type routine_type not null default 'individual',
  level routine_level not null default 'beginner',
  duration_minutes int not null default 30 check (duration_minutes between 5 and 240),
  location routine_location not null default 'home',
  ai_generated boolean not null default false,
  exercises jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists routines_user on public.routines(user_id);
create index if not exists routines_rel on public.routines(relationship_id);

create table if not exists public.routine_logs (
  id uuid primary key default gen_random_uuid(),
  routine_id uuid not null references public.routines(id) on delete cascade,
  user_id uuid not null references public.users(id) on delete cascade,
  completed boolean not null default false,
  notes text,
  date date not null default current_date,
  created_at timestamptz not null default now(),
  unique (routine_id, user_id, date)
);
create index if not exists routine_logs_user_date on public.routine_logs(user_id, date desc);

-- =========================================================
-- DEVOTIONALS
-- =========================================================
create table if not exists public.devotionals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  relationship_id uuid references public.relationships(id) on delete set null,
  title text not null,
  verse_reference text not null,
  verse_text text,
  content text not null,
  reflection text,
  action text,
  ai_generated boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists devotionals_user on public.devotionals(user_id, created_at desc);

create table if not exists public.devotional_logs (
  id uuid primary key default gen_random_uuid(),
  devotional_id uuid not null references public.devotionals(id) on delete cascade,
  user_id uuid not null references public.users(id) on delete cascade,
  completed boolean not null default false,
  reflection_notes text,
  completed_at timestamptz,
  unique (devotional_id, user_id)
);

-- =========================================================
-- REMINDERS
-- =========================================================
create table if not exists public.reminders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  relationship_id uuid references public.relationships(id) on delete set null,
  title text not null,
  description text,
  time time not null,
  repeat reminder_repeat not null default 'none',
  type reminder_type not null default 'custom',
  active boolean not null default true,
  next_trigger timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists reminders_user_active on public.reminders(user_id, active);

-- =========================================================
-- ACHIEVEMENTS
-- =========================================================
create table if not exists public.achievements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  type text not null,
  title text not null,
  description text,
  progress int not null default 0,
  target int not null default 1,
  unlocked boolean not null default false,
  unlocked_at timestamptz,
  created_at timestamptz not null default now(),
  unique (user_id, type)
);

create table if not exists public.streaks (
  user_id uuid primary key references public.users(id) on delete cascade,
  current_streak int not null default 0,
  longest_streak int not null default 0,
  last_activity_date date,
  updated_at timestamptz not null default now()
);

-- =========================================================
-- BIBLE (estructura mínima — popular con importador)
-- =========================================================
create table if not exists public.bible_books (
  id int primary key,
  name text not null,
  abbreviation text not null,
  testament text not null check (testament in ('OT','NT')),
  chapters int not null
);

create table if not exists public.bible_verses (
  id bigserial primary key,
  book_id int not null references public.bible_books(id),
  chapter int not null,
  verse int not null,
  text text not null,
  version text not null default 'RVR1960',
  unique (book_id, chapter, verse, version)
);
create index if not exists verses_search on public.bible_verses using gin (text gin_trgm_ops);

create table if not exists public.bible_favorites (
  user_id uuid not null references public.users(id) on delete cascade,
  verse_id bigint not null references public.bible_verses(id) on delete cascade,
  note text,
  created_at timestamptz not null default now(),
  primary key (user_id, verse_id)
);

-- =========================================================
-- NOTIFICATIONS (web push tokens)
-- =========================================================
create table if not exists public.push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  endpoint text not null unique,
  p256dh text not null,
  auth text not null,
  user_agent text,
  created_at timestamptz not null default now()
);

-- =========================================================
-- TRIGGERS utilitarios
-- =========================================================
create or replace function public.touch_updated_at() returns trigger language plpgsql as $$
begin new.updated_at := now(); return new; end $$;

drop trigger if exists trg_users_updated on public.users;
create trigger trg_users_updated before update on public.users
  for each row execute function public.touch_updated_at();

drop trigger if exists trg_rel_settings_updated on public.relationship_settings;
create trigger trg_rel_settings_updated before update on public.relationship_settings
  for each row execute function public.touch_updated_at();

-- Auto-crear perfil público al registrarse en auth
create or replace function public.handle_new_user() returns trigger language plpgsql security definer as $$
declare
  base_username text;
  final_username text;
  counter int := 0;
begin
  base_username := coalesce(
    new.raw_user_meta_data->>'username',
    split_part(new.email, '@', 1)
  );
  base_username := lower(regexp_replace(base_username, '[^a-z0-9_]', '', 'g'));
  if char_length(base_username) < 3 then base_username := 'user' || substr(new.id::text, 1, 6); end if;

  final_username := base_username;
  while exists(select 1 from public.users where username = final_username) loop
    counter := counter + 1;
    final_username := base_username || counter;
  end loop;

  insert into public.users (id, email, username, display_name, avatar_url)
  values (
    new.id,
    new.email,
    final_username,
    coalesce(new.raw_user_meta_data->>'display_name', base_username),
    new.raw_user_meta_data->>'avatar_url'
  );

  insert into public.streaks (user_id) values (new.id);
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Normalizar orden del par (user_1_id < user_2_id) y crear settings
create or replace function public.normalize_relationship() returns trigger language plpgsql as $$
begin
  if new.user_1_id > new.user_2_id then
    new.user_1_id := old.user_2_id;
    new.user_2_id := old.user_1_id;
  end if;
  return new;
end $$;

create or replace function public.create_relationship_settings() returns trigger language plpgsql as $$
begin
  insert into public.relationship_settings (relationship_id) values (new.id)
  on conflict do nothing;
  return new;
end $$;

drop trigger if exists trg_rel_settings_after_insert on public.relationships;
create trigger trg_rel_settings_after_insert after insert on public.relationships
  for each row execute function public.create_relationship_settings();

-- Validación de exclusividad se apoya en los índices parciales arriba.
