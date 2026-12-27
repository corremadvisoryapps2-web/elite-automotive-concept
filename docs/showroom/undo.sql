-- Puts the homepage settings back to how they were before the showroom redesign (27 December 2026).
-- Overwrites later edits to these sections. The photo rule in app.media_is_public can stay: it does no harm.
begin;
update public.page_sections set is_visible = false where page = 'home' and key = 'machine';
update public.page_sections set cta2_label = 'Contact Us', cta2_href = '#contact' where page = 'home' and key = 'hero';
update public.page_sections set label = 'Find accessories for your car', body = '', cta_label = 'Find Products' where page = 'home' and key = 'finder';
update public.page_sections set label = 'Exhaust sound and videos', heading = 'Sound. Style. Character.', body = '', media_id = '00000000-0000-4000-a000-000000000113' where page = 'home' and key = 'sound';
update public.page_sections set heading = 'Same Car. New Character.', items = '[]' where page = 'home' and key = 'transform';
update public.page_sections set label = 'Product spotlight (your first featured product)', items = '[]' where page = 'home' and key = 'spotlight';
update public.page_sections p set sort_order = o.n from (values ('announcement',1),('hero',2),('hero_gift',3),('hero_warranty',4),('trust',5),('instagram',6),('valvetronic',7),('collection',8),('spotlight',9),('featured',10),('transform',11),('sound',12),('finder',13),('gallery',14),('arrivals',15),('reviews',16),('contact',17),('why',18)) o(key, n)
where p.page = 'home' and p.key = o.key;
commit;
