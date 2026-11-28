-- Two photographs sit in Chapter Two until memories are written for them.
insert into public.experience_content (key, content, is_published, is_sample)
values (
  'chapter_becoming',
  '{"mediaIds":["51d8a1a1-bd87-48bf-afdc-d72c4793a885","915d4a98-7041-4bda-bf9a-ed2d366d5944"]}'::jsonb,
  true,
  false
)
on conflict (key) do update
  set content = excluded.content, is_published = true, is_sample = false, updated_at = now();
