-- Fitment and compliance facts for every product, legal details of the business, clearer wording and three new policies.
alter table public.products
  add column road_use_status text not null default '',
  add column road_use_evidence text not null default '',
  add column intended_use text not null default '',
  add column noise_emission_info text not null default '',
  add column certifications text not null default '',
  add column authenticity_info text not null default '',
  add column country_of_origin text not null default '',
  add constraint products_road_use_status_check check (road_use_status in ('', 'approved', 'track_only', 'not_verified')),
  -- "Road-Use Approved" can never be saved without the document that proves it.
  add constraint products_road_use_proof_check check (road_use_status <> 'approved' or length(trim(road_use_evidence)) >= 10);
grant select (road_use_status, road_use_evidence, intended_use, noise_emission_info, certifications, authenticity_info, country_of_origin) on public.products to anon, authenticated;
alter table public.site_settings
  add column grievance_contact text not null default '',
  add column importer_details text not null default '';

create or replace function public.save_product(p jsonb) returns uuid
language plpgsql security invoker set search_path = '' as $$
declare
  pid uuid := nullif(p->>'id', '')::uuid;
  is_new boolean := pid is null;
begin
  if not app.has_perm('products') then raise exception 'You do not have permission to edit products.' using errcode = '42501'; end if;
  perform set_config('app.skip_log', '1', true);

  if is_new then
    insert into public.products (name, sku, slug, created_by)
    values (p->>'name', p->>'sku', p->>'slug', auth.uid()) returning id into pid;
  end if;

  update public.products set
    name = p->>'name', sku = p->>'sku', slug = p->>'slug',
    category_id = nullif(p->>'category_id', '')::uuid,
    short_description = coalesce(p->>'short_description', ''), description = coalesce(p->>'description', ''),
    material = coalesce(p->>'material', ''), colour = coalesce(p->>'colour', ''), finish = coalesce(p->>'finish', ''),
    dimensions = coalesce(p->>'dimensions', ''), package_contents = coalesce(p->>'package_contents', ''),
    installation_info = coalesce(p->>'installation_info', ''), road_use_note = coalesce(p->>'road_use_note', ''),
    road_use_status = coalesce(p->>'road_use_status', ''), road_use_evidence = coalesce(p->>'road_use_evidence', ''), intended_use = coalesce(p->>'intended_use', ''),
    noise_emission_info = coalesce(p->>'noise_emission_info', ''), certifications = coalesce(p->>'certifications', ''), authenticity_info = coalesce(p->>'authenticity_info', ''),
    country_of_origin = coalesce(p->>'country_of_origin', ''),
    warranty_info = coalesce(p->>'warranty_info', ''), shipping_info = coalesce(p->>'shipping_info', ''),
    stock_status = (p->>'stock_status')::public.stock_status, status = (p->>'status')::public.product_status,
    is_universal = (p->>'is_universal')::boolean, cod_available = (p->>'cod_available')::boolean,
    is_featured = (p->>'is_featured')::boolean, is_new_arrival = (p->>'is_new_arrival')::boolean,
    price = nullif(p->>'price', '')::numeric, sale_price = nullif(p->>'sale_price', '')::numeric, show_price = (p->>'show_price')::boolean,
    seo_title = coalesce(p->>'seo_title', ''), seo_description = coalesce(p->>'seo_description', '')
  where id = pid;
  if not found then raise exception 'Product not found.' using errcode = 'P0002'; end if;

  delete from public.product_specifications where product_id = pid;
  insert into public.product_specifications (product_id, label, value, sort_order)
  select pid, x.value->>'label', x.value->>'value', x.ordinality from jsonb_array_elements(p->'specifications') with ordinality x;

  delete from public.product_compatibility where product_id = pid;
  insert into public.product_compatibility (product_id, brand_id, model_id, year_from, year_to, notes)
  select pid, (x->>'brand_id')::uuid, nullif(x->>'model_id', '')::uuid, nullif(x->>'year_from', '')::int,
         nullif(x->>'year_to', '')::int, coalesce(x->>'notes', '')
  from jsonb_array_elements(p->'compatibility') x;

  delete from public.product_media where product_id = pid;
  insert into public.product_media (product_id, media_id, role, sort_order, is_cover)
  select pid, (x.value->>'media_id')::uuid, (x.value->>'role')::public.media_role, x.ordinality, (x.value->>'is_cover')::boolean
  from jsonb_array_elements(p->'media') with ordinality x;

  perform app.write_log(case when is_new then 'created' else 'updated' end, 'product', pid::text, p->>'name');
  perform set_config('app.skip_log', '', true);
  return pid;
end $$;

-- Wording. Each change applies only where the old sentence is still there, so the owner's own edits stay.
update public.products set description = replace(description, $t$or close it for quieter driving, early mornings and housing societies.$t$, $t$or close it for a quieter one.$t$) where slug = 'borla-valvetronic-exhaust-dual-black-chrome';
update public.products set description = replace(description, $t$close it for quieter driving, all$t$, $t$close it for a quieter one, all$t$) where slug = 'borla-valvetronic-exhaust-dual-burnt-carbon';
update public.products set description = replace(description, $t$the colour people connect with hard-used race exhausts$t$, $t$the colour of heat-treated metal$t$) where slug = 'borla-valvetronic-exhaust-dual-burnt-carbon';
update public.products set description = replace(description, $t$or close it when you want to drive quietly.$t$, $t$or close it for a quieter one.$t$) where slug = 'remus-valvetronic-exhaust-dual-burnt-carbon';
update public.products set description = replace(description, $t$the exhaust is quieter for daily driving.$t$, $t$the exhaust is quieter.$t$) where slug = 'remus-valvetronic-exhaust-dual-chrome-carbon';
update public.products set description = replace(description, $t$or close it for quieter driving, on$t$, $t$or close it for a quieter one, on$t$) where slug = 'remote-control-exhaust-valve-kit';
update public.products set description = replace(description, $t$and it can be removed.$t$, $t$and it can be removed. Without it the car is louder, so keep it in place on public roads.$t$) where slug = 'hks-free-flow-muffler-db-killer';
update public.products set description = replace(description, $t$- Airbag and buttons are included
- No extra wiring required
- Plug and play setup$t$, $t$- Ask our team what is supplied with the wheel, including the airbag and buttons$t$) where slug = 'toyota-gr-lc300-carbon-fibre-steering-wheel';
update public.products set description = replace(description, $t$Because the airbag and buttons come with the wheel, there are fewer parts to move from your old one. Fitment still varies$t$, $t$Fitment varies$t$) where slug = 'toyota-gr-lc300-carbon-fibre-steering-wheel';
update public.products set description = replace(description, $t$as it holds the driver airbag.$t$, $t$as the steering wheel holds the driver airbag.$t$) where slug = 'toyota-gr-lc300-carbon-fibre-steering-wheel';
update public.products set description = replace(description, $t$see the [LC300 style original]$t$, $t$see the [LC300 style carbon fibre wheel]$t$) where slug = 'toyota-gr-lc300-carbon-look-steering-wheel';
update public.products set installation_info = $t$Supplied as a steering wheel frame only. The airbag, buttons and electronic parts are not included.$t$ || E'\n\n' || $t$The steering wheel is a safety-critical part. It must be fitted by a qualified professional who is trained to work with airbags.$t$ where slug = 'volkswagen-virtus-carbon-fibre-steering-wheel' and installation_info like '%Steering wheel frame only%';
update public.media set title = 'Exhaust sound clip', alt = 'Exhaust sound clip' where title = 'Exhaust cutout kit sound';
update public.page_sections set body = $t$Open the valve for a fuller sound, or close it for a quieter one, with a remote. Check the rules for your car before fitting.$t$ where page = 'home' and key = 'valvetronic' and body = $t$Open the valve for a fuller sound, or close it for quieter driving, with a remote.$t$;
update public.page_sections set body = $t$Real recordings of cars with exhaust upgrades. They show the character of the sound and are not a noise test. Your car will sound different.$t$ where page = 'home' and key = 'sound' and body = $t$Real cars, real sound. Turn up your volume.$t$;
update public.page_sections set items = replace(replace(replace(items::text, '"Assured Quality"', '"Fit Checked Before You Order"'), '"Assured product quality"', '"Fit checked before you order"'),
  'We prioritise product quality and customer satisfaction across our collection.', 'Share your car''s model, variant and year. Our team checks the fit with you before you order.')::jsonb where items::text ~* 'assured (product )?quality';
update public.policy_pages set body = replace(body, $t$## When we exchange a product
$t$, $t$## Your rights under the law

Tell us if a product reaches you defective, wrong, different from its description, or later than the delivery date we gave you. Indian consumer law gives you rights in these cases, and nothing in this policy limits them.

## When we exchange a product
$t$) where slug = 'return-and-refund-policy';
update public.policy_pages set body = replace(body, $t$Contact our team for warranty help.
$t$, $t$See our [Warranty Policy](/warranty-policy).
$t$) where slug = 'return-and-refund-policy';
update public.policy_pages set body = replace(body, $t$Rules on vehicle modifications vary. You are responsible for checking that a product and its installation comply with the laws and regulations that apply to your vehicle.$t$, $t$Each product page shows what we know about road use, noise and emissions. "Road-Use Approval Not Verified" means that we do not hold an approval document. It does not mean that the product is approved, and it does not mean that it is illegal.

Rules on vehicle modifications vary. Before fitting, check with your RTO that the product and its installation are allowed for your vehicle. Read our [Modification Disclaimer](/modification-disclaimer) and [Installation and Usage Policy](/installation-and-usage-policy).$t$) where slug = 'terms-and-conditions';
update public.policy_pages set body = replace(body, $t$For other products, please ask our team before ordering. Defective$t$, $t$For other products, please ask our team before ordering. See our [Warranty Policy](/warranty-policy). Defective$t$) where slug = 'terms-and-conditions';
-- Written from confirmed facts only. An Indian lawyer still has to review them.
insert into public.policy_pages (slug, title, body, is_published, published_at) values
  ('modification-disclaimer', $t$Automotive Modification Disclaimer$t$, $t$## In short

We sell accessories for people who enjoy their cars. Some parts change the noise, emissions, lights, steering or shape of a car, and rules apply to them. Please check those rules before fitting.

## What our labels mean

- **Road-Use Approved:** we hold a document that shows the approval. The product page names it.
- **Motorsport & Track Use Only:** the product is not sold for public roads.
- **Road-Use Approval Not Verified:** we do not hold an approval document. The product may or may not be allowed on your car.

A product without a label is a styling or interior part. We do not claim an approval for it.

## Exhausts and valves

Closing an exhaust valve or fitting a silencer insert makes a car quieter. It does not make the exhaust road legal. The noise and emission rules apply in every valve position. Keep the catalytic converter in place.

## Lights

Red light must not show to the front of a car, and extra coloured or flashing lights are restricted. Have the beam height checked after fitting.

## Steering wheels and airbags

A steering wheel is a safety part. It must be fitted by a professional who is trained to work with airbags.

## Body kits, bonnets and bumpers

Large changes can affect the details on your registration certificate. Ask your RTO first.

## Before you fit a part

- Ask your RTO whether the change is allowed for your car.
- Ask your car dealer whether it affects your car's warranty.
- Tell your insurance company about the change.
- Keep your invoice and the original parts.

## Sounds, photos and pictures

Exhaust recordings show the character of a sound. They are not a noise test. Your car will sound different. The interactive car on our home page is an illustration.

## Not legal advice

This page gives general information. It is not legal advice, and it does not take away rights you have under the law.$t$, true, now()),
  ('warranty-policy', $t$Product Warranty Policy$t$, $t$## Valvetronic exhausts

Every valvetronic exhaust has a 1 year warranty. Contact our team if you have a problem with yours.

Before you order, ask our team to confirm which parts the warranty covers, when it starts, and who pays for shipping during a claim.

## Other products

We do not state a separate warranty for other products unless the product page says so. We still exchange a product that is defective or wrong. See our [Return and Refund Policy](/return-and-refund-policy).

## How to ask for warranty help

Contact our team through the [Contact Us](/contact) page. These details help us to answer faster:

- your order details or invoice
- your car's brand, model, variant and year
- clear photos or a video of the problem
- who fitted the product, and when

## Your car's own warranty

Fitting an aftermarket part can affect the warranty given by your car's manufacturer. Ask your dealer before fitting.

## Your rights

This warranty is in addition to the rights you have under Indian consumer law. It does not replace them.$t$, true, now()),
  ('installation-and-usage-policy', $t$Installation and Usage Policy$t$, $t$## Before you order

Share your car's brand, model, variant and manufacturing year with our team. For exhausts and intakes, also share the pipe diameter. We confirm the fit with you.

## Before fitting

- Check the product when it arrives. Contact us before fitting if something is damaged, missing or wrong.
- Try the fit before you paint, cut or drill anything.
- Check the rules for your car. See our [Modification Disclaimer](/modification-disclaimer).

## Who should fit it

- **Steering wheels:** a qualified professional who is trained to work with airbags.
- **Exhausts and valve kits:** an exhaust professional.
- **Headlamps, tail lamps and fog lamps:** a professional who can check the wiring and the beam height.
- **Air intakes:** a professional is recommended.
- **Body kits, bumpers and bonnets:** an experienced body shop.
- **Trims, tips and interior parts:** follow the guidance on the product page, and ask our team if you are not sure.

We supply products. The workshop you choose is responsible for its own work.

## After fitting

- Check the horn, lights, indicators, brake lights and warning lights before you drive.
- Check that nothing touches the wheels, belts, wiring or hot parts.
- Check the screws and clamps again after a few days.

## Using the product

- Keep the catalytic converter and silencer in place.
- Do not let a part cover the number plates, lamps, mirrors, sensors or seat belts.
- Use a product marked "Motorsport & Track Use Only" only away from public roads.
- Keep your PUC certificate valid.$t$, true, now())
on conflict (slug) do nothing;
