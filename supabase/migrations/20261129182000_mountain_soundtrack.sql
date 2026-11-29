-- Replace the archive soundtrack label. The audio object itself is uploaded privately.
update public.experience_content
set
  content = jsonb_build_object(
    'mediaId', 'e74d99ff-9bbc-408e-b809-7acadffbda2e',
    'title', 'The Mountain',
    'credit', 'Celebration Music'
  ),
  is_published = true,
  is_sample = false,
  updated_at = now()
where key = 'music';
