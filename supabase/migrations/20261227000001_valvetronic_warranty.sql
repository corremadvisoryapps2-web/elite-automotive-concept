-- The owner confirmed on 27 December 2026 a 1 year warranty on valvetronic exhausts.
update public.products set warranty_info = '1 year warranty on this valvetronic exhaust. Contact our team for warranty help.'
where name ilike '%valvetronic exhaust%' and warranty_info = '';

update public.page_sections set sort_order = sort_order + 1
where page = 'home' and sort_order >= 5 and not exists (select 1 from public.page_sections where page = 'home' and key = 'valvetronic');
insert into public.page_sections (page, key, label, heading, body, cta_label, cta_href, media_id, sort_order)
values ('home', 'valvetronic', 'Valvetronic exhaust warranty', '1 Year Warranty on Valvetronic Exhausts', 'Open the valve for a fuller sound, or close it for quieter driving, with a remote.', 'See Valvetronic Exhausts', '/products?q=valvetronic',
  (select id from public.media where id = '00000000-0000-4000-a000-000000200163'), 5)
on conflict (page, key) do nothing;

update public.page_sections set items = items || '[{"icon":"shield","title":"1 Year Valvetronic Warranty"}]'::jsonb
where page = 'home' and key = 'trust' and items::text not ilike '%warranty%';

insert into public.faqs (question, answer, sort_order, is_published)
select 'Do valvetronic exhausts have a warranty?', 'Yes. We give a 1 year warranty on every valvetronic exhaust. Contact our team for warranty help.', (select coalesce(max(sort_order), 0) + 1 from public.faqs), true
where not exists (select 1 from public.faqs where question = 'Do valvetronic exhausts have a warranty?');

update public.policy_pages set body = replace(body, '## How to ask for an exchange', E'## Warranty on valvetronic exhausts\n\nEvery valvetronic exhaust has a 1 year warranty. Contact our team for warranty help.\n\n## How to ask for an exchange')
where slug = 'return-and-refund-policy' and body not like '%## Warranty on valvetronic%';
