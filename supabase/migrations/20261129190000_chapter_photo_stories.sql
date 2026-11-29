-- Replace process-oriented placeholder copy with stories grounded in the chapter photographs.
update public.chapters
set
  description = $$Growing happened in colour: a white lace top and polka-dot skirt, faces painted white, blue wrappers and headwraps, and matching light-blue traditional clothes gathered into one frame. The photographs move between quiet portraits and rooms shared with others, holding the small visual details of the years between childhood and adulthood.

There was no single moment when the little girl disappeared and the woman arrived. It happened gradually—one photograph, one gathering, one new version of herself at a time.

She was already on her way.$$,
  is_published = true,
  updated_at = now()
where key = 'becoming';

update public.chapters
set
  description = $$The years begin to move with purpose. In 2022, shared seats at the mall, matching red dresses, a green dress, and a vest with an orange tie. In 2023, green and orange patterns fill the frame. By 2024, lilac at Oge’s wedding and a graduation gown with a University of Uyo scroll mark celebration after celebration.

Then 2025 arrives with a certificate of national service, office days behind pink-framed glasses, and evenings dressed in black, chartreuse, orange, and green. The settings change—from office desks to mirrors, rooftops, and the water—but she meets every frame with a presence that is unmistakably her own.

This is a chapter of showing up: for the work, for the milestones, for the joy, and for herself.$$,
  is_published = true,
  updated_at = now()
where key = 'finding_her_way';
