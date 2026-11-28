-- Three more photographs join the portrait on the countdown.
update public.experience_content
set content = jsonb_build_object(
      'album',
      jsonb_build_array(
        jsonb_build_object('mediaId', '8ad5ef1b-c164-45e8-9743-4396ebc7c515', 'caption', ''),
        jsonb_build_object('mediaId', '0219fb34-e19d-4240-8ee9-669953168101', 'caption', ''),
        jsonb_build_object('mediaId', 'b5a663cf-c7f1-4c6d-bdf4-cb4266b36f91', 'caption', ''),
        jsonb_build_object('mediaId', '75996c5b-9a5e-4ef3-a2ff-fe6e4f8a7d4c', 'caption', '')
      )
    ),
    is_published = true,
    updated_at = now()
where key = 'countdown_album';
