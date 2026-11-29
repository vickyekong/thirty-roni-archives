-- The countdown uses the smaller photograph when one exists. The original file is unchanged.

create or replace function public.countdown_public_photos()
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
    where e.key = 'countdown_album'
      and e.is_published
      and not e.is_sample
      and (item ->> 'mediaId') ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
  )
  select
    m.id,
    m.alt_text,
    coalesce(album.caption, m.caption),
    album.placement,
    album.sort_order,
    m.bucket,
    coalesce(m.display_path, m.storage_path)
  from album
  join public.media_assets as m on m.id = album.id
  where m.is_published
    and m.status = 'verified'
    and m.kind = 'image'
    and not m.is_sample
    and m.bucket = 'archive'
  order by album.sort_order;
$$;
