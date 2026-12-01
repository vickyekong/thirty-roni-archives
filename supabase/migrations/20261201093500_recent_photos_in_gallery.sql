-- These photographs remain in their Chapter Three milestones and also appear in Pictures.
insert into public.experience_content (key, content, is_published, is_sample)
values (
  'picture_gallery',
  jsonb_build_object(
    'mediaIds',
    jsonb_build_array(
      '7b057b04-6bb8-4cb0-af82-6acb9cc24e5a',
      '6be0425c-09e6-4bc1-8575-0c97d415b70f'
    )
  ),
  true,
  false
)
on conflict (key) do update
set
  content = excluded.content,
  is_published = true,
  is_sample = false,
  updated_at = now();
