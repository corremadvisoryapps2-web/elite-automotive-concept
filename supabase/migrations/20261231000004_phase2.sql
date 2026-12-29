-- Phase 2: collections, "Build Your Car" enquiries, richer customer builds, fitting estimates and calmer promotions.
alter table public.products add column fitting_price numeric(12, 2) check (fitting_price >= 0);
comment on column public.products.fitting_price is 'Estimated fitting charge in rupees, for the cost estimate. Empty means the workshop quotes it.';
grant select (fitting_price) on public.products to anon, authenticated;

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
    price_is_from = coalesce((p->>'price_is_from')::boolean, false), installation_cost = coalesce(p->>'installation_cost', ''), fitting_price = nullif(p->>'fitting_price', '')::numeric,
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

-- ───────── Customer builds: more facts, and drafts without photos ─────────
alter table public.builds
  add column brand text not null default '' check (length(brand) <= 60),
  add column model text not null default '' check (length(model) <= 60),
  add column variant text not null default '' check (length(variant) <= 60),
  add column year int check (year between 1950 and 2100),
  add column cost text not null default '' check (length(cost) <= 120),
  add column installation text not null default '' check (length(installation) <= 5000),
  add column install_video_id uuid references public.media(id) on delete set null,
  alter column after_media_id drop not null,
  add constraint build_needs_photo check (not is_published or after_media_id is not null);
create index builds_install_video_idx on public.builds (install_video_id);

-- ───────── Collections ─────────
create table public.collections (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  look text not null default 'black' check (look in ('carbon', 'performance', 'black', 'interior', 'european', 'garage')),
  name text not null check (length(trim(name)) between 1 and 80),
  tagline text not null default '' check (length(tagline) <= 120),
  story text not null default '' check (length(story) <= 3000),
  note text not null default '' check (length(note) <= 500),
  media_id uuid references public.media(id) on delete set null,
  product_ids uuid[] not null default '{}',
  is_published boolean not null default false,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index collections_media_idx on public.collections (media_id);
alter table public.collections enable row level security;
revoke all on public.collections from anon, authenticated;
grant select on public.collections to anon, authenticated;
grant insert, update, delete on public.collections to authenticated;
grant all on public.collections to service_role;
create policy "public reads collections" on public.collections for select using (is_published);
create policy "admins read" on public.collections for select to authenticated using ((select app.is_admin()));
create policy "admin insert" on public.collections for insert to authenticated with check ((select app.has_perm('content')));
create policy "admin update" on public.collections for update to authenticated using ((select app.has_perm('content'))) with check ((select app.has_perm('content')));
create policy "admin delete" on public.collections for delete to authenticated using ((select app.has_perm('content')));
create trigger log_change after insert or update or delete on public.collections for each row execute function app.log_change('collection', 'name');

create or replace function app.media_is_public(mid uuid) returns boolean
language sql stable security definer set search_path to '' as $function$
  select exists (select 1 from public.product_media pm where pm.media_id = mid and app.product_is_public(pm.product_id))
      or exists (select 1 from public.gallery_items g where g.media_id = mid and g.is_published)
      or exists (select 1 from public.gallery_items g where g.before_media_id = mid and g.is_published)
      or exists (select 1 from public.builds b where mid in (b.before_media_id, b.after_media_id, b.video_id, b.install_video_id) and b.is_published)
      or exists (select 1 from public.collections c where c.media_id = mid and c.is_published)
      or exists (select 1 from public.categories c where c.media_id = mid and c.is_published)
      or exists (select 1 from public.page_sections s where (s.media_id = mid or s.items @> jsonb_build_array(jsonb_build_object('media_id', mid))) and s.is_visible)
      or exists (select 1 from public.site_settings s where s.logo_media_id = mid);
$function$;

-- ───────── Quotation requests. Personal details: visitors can never read this table, and only the server adds to it. ─────────
create table public.enquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(trim(name)) between 1 and 80),
  phone text not null check (phone ~ '^\+?[0-9]{10,15}$'),
  email text not null default '' check (length(email) <= 254),
  city text not null default '' check (length(city) <= 80),
  car text not null default '' check (length(car) <= 160),
  colour text not null default '' check (length(colour) <= 30),
  items jsonb not null default '[]',
  parts_total numeric(12, 2) not null default 0,
  fitting_total numeric(12, 2) not null default 0,
  to_quote int not null default 0,
  budget text not null default '' check (length(budget) <= 60),
  message text not null default '' check (length(message) <= 1500),
  contact_by text not null default 'whatsapp' check (contact_by in ('whatsapp', 'call')),
  link text not null default '' check (length(link) <= 600),
  consented_at timestamptz not null default now(),
  is_done boolean not null default false,
  created_at timestamptz not null default now()
);
create index enquiries_list_idx on public.enquiries (is_done, created_at desc);
alter table public.enquiries enable row level security;
revoke all on public.enquiries from anon, authenticated;
grant select, delete on public.enquiries to authenticated;
grant update (is_done) on public.enquiries to authenticated;
grant all on public.enquiries to service_role;
create policy "admin read" on public.enquiries for select to authenticated using ((select app.has_perm('enquiries')));
create policy "admin update" on public.enquiries for update to authenticated using ((select app.has_perm('enquiries'))) with check ((select app.has_perm('enquiries')));
create policy "admin delete" on public.enquiries for delete to authenticated using ((select app.has_perm('enquiries')));
insert into public.permissions (id, name, description, sort_order) values ('enquiries', 'Quotation requests', 'See who asked for a quotation, their phone number and the parts they want.', 11);
insert into public.role_permissions (role_id, permission_id, is_default) values ('catalogue_manager', 'enquiries', false);

update public.policy_pages set body = replace(body, '- **Enquiries:** when you contact us', '- **Quotation requests:** when you send a request from "Build Your Car", we store your name, phone number, car, chosen parts and message, and your email address and city if you add them. We use them only to answer you. A build that you save stays on your own device.
- **Enquiries:** when you contact us'), updated_at = now() where slug = 'privacy-policy' and body not like '%**Quotation requests:**%';

-- ───────── Content ─────────
insert into public.collections (slug, look, name, tagline, story, note, media_id, product_ids, is_published, sort_order) values
  ('carbon-fibre', 'carbon', 'The Carbon Fibre Collection', 'Woven, not printed.', 'Every part here has real carbon fibre in it: bonnets, steering wheels, exhaust sleeves and an intake housing. Look closely and you see the weave change with the light.

Parts that only look like carbon are not in this collection. We call those carbon-look, and we keep them apart.', 'A carbon fibre part should be fixed with care. Tight clamps and hard edges can mark the surface.', (select id from public.media where path = '/catalogue/c/80' limit 1),
   (select coalesce(array_agg(p.id order by array_position(array['suzuki-swift-carbon-fibre-bonnet','volkswagen-virtus-carbon-fibre-steering-wheel','akrapovic-dual-exhaust-tip-carbon-fibre','carbon-fibre-air-intake-kit','polo-carbon-fibre-bonnet','mahindra-thar-carbon-fibre-steering-wheel','ford-endeavour-carbon-fibre-steering-wheel','akrapovic-single-exhaust-tip-coloured-forged-carbon','toyota-gr-lc300-carbon-fibre-steering-wheel','volkswagen-polo-carbon-fibre-steering-wheel-rpm','suzuki-swift-carbon-fibre-steering-wheel-rpm','akrapovic-dual-exhaust-tips-forged-carbon-pair'], p.slug)), '{}') from public.products p where p.slug = any(array['suzuki-swift-carbon-fibre-bonnet','volkswagen-virtus-carbon-fibre-steering-wheel','akrapovic-dual-exhaust-tip-carbon-fibre','carbon-fibre-air-intake-kit','polo-carbon-fibre-bonnet','mahindra-thar-carbon-fibre-steering-wheel','ford-endeavour-carbon-fibre-steering-wheel','akrapovic-single-exhaust-tip-coloured-forged-carbon','toyota-gr-lc300-carbon-fibre-steering-wheel','volkswagen-polo-carbon-fibre-steering-wheel-rpm','suzuki-swift-carbon-fibre-steering-wheel-rpm','akrapovic-dual-exhaust-tips-forged-carbon-pair'])), true, 1),
  ('performance', 'performance', 'The Performance Collection', 'Heard before it is seen.', 'Exhausts with a valve you control, and intakes that let you hear the engine breathe. This collection is about sound and character.

We do not promise extra power. What you get depends on your car, and our team will tell you honestly what to expect.', 'Exhaust, intake and valve parts can change noise and emissions. We do not hold a road-use approval for them. Check the rules for your car before fitting.', (select id from public.media where path = '/catalogue/c/163' limit 1),
   (select coalesce(array_agg(p.id order by array_position(array['borla-valvetronic-exhaust-dual-burnt-carbon','remus-valvetronic-exhaust-t-shape','borla-valvetronic-exhaust-single','remus-valvetronic-exhaust-single','hks-free-flow-muffler-db-killer','remote-control-exhaust-valve-kit','kn-apollo-air-filter','hks-mushroom-air-filter','kn-cone-air-filter-14084-2','triple-gauge-a-pillar-pod-rpm-volt-temperature'], p.slug)), '{}') from public.products p where p.slug = any(array['borla-valvetronic-exhaust-dual-burnt-carbon','remus-valvetronic-exhaust-t-shape','borla-valvetronic-exhaust-single','remus-valvetronic-exhaust-single','hks-free-flow-muffler-db-killer','remote-control-exhaust-valve-kit','kn-apollo-air-filter','hks-mushroom-air-filter','kn-cone-air-filter-14084-2','triple-gauge-a-pillar-pod-rpm-volt-temperature'])), true, 2),
  ('black-edition', 'black', 'The Black Edition', 'Less shine. More shape.', 'Black hides nothing. It draws one clean line from the splitter to the spoiler, and lets the shape of the car do the talking.

Choose one piece for a quiet change, or follow the line all the way around the car.', 'Keep lamps, sensors, mirrors and number plates clear when you fit exterior parts.', (select id from public.media where path = '/catalogue/c/9' limit 1),
   (select coalesce(array_agg(p.id order by array_position(array['gloss-black-splitter-set-of-5','front-rocket-splitter-gloss-black','universal-side-skirts-gloss-black','universal-7-fin-diffuser','sedan-gt-wing-spoiler','virtus-slavia-mirror-caps','suzuki-swift-batman-mirror-caps','polo-batman-mirror-caps','virtus-window-louvres','suzuki-swift-rs-grille','virtus-fog-lamp-covers','hks-dual-exhaust-tip-black-chrome-round'], p.slug)), '{}') from public.products p where p.slug = any(array['gloss-black-splitter-set-of-5','front-rocket-splitter-gloss-black','universal-side-skirts-gloss-black','universal-7-fin-diffuser','sedan-gt-wing-spoiler','virtus-slavia-mirror-caps','suzuki-swift-batman-mirror-caps','polo-batman-mirror-caps','virtus-window-louvres','suzuki-swift-rs-grille','virtus-fog-lamp-covers','hks-dual-exhaust-tip-black-chrome-round'])), true, 3),
  ('interior', 'interior', 'The Luxury Interior Collection', 'The part you touch every day.', 'You see the outside of your car for a moment. You sit inside it for hours. This collection starts with the steering wheel, because it is the one part you never let go of.

Then come the small things: the gear knob, the belt pads and the badge in front of you.', 'The steering wheel is a safety part. It must be fitted by a qualified professional who is trained to work with airbags.', (select id from public.media where path = '/catalogue/c/52' limit 1),
   (select coalesce(array_agg(p.id order by array_position(array['volkswagen-virtus-carbon-fibre-steering-wheel','volkswagen-polo-carbon-look-steering-wheel','bmw-m-style-carbon-steering-wheel','toyota-lc250-carbon-look-steering-wheel','toyota-gr-lc300-carbon-look-steering-wheel','suzuki-swift-carbon-look-steering-wheel','katana-gear-knob','sparco-seat-belt-pads','virtus-steering-gt-badge','triple-gauge-a-pillar-pod-rpm-volt-temperature'], p.slug)), '{}') from public.products p where p.slug = any(array['volkswagen-virtus-carbon-fibre-steering-wheel','volkswagen-polo-carbon-look-steering-wheel','bmw-m-style-carbon-steering-wheel','toyota-lc250-carbon-look-steering-wheel','toyota-gr-lc300-carbon-look-steering-wheel','suzuki-swift-carbon-look-steering-wheel','katana-gear-knob','sparco-seat-belt-pads','virtus-steering-gt-badge','triple-gauge-a-pillar-pod-rpm-volt-temperature'])), true, 4),
  ('european-styling', 'european', 'The European Styling Collection', 'Quiet lines. Sharp details.', 'A spoiler that ends where the boot does. A splitter that follows the bumper. European styling works because nothing looks added on.

These parts are made for the Volkswagen Polo, the Volkswagen Virtus and the Skoda Slavia.', 'These are aftermarket parts. They are not made or approved by Volkswagen or Skoda.', (select id from public.media where path = '/catalogue/c/1221' limit 1),
   (select coalesce(array_agg(p.id order by array_position(array['virtus-slavia-ducktail-spoiler','polo-q2-style-tail-lamps','virtus-front-splitter','polo-gti-body-kit','virtus-m4-style-lip-spoiler','polo-headlight-eyelids','virtus-side-skirts','polo-3-fin-diffuser','polo-specific-front-splitter','virtus-roof-spoiler','virtus-4-fin-diffuser','virtus-logo-set-full-carbon'], p.slug)), '{}') from public.products p where p.slug = any(array['virtus-slavia-ducktail-spoiler','polo-q2-style-tail-lamps','virtus-front-splitter','polo-gti-body-kit','virtus-m4-style-lip-spoiler','polo-headlight-eyelids','virtus-side-skirts','polo-3-fin-diffuser','polo-specific-front-splitter','virtus-roof-spoiler','virtus-4-fin-diffuser','virtus-logo-set-full-carbon'])), true, 5),
  ('enthusiasts-garage', 'garage', 'The Enthusiast''s Garage', 'For the car that is never finished.', 'Wide body kits. Big wings. A gear knob shaped like a katana. This is the collection for owners who look back at their car every time they park it.

Nothing here is subtle, and that is the point.', 'Large body changes can affect the details on your registration certificate. Ask your RTO before you start.', (select id from public.media where path = '/catalogue/c/61' limit 1),
   (select coalesce(array_agg(p.id order by array_position(array['honda-civic-mugen-rr-body-kit','mammoth-big-wing-spoiler','polo-wrc-body-kit','swift-double-monster-spoiler','lamborghini-urus-carbon-look-body-kit','honda-civic-2020-mugen-wide-body-kit','katana-gear-knob','hks-dual-exhaust-tip-rainbow','suzuki-swift-taiwan-headlamps','honda-civic-2010-tail-lights','remus-valvetronic-exhaust-t-shape','fish-cut-rear-bumper-skirts'], p.slug)), '{}') from public.products p where p.slug = any(array['honda-civic-mugen-rr-body-kit','mammoth-big-wing-spoiler','polo-wrc-body-kit','swift-double-monster-spoiler','lamborghini-urus-carbon-look-body-kit','honda-civic-2020-mugen-wide-body-kit','katana-gear-knob','hks-dual-exhaust-tip-rainbow','suzuki-swift-taiwan-headlamps','honda-civic-2010-tail-lights','remus-valvetronic-exhaust-t-shape','fish-cut-rear-bumper-skirts'])), true, 6)
on conflict (slug) do nothing;

-- One place for the offer, and the warranty as a reason to trust, not a sale.
update public.page_sections set label = 'Free gift offer (one line beside the estimate and the featured products)', heading = 'Free gift worth ₹500', body = 'on all orders above ₹10,000' where page = 'home' and key = 'hero_gift';
update public.page_sections set heading = 'Quiet or Loud. You Decide.', body = 'Open the valve for a fuller sound, or close it for a quieter one, with a remote. Every valvetronic exhaust we sell is covered by a 1 year warranty.',
  media_id = coalesce(media_id, (select id from public.media where path = '/catalogue/c/163' limit 1)) where page = 'home' and key = 'valvetronic' and heading = '1 Year Warranty on Valvetronic Exhausts';
insert into public.page_sections (page, key, label, heading, body, cta_label, cta_href, items, sort_order) values
('home', 'collections', 'Collections', 'Six Ways to Build.', 'Each collection starts with a feeling, not a category.', 'See All Collections', '/collections', '[]', 7)
on conflict (page, key) do nothing;

-- Hidden placeholders for the first real customer cars. They cannot be published without a photo and the owner's permission.
insert into public.builds (slug, title, car) values ('customer-car-1', 'Customer Car 1 (add your photos)', 'To be added'), ('customer-car-2', 'Customer Car 2 (add your photos)', 'To be added'), ('customer-car-3', 'Customer Car 3 (add your photos)', 'To be added')
on conflict (slug) do nothing;

notify pgrst, 'reload schema';
