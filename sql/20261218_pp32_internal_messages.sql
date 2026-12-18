-- PP32: unilateral administrator messages, with one receipt per recipient.
-- No existing tables, users, authentication, or policies are changed.
create table public.pp32_internal_messages (
  id uuid primary key default gen_random_uuid(),
  batch_id uuid not null,
  sender_id uuid default auth.uid() references public.profiles(id) on delete set null,
  recipient_id uuid not null references public.profiles(id) on delete cascade,
  subject text not null check (char_length(btrim(subject)) between 1 and 120),
  body text not null check (char_length(btrim(body)) between 1 and 4000),
  created_at timestamptz not null default statement_timestamp(),
  read_at timestamptz,
  unique (batch_id, recipient_id)
);
create index pp32_messages_recipient_created_idx on public.pp32_internal_messages(recipient_id, created_at desc, id desc);
create index pp32_messages_sender_created_idx on public.pp32_internal_messages(sender_id, created_at desc, id desc);
create index pp32_messages_unread_idx on public.pp32_internal_messages(recipient_id) where read_at is null;

alter table public.pp32_internal_messages enable row level security;
revoke all on public.pp32_internal_messages from public, anon, authenticated;
grant select on public.pp32_internal_messages to authenticated;
grant insert (batch_id, recipient_id, subject, body) on public.pp32_internal_messages to authenticated;
grant update (read_at) on public.pp32_internal_messages to authenticated;

create policy pp32_messages_select_own on public.pp32_internal_messages
  for select to authenticated using (
    (sender_id = (select auth.uid()) and (select private.is_super_admin()))
    or (recipient_id = (select auth.uid()) and
      ((select private.is_active_user()) or (select private.is_pp32_guest())))
  );

create policy pp32_messages_admin_send on public.pp32_internal_messages
  for insert to authenticated with check (
    (select private.is_super_admin())
    and sender_id = (select auth.uid())
    and recipient_id <> (select auth.uid())
    and read_at is null
    and exists(select 1 from public.profiles p where p.id = recipient_id and p.active)
  );

create policy pp32_messages_recipient_read on public.pp32_internal_messages
  for update to authenticated
  using (
    recipient_id = (select auth.uid())
    and read_at is null
    and ((select private.is_active_user()) or (select private.is_pp32_guest()))
  )
  with check (
    recipient_id = (select auth.uid())
    and read_at is not null
    and ((select private.is_active_user()) or (select private.is_pp32_guest()))
  );

-- The read timestamp is assigned by Postgres, never trusted from the browser.
create function private.pp32_internal_message_read_timestamp()
returns trigger
language plpgsql
security invoker
set search_path = pg_catalog
as $$
begin
  new.read_at := statement_timestamp();
  return new;
end;
$$;
revoke all on function private.pp32_internal_message_read_timestamp() from public, anon, authenticated;
create trigger pp32_messages_read_timestamp
  before update of read_at on public.pp32_internal_messages
  for each row execute function private.pp32_internal_message_read_timestamp();
