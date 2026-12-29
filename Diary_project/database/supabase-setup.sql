-- Run this in Supabase: SQL Editor > paste everything > Run.
-- It is safe to run again. It never deletes entries.

-- 1. The table. One row is one diary entry, already encrypted by the browser.
create table if not exists public.diary_entries (
  user_id uuid   not null default auth.uid() references auth.users (id) on delete cascade,
  id      text   not null check (char_length(id) between 1 and 64),
  data    text   not null check (char_length(data) <= 200000),  -- encrypted text
  m       bigint not null check (m > 0),                        -- time the entry was changed
  rev     bigint not null default 0,                            -- save order, filled in below
  primary key (user_id, id)
);

create index if not exists diary_entries_sync on public.diary_entries (user_id, rev);

-- 2. Every save gets the next number, so a device can ask "what is new since 120?"
create sequence if not exists public.diary_entries_rev;

create or replace function public.diary_entries_before_save()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  -- The newest copy wins: ignore a save that is not newer than what we have.
  if tg_op = 'UPDATE' and new.m <= old.m then
    return null;
  end if;
  new.rev := nextval('public.diary_entries_rev');
  return new;
end;
$$;

drop trigger if exists diary_entries_before_save on public.diary_entries;
create trigger diary_entries_before_save
  before insert or update on public.diary_entries
  for each row execute function public.diary_entries_before_save();

-- 3. Row Level Security: each signed-in user reaches only their own rows.
alter table public.diary_entries enable row level security;

drop policy if exists "read own entries" on public.diary_entries;
create policy "read own entries" on public.diary_entries
  for select to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "add own entries" on public.diary_entries;
create policy "add own entries" on public.diary_entries
  for insert to authenticated with check ((select auth.uid()) = user_id);

drop policy if exists "change own entries" on public.diary_entries;
create policy "change own entries" on public.diary_entries
  for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- 4. Who may use the table at all. Visitors who are not signed in (anon) get nothing.
--    Nobody gets delete: a deleted line is saved as a "deleted" mark, so other devices learn of it.
revoke all on public.diary_entries from anon, authenticated;
revoke all on sequence public.diary_entries_rev from anon, authenticated;
grant select, insert, update on public.diary_entries to authenticated;
grant usage on sequence public.diary_entries_rev to authenticated;
