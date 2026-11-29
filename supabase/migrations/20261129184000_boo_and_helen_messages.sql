-- Publish the messages supplied for Boo and Helen.
update public.contributor_profiles
set
  message = $$Happy 30th birthday in advance! Turning 30 is such a huge milestone, and nobody deserves an amazing new chapter more than you. Thank you for always being my role model, listening to me, and being the coolest big sister ever. Counting down the days until December 3rd so we can celebrate you properly!$$,
  updated_at = now()
where id = 'e2481b54-7ff4-494c-af93-8664e5c8c904';

update public.contributor_profiles
set
  message = $message$Happy 30th birthday to my Vero baby! 🥳🥳

OMG, you're 30!!! What a beautiful milestone, and what a privilege it is to witness you step into this new chapter of your life.🥹

You are a testament to the fact that God's love is real and ever-present. You have fought and won so many battles with the help of God, and it has been such a joy to watch you grow into a woman of strength, courage and grace.

Thank you for being you. Thank you for your friendship, your love, your laughter, your presence and all the little things that make you so remarkably YOU.

Now that you're 30, my prayer is that life meets you with so much goodness. I pray this decade brings you the kind of happiness that settles deeply in your heart, and that you get to breathe in the crisp air of dreams fulfilled and prayers answered.

You're only scratching the surface of your purpose, and I know that what we are about to witness will be nothing short of explosive! May you flourish, blossom and experience life in all its fullness.

I love you, Vero baby. Here's to 30 and to all the beautiful things that await you.🧡🧡$message$,
  updated_at = now()
where id = 'eca4f0d9-d78e-47e2-9079-6dcaa522fc01';
