-- Only a reviewed Sveska 5 revision can unlock a member plan.
alter table public.profiles drop constraint profiles_role_check;
alter table public.profiles add constraint profiles_role_check
 check (role in ('admin','leader','member','viewer','guest_pp32','member_pp32'));

create or replace function private.is_pp32_guest()
returns boolean language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.profiles
 where id=auth.uid() and active and role in ('guest_pp32','member_pp32')) $$;

create table public.pp32_member_plans (
 rlc_id uuid primary key references public.rlcs(id) on delete cascade,
 document_id uuid not null unique references public.documents(id) on delete cascade,
 page_number integer not null check (page_number > 0)
);
alter table public.pp32_member_plans enable row level security;
revoke all on public.pp32_member_plans from public, anon, authenticated;
grant select on public.pp32_member_plans to authenticated;
create policy member32_read_reviewed on public.pp32_member_plans
 for select to authenticated using (
 exists (select 1 from public.profiles u where u.id=(select auth.uid())
         and u.active and u.role='member_pp32')
 and exists (select 1 from public.documents d
  join public.rlcs r on r.id=d.rlc_id join public.projects p on p.id=r.project_id
  where d.id=pp32_member_plans.document_id and d.rlc_id=pp32_member_plans.rlc_id
    and d.category='Sveska 5' and d.is_current and p.code='pp32')
 );
create policy member32_cables_read on public.rlc_cable_items
 for select to authenticated using (
 exists (select 1 from public.profiles u where u.id=(select auth.uid())
         and u.active and u.role='member_pp32')
 and rlc_id in (select m.rlc_id from public.pp32_member_plans m)
 );

insert into public.pp32_member_plans(rlc_id,document_id,page_number)
select r.id,d.id,case when r.code in ('RLC7','RLC8') then 32 else 31 end
from public.rlcs r join public.projects p on p.id=r.project_id
join public.documents d on d.rlc_id=r.id
where p.code='pp32' and r.code ~ '^RLC[2-9]$'
 and d.category='Sveska 5' and d.is_current
 and (r.code,d.uploaded_at) in (
 ('RLC2','2026-12-26 20:25:55.343+00'::timestamptz),
 ('RLC3','2026-12-26 20:25:57.658+00'::timestamptz),
 ('RLC4','2026-12-26 20:26:00.201+00'::timestamptz),
 ('RLC5','2026-12-26 20:26:02.246+00'::timestamptz),
 ('RLC6','2026-12-26 20:26:07.942+00'::timestamptz),
 ('RLC7','2026-12-26 20:26:04.724+00'::timestamptz),
 ('RLC8','2026-12-26 20:26:12.255+00'::timestamptz),
 ('RLC9','2026-12-26 20:26:10.089+00'::timestamptz));
do $$ begin
 if (select count(*) from public.pp32_member_plans) <> 8 then
  raise exception 'Expected eight reviewed plans';
 end if;
end $$;
notify pgrst, 'reload schema';