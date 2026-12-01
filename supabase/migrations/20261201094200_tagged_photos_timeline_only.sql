-- Photographs with timeline tags belong only to their Chapter Three milestones.
update public.experience_content
set
  content = '{"mediaIds":[]}'::jsonb,
  is_published = false,
  updated_at = now()
where key = 'picture_gallery';
