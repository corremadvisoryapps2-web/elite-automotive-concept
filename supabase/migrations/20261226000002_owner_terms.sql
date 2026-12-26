-- Terms given by the owner on 26 December 2026: no returns, exchange only for defective or wrong products,
-- mainly business customers, and partial COD for retail customers.
update public.policy_pages set is_published = true, published_at = coalesce(published_at, now()), body = $md$## No returns

We do not accept returns.

## When we exchange a product

We exchange a product only if:

- the product you received is defective, or
- you received the wrong product.

We do not exchange products for any other reason. Please confirm the product, finish and fit for your car with our team before you order.

## How to ask for an exchange

Contact our team through the [Contact Us](/contact) page. It helps to share your order details and clear photos or a video of the problem.

## Business and retail orders

We mainly supply business customers (B2B), and we also serve retail customers. This policy applies to both.

## Partial COD for retail customers

Retail customers can pay part of the amount in advance to confirm the order, and the rest on delivery. Our team will tell you the advance amount before you order.$md$
where slug = 'return-and-refund-policy' and body like '%[OWNER TO CONFIRM%';

update public.policy_pages set body = replace(replace(body,
  'COD is available on eligible orders. Contact our team to confirm availability for your order.', 'Partial COD is available for retail customers. Pay part of the amount in advance to confirm your order, and the rest on delivery.'),
  '[OWNER TO CONFIRM: COD eligibility, order value limits, advance payment and any COD charges]', '[OWNER TO CONFIRM: the advance amount and any COD charges]')
where slug = 'shipping-policy';

update public.faqs set question = 'Is cash on delivery (COD) available?', answer = 'Yes, we offer partial COD for retail customers. You pay part of the amount in advance to confirm your order, and the rest on delivery. Contact our team for the advance amount.'
where question = 'Is cash on delivery available?';
insert into public.faqs (question, answer, sort_order, is_published)
select v.q, v.a, (select coalesce(max(sort_order), 0) from public.faqs) + v.n, true
from (values
  (1, 'Can I return or exchange a product?', 'We do not accept returns. We exchange a product only if it is defective or you received the wrong product.'),
  (2, 'Do you supply businesses?', 'Yes. We mainly deal with business customers (B2B), and we also serve retail customers. Contact our team with your requirement.')) v(n, q, a)
where not exists (select 1 from public.faqs f where f.question = v.q);

update public.page_sections set body = replace(body, '| COD Available |', '| Partial COD Available |') where page = 'home' and key = 'announcement';
update public.page_sections set items = replace(items::text, '"COD Available"', '"Partial COD Available"')::jsonb where page = 'home' and key = 'trust';
update public.page_sections set items = replace(replace(items::text, 'Cash on delivery on eligible orders', 'Partial COD for retail customers'), 'including COD on eligible orders', 'including partial COD for retail customers')::jsonb where key in ('commitment', 'why');
update public.site_settings set shipping_info = E'Partial COD is available for retail customers. Pay part of the amount in advance to confirm your order, and the rest on delivery.\n\nNo returns. We exchange a product only if it is defective or you received the wrong product.'
where id = 1 and shipping_info = '';
