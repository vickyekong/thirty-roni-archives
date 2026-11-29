-- Chapter Three's year line: the office photographs are Work life, 2025.
insert into public.timeline_milestones (id, collection_id, chapter, year, title, is_published, is_sample, sort_order)
select 'b7c2d4e6-1a90-4f58-9b33-6e5d4c3b2a10', id, 'finding_her_way', 2025, 'Work life', true, false, 1
from public.archive_collections
where kind = 'original_thirty'
on conflict (id) do update
  set year = 2025, title = 'Work life', chapter = 'finding_her_way', is_published = true, is_sample = false, sort_order = 1, updated_at = now();

insert into public.milestone_media (milestone_id, media_id, sort_order) values
  ('b7c2d4e6-1a90-4f58-9b33-6e5d4c3b2a10', 'ee20898f-ed47-4d8d-b6c0-901650b4f543', 0),
  ('b7c2d4e6-1a90-4f58-9b33-6e5d4c3b2a10', '8441af1e-c0f6-406e-944c-05f90b5598b1', 1)
on conflict (milestone_id, media_id) do update set sort_order = excluded.sort_order;

update public.media_assets
set caption = 'Work life, 2025',
    alt_text = 'Roni at the office, resting her chin on her hand, wearing pink-framed sunglasses and a mustard cardigan. Work life, 2025.'
where id = 'ee20898f-ed47-4d8d-b6c0-901650b4f543';

update public.media_assets
set caption = 'Work life, 2025',
    alt_text = 'Roni at the office, wearing pink-framed glasses, a brown top and earphones. Work life, 2025.'
where id = '8441af1e-c0f6-406e-944c-05f90b5598b1';
