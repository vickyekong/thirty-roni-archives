-- The four Chapter One photographs are visible on the public countdown before launch.
-- Nothing else in the archive is. The function only returns published, verified,
-- non-sample images named by the published Chapter One arrangement.

create or replace function public.chapter_one_public_photos()
returns table (
  id uuid,
  alt_text text,
  caption text,
  placement text,
  sort_order integer,
  bucket text,
  storage_path text
)
language sql
stable
security definer
set search_path = public
as $$
  with album as (
    select
      (item ->> 'mediaId')::uuid as id,
      nullif(item ->> 'caption', '') as caption,
      case when ordinality = 1 then 'featured' else 'small' end as placement,
      ordinality::integer as sort_order
    from public.experience_content as e
    cross join lateral jsonb_array_elements(e.content -> 'album') with ordinality as album_item(item, ordinality)
    where e.key = 'chapter_one'
      and e.is_published
      and not e.is_sample
      and (item ->> 'mediaId') ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
  ),
  moments as (
    select
      photo_id::uuid as id,
      null::text as caption,
      'moment'::text as placement,
      (100 + photo_no)::integer as sort_order
    from public.experience_content as e
    cross join lateral jsonb_array_elements(e.content -> 'moments') as moment
    cross join lateral jsonb_array_elements_text(moment -> 'mediaIds') with ordinality as moment_photo(photo_id, photo_no)
    where e.key = 'chapter_one'
      and e.is_published
      and not e.is_sample
      and coalesce((moment ->> 'hidden')::boolean, false) = false
      and photo_id ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
  ),
  chosen as (
    select * from album
    union all
    select * from moments
  )
  select m.id, m.alt_text, coalesce(chosen.caption, m.caption), chosen.placement, chosen.sort_order, m.bucket, m.storage_path
  from chosen
  join public.media_assets as m on m.id = chosen.id
  where m.is_published
    and m.status = 'verified'
    and m.kind = 'image'
    and not m.is_sample
    and m.bucket = 'archive'
  order by chosen.sort_order;
$$;

revoke all on function public.chapter_one_public_photos() from public;
grant execute on function public.chapter_one_public_photos() to anon, authenticated;

-- Signed URLs still require a storage read. This allows only the files the function returns.
create policy "media: public chapter one photos" on storage.objects
  for select to anon, authenticated
  using (
    bucket_id = 'archive'
    and name in (select storage_path from public.chapter_one_public_photos())
  );
