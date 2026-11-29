-- Chapter Three's year line: four photographs tagged 2023.
insert into public.timeline_milestones (id, collection_id, chapter, year, title, is_published, is_sample, sort_order)
select 'e7f8a9b0-1c2d-4e3f-a4b5-c6d7e8f90123', id, 'finding_her_way', 2023, '2023', true, false, 0
from public.archive_collections
where kind = 'original_thirty'
on conflict (id) do update
  set year = 2023, title = '2023', chapter = 'finding_her_way', is_published = true, is_sample = false, sort_order = 0, updated_at = now();

insert into public.milestone_media (milestone_id, media_id, sort_order) values
  ('e7f8a9b0-1c2d-4e3f-a4b5-c6d7e8f90123', 'c36ca3a3-1bff-470c-8f98-2e0bd35f9c8e', 0),
  ('e7f8a9b0-1c2d-4e3f-a4b5-c6d7e8f90123', '79164945-efdc-4a50-b95e-1ce27d49a50a', 1),
  ('e7f8a9b0-1c2d-4e3f-a4b5-c6d7e8f90123', '717da812-3b93-4c1b-af3d-6a93aaf4a3b3', 2),
  ('e7f8a9b0-1c2d-4e3f-a4b5-c6d7e8f90123', '145a07d9-533c-4993-b7e2-e67eb87c6f3f', 3)
on conflict (milestone_id, media_id) do update set sort_order = excluded.sort_order;
