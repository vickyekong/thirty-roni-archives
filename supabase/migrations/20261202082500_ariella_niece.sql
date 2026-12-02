-- Correct Ariella's relationship label.
update public.contributors
set
  relationship = 'Niece',
  updated_at = now()
where id = 'c120836d-0421-438b-9e4d-1baaa00462bb';

update public.contributor_profiles
set
  relationship_label = 'Niece',
  updated_at = now()
where id = 'a2f888dc-15c1-43a5-bb15-dc50f5518899';
