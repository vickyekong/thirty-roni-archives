-- The music button stays silent until a visitor presses play.
insert into public.experience_content (key, content, is_published, is_sample)
values (
  'music',
  '{"mediaId":"e74d99ff-9bbc-408e-b809-7acadffbda2e","title":"A quiet room","credit":"Written for this archive"}'::jsonb,
  true,
  false
)
on conflict (key) do update
  set content = excluded.content, is_published = true, is_sample = false, updated_at = now();
