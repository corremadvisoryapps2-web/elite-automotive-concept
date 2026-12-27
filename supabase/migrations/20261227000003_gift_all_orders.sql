-- The free gift is for business and retail customers alike.
update public.page_sections set body = 'On all orders above ₹10,000.'
where page = 'home' and key = 'hero_gift' and body = 'On orders above ₹10,000.';
