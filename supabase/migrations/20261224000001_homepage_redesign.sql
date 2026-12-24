-- Homepage redesign: new pictures, new sections and shorter words.
-- Text is only replaced where it is still the original, so anything changed in the admin panel is kept.
-- Safe to run more than once.

insert into public.media (id, kind, path, widths, width, height, mime, title, alt) values
  ('00000000-0000-4000-a000-000000000121', 'image', '/catalogue/urus-hero', '{960,1600,2560}', 2560, 1440, 'image/webp', 'Homepage hero: Urus body kit', 'Orange Lamborghini Urus fitted with the black body kit'),
  ('00000000-0000-4000-a000-000000000122', 'image', '/catalogue/urus-rear-dark', '{480,960,1265}', 1265, 1109, 'image/webp', 'Urus body kit, rear, dark surroundings', 'Orange Lamborghini Urus fitted with the black body kit, rear view')
on conflict (id) do nothing;

-- Real photographs replace the 3D pictures.
update public.page_sections set media_id = '00000000-0000-4000-a000-000000000121' where page = 'home' and key = 'hero' and media_id = '00000000-0000-4000-a000-000000000001';
update public.categories c set media_id = n.new::uuid from (values
  ('00000000-0000-4000-a000-000000000002', '00000000-0000-4000-a000-000000000122'),
  ('00000000-0000-4000-a000-000000000003', '00000000-0000-4000-a000-000000000114'),
  ('00000000-0000-4000-a000-000000000004', '00000000-0000-4000-a000-000000000111'),
  ('00000000-0000-4000-a000-000000000005', '00000000-0000-4000-a000-000000000108')) n(old, new) where c.media_id = n.old::uuid;

-- New sections.
insert into public.page_sections (page, key, label, heading, body, cta_label, cta_href, media_id) values
  ('home', 'spotlight', 'Product spotlight (your first featured product)', '', '', '', '', null),
  ('home', 'transform', 'Before and after', 'Same Car. New Character.', 'Drag across the photo to see the difference.', '', '', null),
  ('home', 'sound', 'Exhaust sound and videos', 'Sound. Style. Character.', '', '', '', '00000000-0000-4000-a000-000000000113'),
  ('home', 'arrivals', 'New arrivals', 'Just Landed.', '', 'All New Arrivals', '/new-arrivals', null)
on conflict (page, key) do nothing;

-- Shorter words.
update public.page_sections set body = 'Imported automotive accessories. Distinctive styling. Performance-inspired upgrades.' where page = 'home' and key = 'hero' and body like 'Transform your driving experience%';
update public.page_sections set cta_label = 'Explore the Collection' where page = 'home' and key = 'hero' and cta_label = 'Explore Products';
update public.page_sections s set heading = n.heading, body = n.body from (values
  ('collection', 'Upgrade Your Ride', 'The Upgrade Starts Here.', ''),
  ('featured', 'Discover Our Featured Products', 'Parts With Presence.', ''),
  ('finder', 'Find the Perfect Upgrade for Your Car', 'Find Your Fit.', ''),
  ('gallery', 'See the Upgrade. Experience the Difference.', 'Built by Enthusiasts.', ''),
  ('reviews', 'What Our Customers Say', 'Built on Trust.', ''),
  ('contact', 'Ready to Redefine Your Ride?', 'Let''s Build Your Next Upgrade.', 'Tell us your car and what you have in mind.')
) n(key, old, heading, body) where s.page = 'home' and s.key = n.key and s.heading = n.old;

-- The owner's own Google rating, as shown on Google on 24 December 2026. Update it under Homepage, Customer reviews.
update public.page_sections set items = '[{"title":"5.0","text":"63 reviews on Google, December 2026"}]', cta_label = 'Read Them on Google', cta_href = 'https://maps.app.goo.gl/6kz9Uz4sz17JQvLS8' where page = 'home' and key = 'reviews' and items = '[]' and cta_href = '';

-- Names and order in the admin panel follow the page.
update public.page_sections s set sort_order = n.pos, label = n.label from (values
  ('announcement', 1, 'Announcement bar (every page except the homepage)'), ('hero', 2, 'Hero banner'), ('trust', 3, 'Trust strip'), ('collection', 4, 'Categories'),
  ('spotlight', 5, 'Product spotlight (your first featured product)'), ('featured', 6, 'Featured products'), ('transform', 7, 'Before and after'), ('sound', 8, 'Exhaust sound and videos'),
  ('finder', 9, 'Find accessories for your car'), ('gallery', 10, 'Customer builds'), ('arrivals', 11, 'New arrivals'), ('reviews', 12, 'Customer reviews'), ('contact', 13, 'Contact call-to-action'), ('why', 14, 'Why choose us (not used in this design)')
) n(key, pos, label) where s.page = 'home' and s.key = n.key;
