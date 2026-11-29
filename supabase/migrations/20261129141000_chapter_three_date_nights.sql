-- Chapter Three's year line: the gowns are Date nights and social life, 2025.
insert into public.timeline_milestones (id, collection_id, chapter, year, title, is_published, is_sample, sort_order)
select 'c8d1e2f3-4a5b-4c6d-8e7f-9a0b1c2d3e4f', id, 'finding_her_way', 2025, 'Date nights and social life', true, false, 2
from public.archive_collections
where kind = 'original_thirty'
on conflict (id) do update
  set year = 2025, title = 'Date nights and social life', chapter = 'finding_her_way', is_published = true, is_sample = false, sort_order = 2, updated_at = now();

insert into public.milestone_media (milestone_id, media_id, sort_order) values
  ('c8d1e2f3-4a5b-4c6d-8e7f-9a0b1c2d3e4f', '72e9bb3d-95b2-4d9a-a053-c3eac1f9ea5b', 0),
  ('c8d1e2f3-4a5b-4c6d-8e7f-9a0b1c2d3e4f', 'c645f144-d16f-4b1a-bd37-8f32c40b2345', 1),
  ('c8d1e2f3-4a5b-4c6d-8e7f-9a0b1c2d3e4f', '9164e773-66ab-43bd-b3f0-22e6d15541de', 2),
  ('c8d1e2f3-4a5b-4c6d-8e7f-9a0b1c2d3e4f', 'f9318814-87d2-418c-aaa7-a5711e431183', 3),
  ('c8d1e2f3-4a5b-4c6d-8e7f-9a0b1c2d3e4f', '1df21505-f689-4cd3-b330-c68e56de4391', 4)
on conflict (milestone_id, media_id) do update set sort_order = excluded.sort_order;

update public.media_assets
set caption = 'Date nights and social life, 2025'
where id in (
  '72e9bb3d-95b2-4d9a-a053-c3eac1f9ea5b',
  'c645f144-d16f-4b1a-bd37-8f32c40b2345',
  '9164e773-66ab-43bd-b3f0-22e6d15541de',
  'f9318814-87d2-418c-aaa7-a5711e431183',
  '1df21505-f689-4cd3-b330-c68e56de4391'
);
