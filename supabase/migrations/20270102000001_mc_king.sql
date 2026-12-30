-- The AI assistant is called Mc King now.
update public.policy_pages set body = replace(body, 'McQueen', 'Mc King') where slug = 'privacy-policy' and body like '%McQueen%';
