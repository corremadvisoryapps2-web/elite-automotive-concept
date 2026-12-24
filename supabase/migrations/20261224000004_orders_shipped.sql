-- The owner's updated figure for orders shipped (December 2026).
update public.page_sections set heading = replace(heading, '1,000+', '1,200+'), body = replace(body, '1,000+', '1,200+'), items = replace(items::text, '1,000+', '1,200+')::jsonb
where concat(heading, body, items::text) like '%1,000+%';
