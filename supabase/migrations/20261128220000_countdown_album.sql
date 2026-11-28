-- The photographs beside the countdown are their own set, separate from Chapter One.
-- The first frame is the large portrait. Later photographs overlap it, up to three.

insert into public.experience_content (key, content, is_published, is_sample)
values (
  'countdown_album',
  '{"album":[{"mediaId":"8ad5ef1b-c164-45e8-9743-4396ebc7c515","caption":""}]}'::jsonb,
  true,
  false
)
on conflict (key) do update
  set content = excluded.content, is_published = true, is_sample = false, updated_at = now();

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
  select m.id, m.alt_text, coalesce(album.caption, m.caption), album.placement, album.sort_order, m.bucket, m.storage_path
  from album
  join public.media_assets as m on m.id = album.id
  where m.is_published
    and m.status = 'verified'
    and m.kind = 'image'
    and not m.is_sample
    and m.bucket = 'archive'
  order by album.sort_order;
$$;

revoke all on function public.countdown_public_photos() from public;
grant execute on function public.countdown_public_photos() to anon, authenticated;
