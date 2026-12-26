-- Instagram band on the homepage. The follower count was given by the owner on 26 December 2026.
update public.page_sections set sort_order = sort_order + 1
where page = 'home' and sort_order >= 4 and not exists (select 1 from public.page_sections where page = 'home' and key = 'instagram');
insert into public.page_sections (page, key, label, heading, body, sort_order)
values ('home', 'instagram', 'Instagram', '15,000+ followers', 'Follow us on Instagram', 4)
on conflict (page, key) do nothing;
