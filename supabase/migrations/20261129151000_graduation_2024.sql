-- Chapter Three's year line: graduation photographs, 2024.
insert into public.timeline_milestones (id, collection_id, chapter, year, title, is_published, is_sample, sort_order)
select 'a9b8c7d6-e5f4-4a3b-8c2d-1e0f9a8b7c6d', id, 'finding_her_way', 2024, 'Graduation', true, false, 1
from public.archive_collections
where kind = 'original_thirty'
on conflict (id) do update
  set year = 2024, title = 'Graduation', chapter = 'finding_her_way', is_published = true, is_sample = false, sort_order = 1, updated_at = now();

insert into public.milestone_media (milestone_id, media_id, sort_order) values
  ('a9b8c7d6-e5f4-4a3b-8c2d-1e0f9a8b7c6d', '54334022-0a3c-4553-8e4a-f00e5c845592', 0),
  ('a9b8c7d6-e5f4-4a3b-8c2d-1e0f9a8b7c6d', '7d166f83-c30f-4a7f-9a73-fc20e4307567', 1),
  ('a9b8c7d6-e5f4-4a3b-8c2d-1e0f9a8b7c6d', 'dd66dfbd-fa86-492e-90a7-d0a1ebaa2c7c', 2)
on conflict (milestone_id, media_id) do update set sort_order = excluded.sort_order;
