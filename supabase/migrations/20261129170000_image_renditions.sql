-- Smaller copies of published photographs. The original file stays at storage_path.
-- display_path is the copy used in the chapters and the full-screen view.
-- thumb_path is the copy used in the picture grid.
-- Visitors can sign a file only when a published row points at it.

alter table public.media_assets
  add column if not exists display_path text,
  add column if not exists thumb_path text;

drop policy if exists "media: public published files" on storage.objects;
create policy "media: public published files" on storage.objects
  for select to anon, authenticated
  using (
    bucket_id in ('contributions', 'archive')
    and exists (
      select 1 from public.media_assets m
      where m.bucket = storage.objects.bucket_id
        and (
          m.storage_path = storage.objects.name
          or m.display_path = storage.objects.name
          or m.thumb_path = storage.objects.name
        )
        and m.is_published
        and m.status = 'verified'
        and not m.is_sample
        and m.audience = 'everyone'
    )
  );

drop policy if exists "media: viewers read published" on storage.objects;
create policy "media: viewers read published" on storage.objects
  for select to authenticated
  using (
    bucket_id in ('contributions', 'archive')
    and (select private.can_view_experience())
    and exists (
      select 1 from public.media_assets m
      where m.bucket = storage.objects.bucket_id
        and (
          m.storage_path = storage.objects.name
          or m.display_path = storage.objects.name
          or m.thumb_path = storage.objects.name
        )
    )
  );
