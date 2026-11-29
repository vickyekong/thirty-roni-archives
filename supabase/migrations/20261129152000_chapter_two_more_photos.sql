-- Three more photographs sit in Chapter Two until a year is given for them.
update public.experience_content
set content = jsonb_set(
      content,
      '{mediaIds}',
      (content->'mediaIds') || '["e40e85c8-d4fe-4bf7-be27-341fe9cfb80b","655e7278-e1f2-413d-87d7-854fd2780d59","67210bd3-4960-4e9c-afa7-111469822783"]'::jsonb
    ),
    is_published = true,
    is_sample = false,
    updated_at = now()
where key = 'chapter_becoming'
  and not (content->'mediaIds' ? 'e40e85c8-d4fe-4bf7-be27-341fe9cfb80b');
