-- =========================================================
-- VINCULO - Políticas RLS
-- =========================================================

alter table public.users enable row level security;
alter table public.relationships enable row level security;
alter table public.relationship_settings enable row level security;
alter table public.relationship_requests enable row level security;
alter table public.messages enable row level security;
alter table public.routines enable row level security;
alter table public.routine_logs enable row level security;
alter table public.devotionals enable row level security;
alter table public.devotional_logs enable row level security;
alter table public.reminders enable row level security;
alter table public.achievements enable row level security;
alter table public.streaks enable row level security;
alter table public.bible_favorites enable row level security;
alter table public.push_subscriptions enable row level security;
alter table public.bible_books enable row level security;
alter table public.bible_verses enable row level security;

-- Helper: ¿existe relación activa entre dos usuarios?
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

-- USERS --------------------------------------------------
drop policy if exists users_read_related on public.users;
create policy users_read_related on public.users for select
  using (
    id = auth.uid()
    or public.is_related(id, auth.uid())
    or exists(
      select 1 from public.relationship_requests r
      where (r.from_user_id = auth.uid() and r.to_user_id = public.users.id)
         or (r.to_user_id = auth.uid() and r.from_user_id = public.users.id)
    )
  );

drop policy if exists users_public_search on public.users;
create policy users_public_search on public.users for select
  using (auth.role() = 'authenticated');

drop policy if exists users_update_self on public.users;
create policy users_update_self on public.users for update
  using (id = auth.uid()) with check (id = auth.uid());

-- RELATIONSHIPS -----------------------------------------
drop policy if exists rel_read on public.relationships;
create policy rel_read on public.relationships for select
  using (user_1_id = auth.uid() or user_2_id = auth.uid());

drop policy if exists rel_update on public.relationships;
create policy rel_update on public.relationships for update
  using (user_1_id = auth.uid() or user_2_id = auth.uid());

drop policy if exists rel_delete on public.relationships;
create policy rel_delete on public.relationships for delete
  using (user_1_id = auth.uid() or user_2_id = auth.uid());

-- Creación solo por función RPC (accept_request)
drop policy if exists rel_insert on public.relationships;
create policy rel_insert on public.relationships for insert
  with check (user_1_id = auth.uid() or user_2_id = auth.uid());

-- RELATIONSHIP SETTINGS ---------------------------------
drop policy if exists rel_set_rw on public.relationship_settings;
create policy rel_set_rw on public.relationship_settings for all
  using (public.is_in_relationship(relationship_id, auth.uid()))
  with check (public.is_in_relationship(relationship_id, auth.uid()));

-- REQUESTS ----------------------------------------------
drop policy if exists req_read on public.relationship_requests;
create policy req_read on public.relationship_requests for select
  using (from_user_id = auth.uid() or to_user_id = auth.uid());

drop policy if exists req_insert on public.relationship_requests;
create policy req_insert on public.relationship_requests for insert
  with check (from_user_id = auth.uid());

drop policy if exists req_update on public.relationship_requests;
create policy req_update on public.relationship_requests for update
  using (from_user_id = auth.uid() or to_user_id = auth.uid());

-- MESSAGES ----------------------------------------------
drop policy if exists msg_read on public.messages;
create policy msg_read on public.messages for select
  using (public.is_in_relationship(relationship_id, auth.uid()));

drop policy if exists msg_insert on public.messages;
create policy msg_insert on public.messages for insert
  with check (
    sender_id = auth.uid() and public.is_in_relationship(relationship_id, auth.uid())
  );

drop policy if exists msg_update on public.messages;
create policy msg_update on public.messages for update
  using (public.is_in_relationship(relationship_id, auth.uid()))
  with check (public.is_in_relationship(relationship_id, auth.uid()));

-- ROUTINES ----------------------------------------------
drop policy if exists routines_rw on public.routines;
create policy routines_rw on public.routines for all
  using (
    user_id = auth.uid()
    or (relationship_id is not null and public.is_in_relationship(relationship_id, auth.uid()))
  )
  with check (
    user_id = auth.uid()
  );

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

-- DEVOTIONALS -------------------------------------------
drop policy if exists devotionals_rw on public.devotionals;
create policy devotionals_rw on public.devotionals for all
  using (
    user_id = auth.uid()
    or (relationship_id is not null and public.is_in_relationship(relationship_id, auth.uid()))
  )
  with check (user_id = auth.uid());

drop policy if exists devotional_logs_rw on public.devotional_logs;
create policy devotional_logs_rw on public.devotional_logs for all
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- REMINDERS ---------------------------------------------
drop policy if exists reminders_rw on public.reminders;
create policy reminders_rw on public.reminders for all
  using (
    user_id = auth.uid()
    or (relationship_id is not null and public.is_in_relationship(relationship_id, auth.uid()))
  )
  with check (user_id = auth.uid());

-- ACHIEVEMENTS / STREAKS --------------------------------
drop policy if exists achievements_rw on public.achievements;
create policy achievements_rw on public.achievements for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists streaks_rw on public.streaks;
create policy streaks_rw on public.streaks for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- BIBLE -------------------------------------------------
drop policy if exists bible_books_read on public.bible_books;
create policy bible_books_read on public.bible_books for select using (true);

drop policy if exists bible_verses_read on public.bible_verses;
create policy bible_verses_read on public.bible_verses for select using (true);

drop policy if exists bible_fav_rw on public.bible_favorites;
create policy bible_fav_rw on public.bible_favorites for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- PUSH --------------------------------------------------
drop policy if exists push_rw on public.push_subscriptions;
create policy push_rw on public.push_subscriptions for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- =========================================================
-- RPC: aceptar/rechazar solicitudes de relación
-- =========================================================
create or replace function public.accept_relationship_request(request_id uuid)
returns public.relationships
language plpgsql security definer as $$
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
returns void language plpgsql security definer as $$
begin
  update public.relationship_requests
  set status = 'rejected', responded_at = now()
  where id = request_id and to_user_id = auth.uid() and status = 'pending';
end $$;

-- =========================================================
-- Realtime (idempotente)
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
