-- Before 3 December the countdown stays up, and Explore now opens the same published
-- archive Roni will see. Sample rows stay curator-only. Unpublished files stay private.
-- Cards that still say "Placeholder:" are withdrawn so they are not shown as real messages.

update public.contributor_profiles
set is_published = false
where message like 'Placeholder:%';

create policy "archive_collections: public original" on public.archive_collections
  for select to anon, authenticated
  using (kind = 'original_thirty');

create policy "chapters: public published" on public.chapters
  for select to anon, authenticated
  using (is_published);

create policy "experience_content: public published" on public.experience_content
  for select to anon, authenticated
  using (is_published and not is_sample);

create policy "contributor_profiles: public published" on public.contributor_profiles
  for select to anon, authenticated
  using (is_published and not is_sample);

create policy "memories: public published" on public.memories
  for select to anon, authenticated
  using (
    is_published and not is_sample and audience = 'everyone'
    and collection_id in (select id from public.archive_collections where kind = 'original_thirty')
  );

create policy "timeline_milestones: public published" on public.timeline_milestones
  for select to anon, authenticated
  using (
    is_published and not is_sample
    and collection_id in (select id from public.archive_collections where kind = 'original_thirty')
  );

create policy "birthday_wishes: public published" on public.birthday_wishes
  for select to anon, authenticated
  using (
    is_published and not is_sample and audience = 'everyone'
    and collection_id in (select id from public.archive_collections where kind = 'original_thirty')
  );

create policy "letters: public published" on public.letters
  for select to anon, authenticated
  using (
    is_published and not is_sample and audience = 'everyone'
    and collection_id in (select id from public.archive_collections where kind = 'original_thirty')
  );

create policy "media_assets: public published" on public.media_assets
  for select to anon, authenticated
  using (
    is_published and status = 'verified' and not is_sample and audience = 'everyone'
    and (collection_id is null or collection_id in (select id from public.archive_collections where kind = 'original_thirty'))
  );

create policy "milestone_memories: public read" on public.milestone_memories
  for select to anon, authenticated
  using (exists (select 1 from public.timeline_milestones m where m.id = milestone_id and m.is_published and not m.is_sample));

create policy "milestone_media: public read" on public.milestone_media
  for select to anon, authenticated
  using (exists (select 1 from public.timeline_milestones m where m.id = milestone_id and m.is_published and not m.is_sample));

create policy "memory_media: public read" on public.memory_media
  for select to anon, authenticated
  using (exists (select 1 from public.memories m where m.id = memory_id and m.is_published and not m.is_sample and m.audience = 'everyone'));

create policy "media: public published files" on storage.objects
  for select to anon, authenticated
  using (
    bucket_id in ('contributions', 'archive')
    and exists (
      select 1 from public.media_assets m
      where m.bucket = storage.objects.bucket_id
        and m.storage_path = storage.objects.name
        and m.is_published
        and m.status = 'verified'
        and not m.is_sample
        and m.audience = 'everyone'
    )
  );
