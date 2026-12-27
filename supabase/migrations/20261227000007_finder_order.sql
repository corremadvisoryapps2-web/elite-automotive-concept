-- Find Your Fit now follows the valvetronic warranty on the homepage. Same order in the admin list.
update public.page_sections s set sort_order = o.n
from (values ('machine', 6), ('instagram', 7), ('valvetronic', 8), ('finder', 9)) o(key, n)
where s.page = 'home' and s.key = o.key;
