-- Chapter Three's year line: eight photographs from Oge's wedding, 2024.
insert into public.timeline_milestones (id, collection_id, chapter, year, title, is_published, is_sample, sort_order)
select 'd4e5f6a7-8b9c-4d0e-a1f2-b3c4d5e6f708', id, 'finding_her_way', 2024, 'Oge’s wedding', true, false, 0
from public.archive_collections
where kind = 'original_thirty'
on conflict (id) do update
  set year = 2024, title = 'Oge’s wedding', chapter = 'finding_her_way', is_published = true, is_sample = false, sort_order = 0, updated_at = now();

insert into public.milestone_media (milestone_id, media_id, sort_order) values
  ('d4e5f6a7-8b9c-4d0e-a1f2-b3c4d5e6f708', '53603b84-eb32-4cbb-a38b-79305b35d9b0', 0),
  ('d4e5f6a7-8b9c-4d0e-a1f2-b3c4d5e6f708', 'efdf9c48-2ea5-4166-89ac-116ab24d7a50', 1),
  ('d4e5f6a7-8b9c-4d0e-a1f2-b3c4d5e6f708', '2a6e289a-fe93-4921-817c-9db05098a5ef', 2),
  ('d4e5f6a7-8b9c-4d0e-a1f2-b3c4d5e6f708', '0fb6e4da-2e31-4f21-8789-e3afaf641afd', 3),
  ('d4e5f6a7-8b9c-4d0e-a1f2-b3c4d5e6f708', '6572d503-6378-4e95-accb-299fb9417783', 4),
  ('d4e5f6a7-8b9c-4d0e-a1f2-b3c4d5e6f708', 'da60cbca-5885-4443-bfd5-b5fc14b95e91', 5),
  ('d4e5f6a7-8b9c-4d0e-a1f2-b3c4d5e6f708', 'eab97158-59de-4e59-85aa-6e40e1bd4af2', 6),
  ('d4e5f6a7-8b9c-4d0e-a1f2-b3c4d5e6f708', '366d5c79-5e66-4a3e-a499-5b40ce8c02c5', 7)
on conflict (milestone_id, media_id) do update set sort_order = excluded.sort_order;
