-- Three untagged photographs supplied for the Pictures gallery.
insert into public.media_assets (
  collection_id, bucket, storage_path, thumb_path, purpose, kind, mime_type,
  size_bytes, width, height, alt_text, audience, status, is_published,
  is_sample, original_filename
)
select
  c.id, 'archive', v.storage_path, v.thumb_path, 'curated', 'image', 'image/jpeg',
  v.size_bytes, v.width, v.height, v.alt_text, 'everyone', 'verified', true,
  false, v.original_filename
from public.archive_collections c
cross join (
  values
    (
      'original/53d70f6b-90c0-4f7d-94ee-dc5630f2129b.jpg',
      'thumb/18df7748-f5c7-4169-9033-1ae47409e80d.jpg',
      223087, 653, 1024,
      'Two women laughing together outdoors beside a black vehicle.',
      'pictures/laughing-by-car.jpg'
    ),
    (
      'original/f5a76380-82f8-472a-9483-6fa974ae6987.jpg',
      'thumb/fa77da6f-81e3-45b5-8da6-39f1ea839c7c.jpg',
      323255, 768, 1024,
      'Two women smiling outdoors beside a Statistics sculpture.',
      'pictures/by-the-statistics-sculpture.jpg'
    ),
    (
      'original/8359a705-8e83-40b9-b620-fba860a05ea7.jpg',
      null,
      113613, 627, 1024,
      'Three women seated together in an auditorium with red chairs.',
      'pictures/friends-in-an-auditorium.jpg'
    )
) as v(storage_path, thumb_path, size_bytes, width, height, alt_text, original_filename)
where c.kind = 'original_thirty'
  and not exists (
    select 1
    from public.media_assets existing
    where existing.original_filename = v.original_filename
  );

update public.media_assets
set is_published = true, status = 'verified', is_sample = false, updated_at = now()
where original_filename in (
  'pictures/laughing-by-car.jpg',
  'pictures/by-the-statistics-sculpture.jpg',
  'pictures/friends-in-an-auditorium.jpg'
);
