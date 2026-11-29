-- One more photograph sits in Chapter Two until a year is given for it.
update public.experience_content
set content = jsonb_set(
      content,
      '{mediaIds}',
      (content->'mediaIds') || '["4a66cc82-a825-46a8-a2dc-ae277f89be0f"]'::jsonb
    ),
    is_published = true,
    is_sample = false,
    updated_at = now()
where key = 'chapter_becoming'
  and not (content->'mediaIds' ? '4a66cc82-a825-46a8-a2dc-ae277f89be0f');
