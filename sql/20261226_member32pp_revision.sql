-- Bulk replacement preserves documents.id. Only the reviewed upload is available.
alter table public.pp32_member_plans add column reviewed_upload timestamptz;
update public.pp32_member_plans m set reviewed_upload=d.uploaded_at
from public.documents d join public.rlcs r on r.id=d.rlc_id
where m.document_id=d.id and m.rlc_id=r.id
 and (r.code,d.uploaded_at) in (
 ('RLC2','2026-12-26 20:25:55.343+00'::timestamptz),
 ('RLC3','2026-12-26 20:25:57.658+00'::timestamptz),
 ('RLC4','2026-12-26 20:26:00.201+00'::timestamptz),
 ('RLC5','2026-12-26 20:26:02.246+00'::timestamptz),
 ('RLC6','2026-12-26 20:26:07.942+00'::timestamptz),
 ('RLC7','2026-12-26 20:26:04.724+00'::timestamptz),
 ('RLC8','2026-12-26 20:26:12.255+00'::timestamptz),
 ('RLC9','2026-12-26 20:26:10.089+00'::timestamptz));

alter table public.pp32_member_plans alter column reviewed_upload set not null;
alter policy member32_read_reviewed on public.pp32_member_plans
using (
 exists (select 1 from public.profiles u where u.id=(select auth.uid())
         and u.active and u.role='member_pp32')
 and exists (select 1 from public.documents d
  join public.rlcs r on r.id=d.rlc_id join public.projects p on p.id=r.project_id
  where d.id=pp32_member_plans.document_id and d.rlc_id=pp32_member_plans.rlc_id
    and d.uploaded_at=pp32_member_plans.reviewed_upload and d.category='Sveska 5' and d.is_current and p.code='pp32')
 );

notify pgrst, 'reload schema';