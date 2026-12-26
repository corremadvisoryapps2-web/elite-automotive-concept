-- The owner confirmed on 26 December 2026 that no refunds are given.
update public.policy_pages set body = replace(body, E'## No returns\n\nWe do not accept returns.', E'## No returns and no refunds\n\nWe do not accept returns or give refunds. If a product is defective or wrong, we exchange it as explained below.') where slug = 'return-and-refund-policy';
update public.faqs set question = 'Can I return, exchange or get a refund for a product?', answer = 'We do not accept returns or give refunds. We exchange a product only if it is defective or you received the wrong product.' where question = 'Can I return or exchange a product?';
update public.site_settings set shipping_info = replace(shipping_info, 'No returns. We exchange', 'No returns and no refunds. We exchange') where id = 1;
