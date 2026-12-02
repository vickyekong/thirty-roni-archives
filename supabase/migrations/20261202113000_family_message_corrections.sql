-- Replace Mum's card, correct Dad's spelling and Dassie's slogan, and place Okpe before Dassie.

update public.contributor_profiles
set
  message = $mum$So this is 30 already! 💃💃💃. When it comes to you I can never lack words to describe you. From conception to delivery, I had the easiest labour ever because my angel 😇 was already thinking 🤔 of not stressing me from the womb.😂. You can be so coordinated I would wonder who's the senior amongst us. I think 🤔 you became the senior in everything even before you were conceived. The way you will lay your tiny fingers on my tommy and pay for your siblings to come out sound and okay. The way you will run around, most times unnoticed because you were so tiny, picking things up and putting them back in their original positions. I would watch you secretly smiling 😃 😊 to myself and thinking this one is already becoming a woman before her tiny legs can even carry her. When your brother came along, you loved to sit and watch me bath him bringing everything I would need and placing them in the other of preference I would need them in the process. I wish phones were in existence then 😕. Now you are already 30 and I'm wondering 🤔 how the years went by so fast. You are a daughter that would make every woman proud to be called a mother. In every way, you have become a second version of me I'm so grateful are my own daughter. I love you beyond the true meaning behind the word itself. You will keep getting better in all that you do and become going forward. As you have touched everyone's life in one way or the other, I pray you never get hurt in this life or next. (If there's one) 😂$mum$,
  updated_at = now()
where id = 'f249cb7e-85d0-41fc-be2a-42797c6b01d6'
  and display_name = 'Her Excellency';

update public.contributor_profiles
set
  message = replace(message, 'Adiah Udo', 'Adiaha Udo'),
  updated_at = now()
where id = '8b147098-88d4-42a9-8960-613255c73449'
  and display_name = 'Federal Government'
  and message like 'Adiah Udo%';

update public.contributor_profiles
set
  message = replace(replace(message, 'titagaggg', 'tittaaaa'), 'titaggag', 'tittaaaa'),
  updated_at = now()
where id = '0c011cbe-9ba6-4ce8-9ed6-f5675a73f49a'
  and display_name = 'Dassie'
  and message like '%titag%';

update public.contributor_profiles
set
  sort_order = ordering.sort_order,
  updated_at = now()
from (
  values
    ('f3e68dd3-4fc3-4450-83d7-13c392fd781a'::uuid, 2),
    ('0c011cbe-9ba6-4ce8-9ed6-f5675a73f49a'::uuid, 3)
) as ordering(id, sort_order)
where contributor_profiles.id = ordering.id
  and contributor_profiles.sort_order is distinct from ordering.sort_order;
