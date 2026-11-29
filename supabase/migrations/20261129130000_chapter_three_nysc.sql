-- Chapter Three's year line: the certificate photographs are NYSC, 2025.
insert into public.timeline_milestones (id, collection_id, chapter, year, title, is_published, is_sample, sort_order)
select '6f0e2a11-9c4b-4d7e-a1f2-8b3c5d6e7f80', id, 'finding_her_way', 2025, 'NYSC', true, false, 0
from public.archive_collections
where kind = 'original_thirty'
on conflict (id) do update
  set year = 2025, title = 'NYSC', chapter = 'finding_her_way', is_published = true, is_sample = false, updated_at = now();

insert into public.milestone_media (milestone_id, media_id, sort_order) values
  ('6f0e2a11-9c4b-4d7e-a1f2-8b3c5d6e7f80', '3b31a25f-8101-4c22-a7ad-9fbc08cda1b0', 0),
  ('6f0e2a11-9c4b-4d7e-a1f2-8b3c5d6e7f80', 'bc0e3f51-f140-4489-8f54-dab526026e8b', 1)
on conflict (milestone_id, media_id) do update set sort_order = excluded.sort_order;

update public.media_assets
set caption = 'NYSC, 2025',
    alt_text = 'Roni holding a certificate of national service, NYSC, 2025.'
where id in ('3b31a25f-8101-4c22-a7ad-9fbc08cda1b0', 'bc0e3f51-f140-4489-8f54-dab526026e8b');
