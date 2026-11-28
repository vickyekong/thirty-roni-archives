-- Fourteen photographs sit in Chapter Three until memories are written for them.
insert into public.experience_content (key, content, is_published, is_sample)
values (
  'chapter_finding_her_way',
  '{"mediaIds":["ee20898f-ed47-4d8d-b6c0-901650b4f543","a87815df-8688-4ef4-ba00-c63abaa15fa0","7ff99e30-051a-476d-801e-8cc68a688b58","8558147c-e5b5-4846-8fc1-2aba6e7e5eac","4a9cef6c-d27e-4794-aa11-1335e91c3b9f","5ca8ecc4-32ce-452b-b0cf-bf7429b15a94","8441af1e-c0f6-406e-944c-05f90b5598b1","9164e773-66ab-43bd-b3f0-22e6d15541de","f9318814-87d2-418c-aaa7-a5711e431183","72e9bb3d-95b2-4d9a-a053-c3eac1f9ea5b","c645f144-d16f-4b1a-bd37-8f32c40b2345","1df21505-f689-4cd3-b330-c68e56de4391","bc0e3f51-f140-4489-8f54-dab526026e8b","3b31a25f-8101-4c22-a7ad-9fbc08cda1b0"]}'::jsonb,
  true,
  false
)
on conflict (key) do update
  set content = excluded.content, is_published = true, is_sample = false, updated_at = now();
