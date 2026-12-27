-- Redesign: Find Your Fit returns, a car to explore, a spotlight with callouts, one exhaust section and a before/after section that waits for photos.
insert into public.page_sections (page, key, label, heading, body, sort_order) values ('home', 'machine', 'Explore the machine', 'Explore the Machine.', 'Choose a part of the car to see what we have for it.', 6)
on conflict (page, key) do nothing;
update public.page_sections set cta2_label = 'Find Your Fit', cta2_href = '#find-your-fit' where page = 'home' and key = 'hero' and cta2_href = '#contact';
update public.page_sections set label = 'Find your fit', body = 'Contact our team to confirm compatibility with your vehicle.', cta_label = 'Show Parts' where page = 'home' and key = 'finder' and body = '';
update public.page_sections set label = 'Exhaust sound', heading = 'Hear the Difference.', body = 'Real cars, real sound. Turn up your volume.', media_id = null where page = 'home' and key = 'sound' and heading = 'Sound. Style. Character.';
update public.page_sections set label = 'Before and after', heading = 'From Stock to Statement.', items = '[]' where page = 'home' and key = 'transform';
update public.page_sections set label = 'Product spotlight', items = $json$[{"title": "Urus Body Kit", "product": "lamborghini-urus-carbon-look-body-kit", "points": [{"label": "Bonnet", "photo": 1, "x": 43, "y": 38}, {"label": "Front lip", "photo": 1, "x": 27, "y": 78}, {"label": "Wheel-arch trims", "photo": 1, "x": 71, "y": 58}, {"label": "Side skirts", "photo": 1, "x": 84, "y": 55}, {"label": "Rear spoiler", "photo": 2, "x": 72, "y": 38}, {"label": "Rear diffuser", "photo": 2, "x": 68, "y": 82}]}, {"title": "Steering Wheel", "product": "bmw-m-style-carbon-steering-wheel", "points": [{"label": "Gloss carbon weave", "photo": 1, "x": 18, "y": 19}, {"label": "Tri-colour centre stripe", "photo": 1, "x": 48, "y": 11}, {"label": "Shift paddles", "photo": 1, "x": 19, "y": 41}, {"label": "Perforated grips", "photo": 1, "x": 8, "y": 60}, {"label": "Flat bottom", "photo": 1, "x": 49, "y": 85}]}, {"title": "Exhaust Tip", "product": "akrapovic-dual-exhaust-tip-forged-carbon", "points": [{"label": "Matte black pipework", "photo": 1, "x": 48, "y": 34}, {"label": "Forged carbon pattern sleeves", "photo": 1, "x": 35, "y": 62}, {"label": "Akrapovič branding", "photo": 1, "x": 65, "y": 87}]}]$json$::jsonb where page = 'home' and key = 'spotlight';
update public.page_sections p set sort_order = o.n from (values ('announcement',1),('hero',2),('hero_gift',3),('hero_warranty',4),('trust',5),('finder',6),('machine',7),('instagram',8),('valvetronic',9),('collection',10),('spotlight',11),('featured',12),('sound',13),('transform',14),('arrivals',15),('reviews',16),('contact',17)) o(key, n)
where p.page = 'home' and p.key = o.key;

-- The "before" photo is kept in the section's items, so visitors need to be allowed to see it.
CREATE OR REPLACE FUNCTION app.media_is_public(mid uuid)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  select exists (select 1 from public.product_media pm where pm.media_id = mid and app.product_is_public(pm.product_id))
      or exists (select 1 from public.gallery_items g where g.media_id = mid and g.is_published)
      or exists (select 1 from public.gallery_items g where g.before_media_id = mid and g.is_published)
      or exists (select 1 from public.categories c where c.media_id = mid and c.is_published)
      or exists (select 1 from public.page_sections s where (s.media_id = mid or s.items @> jsonb_build_array(jsonb_build_object('media_id', mid))) and s.is_visible)
      or exists (select 1 from public.site_settings s where s.logo_media_id = mid);
$function$;
