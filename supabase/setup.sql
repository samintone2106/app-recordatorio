-- =========================================================
-- VINCULO - Setup completo (ejecutar UNA vez en SQL editor)
-- Incluye: extensiones, enums, tablas, triggers, RLS, políticas, seed.
-- Idempotente: se puede re-ejecutar.
-- =========================================================

-- ---------- Extensiones ----------
create extension if not exists "pgcrypto";
create extension if not exists "pg_trgm";

-- ---------- Enums ----------
do $$ begin create type relationship_type as enum ('friend','purpose_friend','dating','marriage');
exception when duplicate_object then null; end $$;

do $$ begin create type relationship_status as enum ('active','blocked','ended');
exception when duplicate_object then null; end $$;

do $$ begin create type request_status as enum ('pending','accepted','rejected','cancelled');
exception when duplicate_object then null; end $$;

do $$ begin create type routine_type as enum ('individual','shared');
exception when duplicate_object then null; end $$;

do $$ begin create type routine_level as enum ('beginner','intermediate','advanced');
exception when duplicate_object then null; end $$;

do $$ begin create type routine_location as enum ('home','gym','outdoor');
exception when duplicate_object then null; end $$;

do $$ begin create type reminder_type as enum ('alarm','habit','prayer','devotional','relationship','custom');
exception when duplicate_object then null; end $$;

do $$ begin create type reminder_repeat as enum ('none','daily','weekly','weekdays','weekends','monthly');
exception when duplicate_object then null; end $$;

-- =========================================================
-- TABLAS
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
create unique index if not exists relationships_exclusive_u1
  on public.relationships(user_1_id)
  where type in ('dating','marriage') and status = 'active';
create unique index if not exists relationships_exclusive_u2
  on public.relationships(user_2_id)
  where type in ('dating','marriage') and status = 'active';

create table if not exists public.relationship_settings (
  relationship_id uuid primary key references public.relationships(id) on delete cascade,
  share_routines boolean not null default true,
  share_devotionals boolean not null default true,
  share_progress boolean not null default true,
  shared_reminders boolean not null default false,
  updated_at timestamptz not null default now()
);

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

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  relationship_id uuid not null references public.relationships(id) on delete cascade,
  sender_id uuid not null references public.users(id) on delete cascade,
  content text not null check (char_length(content) between 1 and 5000),
  read_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists messages_rel_created on public.messages(relationship_id, created_at desc);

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
-- FUNCIONES Y TRIGGERS
-- =========================================================

create or replace function public.touch_updated_at() returns trigger language plpgsql as $$
begin new.updated_at := now(); return new; end $$;

drop trigger if exists trg_users_updated on public.users;
create trigger trg_users_updated before update on public.users
  for each row execute function public.touch_updated_at();

drop trigger if exists trg_rel_settings_updated on public.relationship_settings;
create trigger trg_rel_settings_updated before update on public.relationship_settings
  for each row execute function public.touch_updated_at();

create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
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

create or replace function public.create_relationship_settings() returns trigger language plpgsql as $$
begin
  insert into public.relationship_settings (relationship_id) values (new.id)
  on conflict do nothing;
  return new;
end $$;

drop trigger if exists trg_rel_settings_after_insert on public.relationships;
create trigger trg_rel_settings_after_insert after insert on public.relationships
  for each row execute function public.create_relationship_settings();

-- =========================================================
-- ROW LEVEL SECURITY
-- =========================================================
alter table public.users                 enable row level security;
alter table public.relationships         enable row level security;
alter table public.relationship_settings enable row level security;
alter table public.relationship_requests enable row level security;
alter table public.messages              enable row level security;
alter table public.routines              enable row level security;
alter table public.routine_logs          enable row level security;
alter table public.devotionals           enable row level security;
alter table public.devotional_logs       enable row level security;
alter table public.reminders             enable row level security;
alter table public.achievements          enable row level security;
alter table public.streaks               enable row level security;
alter table public.bible_favorites       enable row level security;
alter table public.push_subscriptions    enable row level security;
alter table public.bible_books           enable row level security;
alter table public.bible_verses          enable row level security;

-- Helpers
create or replace function public.is_related(a uuid, b uuid) returns boolean
language sql stable as $$
  select exists(
    select 1 from public.relationships r
    where r.status = 'active'
      and ((r.user_1_id = a and r.user_2_id = b) or (r.user_1_id = b and r.user_2_id = a))
  );
$$;

create or replace function public.is_in_relationship(rel uuid, u uuid) returns boolean
language sql stable as $$
  select exists(
    select 1 from public.relationships r
    where r.id = rel and (r.user_1_id = u or r.user_2_id = u)
  );
$$;

-- USERS
drop policy if exists users_public_search on public.users;
create policy users_public_search on public.users for select
  using (auth.role() = 'authenticated');

drop policy if exists users_update_self on public.users;
create policy users_update_self on public.users for update
  using (id = auth.uid()) with check (id = auth.uid());

-- RELATIONSHIPS
drop policy if exists rel_read on public.relationships;
create policy rel_read on public.relationships for select
  using (user_1_id = auth.uid() or user_2_id = auth.uid());

drop policy if exists rel_update on public.relationships;
create policy rel_update on public.relationships for update
  using (user_1_id = auth.uid() or user_2_id = auth.uid());

drop policy if exists rel_delete on public.relationships;
create policy rel_delete on public.relationships for delete
  using (user_1_id = auth.uid() or user_2_id = auth.uid());

drop policy if exists rel_insert on public.relationships;
create policy rel_insert on public.relationships for insert
  with check (user_1_id = auth.uid() or user_2_id = auth.uid());

-- RELATIONSHIP SETTINGS
drop policy if exists rel_set_rw on public.relationship_settings;
create policy rel_set_rw on public.relationship_settings for all
  using (public.is_in_relationship(relationship_id, auth.uid()))
  with check (public.is_in_relationship(relationship_id, auth.uid()));

-- REQUESTS
drop policy if exists req_read on public.relationship_requests;
create policy req_read on public.relationship_requests for select
  using (from_user_id = auth.uid() or to_user_id = auth.uid());

drop policy if exists req_insert on public.relationship_requests;
create policy req_insert on public.relationship_requests for insert
  with check (from_user_id = auth.uid());

drop policy if exists req_update on public.relationship_requests;
create policy req_update on public.relationship_requests for update
  using (from_user_id = auth.uid() or to_user_id = auth.uid());

-- MESSAGES
drop policy if exists msg_read on public.messages;
create policy msg_read on public.messages for select
  using (public.is_in_relationship(relationship_id, auth.uid()));

drop policy if exists msg_insert on public.messages;
create policy msg_insert on public.messages for insert
  with check (sender_id = auth.uid() and public.is_in_relationship(relationship_id, auth.uid()));

drop policy if exists msg_update on public.messages;
create policy msg_update on public.messages for update
  using (public.is_in_relationship(relationship_id, auth.uid()))
  with check (public.is_in_relationship(relationship_id, auth.uid()));

-- ROUTINES
drop policy if exists routines_rw on public.routines;
create policy routines_rw on public.routines for all
  using (
    user_id = auth.uid()
    or (relationship_id is not null and public.is_in_relationship(relationship_id, auth.uid()))
  )
  with check (user_id = auth.uid());

drop policy if exists routine_logs_rw on public.routine_logs;
create policy routine_logs_rw on public.routine_logs for all
  using (
    user_id = auth.uid()
    or exists (
      select 1 from public.routines r
      where r.id = routine_id and r.relationship_id is not null
      and public.is_in_relationship(r.relationship_id, auth.uid())
    )
  )
  with check (user_id = auth.uid());

-- DEVOTIONALS
drop policy if exists devotionals_rw on public.devotionals;
create policy devotionals_rw on public.devotionals for all
  using (
    user_id = auth.uid()
    or (relationship_id is not null and public.is_in_relationship(relationship_id, auth.uid()))
  )
  with check (user_id = auth.uid());

drop policy if exists devotional_logs_rw on public.devotional_logs;
create policy devotional_logs_rw on public.devotional_logs for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- REMINDERS
drop policy if exists reminders_rw on public.reminders;
create policy reminders_rw on public.reminders for all
  using (
    user_id = auth.uid()
    or (relationship_id is not null and public.is_in_relationship(relationship_id, auth.uid()))
  )
  with check (user_id = auth.uid());

-- ACHIEVEMENTS / STREAKS
drop policy if exists achievements_rw on public.achievements;
create policy achievements_rw on public.achievements for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists streaks_rw on public.streaks;
create policy streaks_rw on public.streaks for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- BIBLE
drop policy if exists bible_books_read on public.bible_books;
create policy bible_books_read on public.bible_books for select using (true);

drop policy if exists bible_verses_read on public.bible_verses;
create policy bible_verses_read on public.bible_verses for select using (true);

drop policy if exists bible_fav_rw on public.bible_favorites;
create policy bible_fav_rw on public.bible_favorites for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- PUSH
drop policy if exists push_rw on public.push_subscriptions;
create policy push_rw on public.push_subscriptions for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- =========================================================
-- RPC
-- =========================================================
create or replace function public.accept_relationship_request(request_id uuid)
returns public.relationships
language plpgsql security definer set search_path = public as $$
declare
  req public.relationship_requests%rowtype;
  rel public.relationships%rowtype;
  u1 uuid; u2 uuid;
begin
  select * into req from public.relationship_requests where id = request_id;
  if not found then raise exception 'Solicitud no encontrada'; end if;
  if req.to_user_id <> auth.uid() then raise exception 'No autorizado'; end if;
  if req.status <> 'pending' then raise exception 'Solicitud ya procesada'; end if;

  u1 := least(req.from_user_id, req.to_user_id);
  u2 := greatest(req.from_user_id, req.to_user_id);

  insert into public.relationships (user_1_id, user_2_id, type, status)
  values (u1, u2, req.proposed_type, 'active')
  returning * into rel;

  update public.relationship_requests
  set status = 'accepted', responded_at = now()
  where id = request_id;

  return rel;
end $$;

create or replace function public.reject_relationship_request(request_id uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  update public.relationship_requests
  set status = 'rejected', responded_at = now()
  where id = request_id and to_user_id = auth.uid() and status = 'pending';
end $$;

-- =========================================================
-- REALTIME (idempotente)
-- =========================================================
do $$ begin
  perform 1 from pg_publication_tables
   where pubname='supabase_realtime' and schemaname='public' and tablename='messages';
  if not found then alter publication supabase_realtime add table public.messages; end if;

  perform 1 from pg_publication_tables
   where pubname='supabase_realtime' and schemaname='public' and tablename='relationship_requests';
  if not found then alter publication supabase_realtime add table public.relationship_requests; end if;

  perform 1 from pg_publication_tables
   where pubname='supabase_realtime' and schemaname='public' and tablename='relationships';
  if not found then alter publication supabase_realtime add table public.relationships; end if;
end $$;

-- =========================================================
-- SEED
-- =========================================================
insert into public.bible_books (id, name, abbreviation, testament, chapters) values
  (1,'Génesis','Gn','OT',50),(2,'Éxodo','Ex','OT',40),(3,'Levítico','Lv','OT',27),
  (4,'Números','Nm','OT',36),(5,'Deuteronomio','Dt','OT',34),(6,'Josué','Jos','OT',24),
  (40,'Mateo','Mt','NT',28),(41,'Marcos','Mr','NT',16),(42,'Lucas','Lc','NT',24),
  (43,'Juan','Jn','NT',21),(44,'Hechos','Hch','NT',28),(45,'Romanos','Ro','NT',16)
on conflict (id) do nothing;
