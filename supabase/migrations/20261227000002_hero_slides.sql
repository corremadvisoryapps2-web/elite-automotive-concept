-- The first screen becomes three slides. Gift offer and warranty as given by the owner on 27 December 2026.
update public.page_sections set sort_order = sort_order + 2
where page = 'home' and sort_order > 2 and not exists (select 1 from public.page_sections where page = 'home' and key = 'hero_gift');
update public.page_sections set label = 'First screen, slide 1: main banner' where page = 'home' and key = 'hero';
insert into public.page_sections (page, key, label, heading, body, cta_label, cta_href, cta2_label, cta2_href, media_id, sort_order) values
  ('home', 'hero_gift', 'First screen, slide 2: free gift', E'Free gift\nworth ₹500', 'On orders above ₹10,000.', 'Explore the Collection', '/products', 'Contact Us', '#contact', null, 3),
  ('home', 'hero_warranty', 'First screen, slide 3: warranty', E'1 year warranty\non valvetronic', 'On every valvetronic exhaust we sell.', 'See Valvetronic Exhausts', '/products?q=valvetronic', 'Contact Us', '#contact',
    (select id from public.media where id = '00000000-0000-4000-a000-000000200163'), 4)
on conflict (page, key) do nothing;
