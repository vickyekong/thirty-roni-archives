-- Restore the original chapter introductions, removing only the contributor-oriented lines.
update public.chapters
set
  description = $$Between the little girl and the woman, there were years of growing. Dreams and discoveries.

She was already on her way.$$,
  updated_at = now()
where key = 'becoming';

update public.chapters
set
  description = $$These were the years she stepped further into her own life. Friendships, moments worth keeping, and the person she was still becoming.

And still, she was becoming.$$,
  updated_at = now()
where key = 'finding_her_way';
