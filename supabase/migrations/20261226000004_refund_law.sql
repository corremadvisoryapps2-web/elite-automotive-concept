-- The owner agreed to add "except where the law requires it" to the no-refund wording.
update public.policy_pages set body = replace(body, 'We do not accept returns or give refunds. If', 'We do not accept returns or give refunds, except where the law requires it. If') where slug = 'return-and-refund-policy';
update public.faqs set answer = replace(answer, 'We do not accept returns or give refunds. We', 'We do not accept returns or give refunds, except where the law requires it. We') where question like 'Can I return,%';
update public.site_settings set shipping_info = replace(shipping_info, 'No returns and no refunds. We', 'No returns and no refunds, except where the law requires it. We') where id = 1;
