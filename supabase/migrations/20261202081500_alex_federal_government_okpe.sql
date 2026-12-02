-- Add Alex and Federal Government, and publish Okpe's supplied message.
insert into public.contributors (id, full_name, relationship, category, is_sample)
values
  ('ebff91a2-7ddb-4683-8acc-620e99d3ef2c', 'Alex', 'Son', 'sibling', false),
  ('540d8174-b220-4d47-8f1a-6a6c24a3a95a', 'Federal Government', 'Dad', 'parent', false)
on conflict (id) do update
set
  full_name = excluded.full_name,
  relationship = excluded.relationship,
  category = excluded.category,
  is_sample = false,
  updated_at = now();

insert into public.contributor_profiles (
  id, contributor_id, display_name, relationship_label, message,
  sort_order, is_published, is_sample
)
values
  (
    'fec3c436-7cc5-4597-8b86-d0e43492eb12',
    'ebff91a2-7ddb-4683-8acc-620e99d3ef2c',
    'Alex',
    'Son',
    $alex$To My Beloved Veronica
Words cannot Truly describe who you are… you’re amazing, you’re an ever shining sun, an ever shining star, a wonderful and pure soul ❤️‍🔥
You’re majestic in nature, beautiful to look upon truly God made a masterpiece in you. As you age today may you continue to grow in wealth, wisdom and power.
Happy birthday my sweet Veronica you’ve been so sweet to me from the first day we ever met and looked after me like your child. I love you so much mother ❤️$alex$,
    6,
    true,
    false
  ),
  (
    '8b147098-88d4-42a9-8960-613255c73449',
    '540d8174-b220-4d47-8f1a-6a6c24a3a95a',
    'Federal Government',
    'Dad',
    $dad$Adiah Udo
I am happy about your new age,
I pray that God helps you on this new path and job, I pray that God protects you and continues to bless and I want you to focus and keep growing and know that I am proud of you.$dad$,
    1,
    true,
    false
  )
on conflict (id) do update
set
  display_name = excluded.display_name,
  relationship_label = excluded.relationship_label,
  message = excluded.message,
  sort_order = excluded.sort_order,
  is_published = true,
  is_sample = false,
  updated_at = now();

update public.contributor_profiles
set
  message = $okpe$Hmmm my G, where can I start from?
Is it the times you used to give me 50 naira when I was in Jss1?
Or when you became head girl?
Or the times I’d be forced to wait for you because everybody wanted to date Veronica lol
You’ve just always been selfless when it comes to me.
I’m comfortable calling you my second mummy because I’m sure you’ll take care of me like you’re my mom.
I loveeee you so very much
More than words can describe
I love to see you win, because I think to a point I saw you taking Ls
I’m proud of you woman of my dreams
Your face card alone is high limit
I pray for you everyday
I love you so much baby
You’re an elder sister I’m proud of. You’re the only one I’ll allow to be my senior sef if it’s not you then I don’t want

This new year comes with assurance and growth and peace
God bless you ( my mummy’s look alike )$okpe$,
  updated_at = now()
where id = 'f3e68dd3-4fc3-4450-83d7-13c392fd781a';

-- Family first, followed by best friends and friends.
update public.contributor_profiles
set
  sort_order = ordering.sort_order,
  updated_at = now()
from (
  values
    ('f249cb7e-85d0-41fc-be2a-42797c6b01d6'::uuid, 0),
    ('8b147098-88d4-42a9-8960-613255c73449'::uuid, 1),
    ('0c011cbe-9ba6-4ce8-9ed6-f5675a73f49a'::uuid, 2),
    ('f3e68dd3-4fc3-4450-83d7-13c392fd781a'::uuid, 3),
    ('f1b85d2f-5f65-40b0-a4de-a5991e4a290f'::uuid, 4),
    ('e2481b54-7ff4-494c-af93-8664e5c8c904'::uuid, 5),
    ('fec3c436-7cc5-4597-8b86-d0e43492eb12'::uuid, 6),
    ('a2f888dc-15c1-43a5-bb15-dc50f5518899'::uuid, 7),
    ('24102d14-b547-46a9-abf3-19eca5ff67d7'::uuid, 8),
    ('eca4f0d9-d78e-47e2-9079-6dcaa522fc01'::uuid, 9),
    ('38f0458c-d9ef-412b-8b0f-8a22ae53db56'::uuid, 10),
    ('89167972-4caf-4b70-80bd-ed02b229d8be'::uuid, 11)
) as ordering(id, sort_order)
where contributor_profiles.id = ordering.id;
