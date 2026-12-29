-- One promotional section on the homepage, a brand story, The Elite Garage (real customer cars), starting prices and installation cost.
alter table public.products
  add column price_is_from boolean not null default false,
  add column installation_cost text not null default '' check (length(installation_cost) <= 120);
grant select (price_is_from, installation_cost) on public.products to anon, authenticated;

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
    price_is_from = coalesce((p->>'price_is_from')::boolean, false), installation_cost = coalesce(p->>'installation_cost', ''),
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

create table public.builds (
  id              uuid primary key default gen_random_uuid(),
  slug            text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title           text not null check (length(trim(title)) between 1 and 120),
  car             text not null check (length(trim(car)) between 1 and 120),
  details         text not null default '' check (length(details) <= 5000),
  owner_name      text not null default '' check (length(owner_name) <= 80),
  testimonial     text not null default '' check (length(testimonial) <= 1000),
  before_media_id uuid references public.media(id) on delete set null,
  after_media_id  uuid not null references public.media(id) on delete restrict,
  video_id        uuid references public.media(id) on delete set null,
  product_ids     uuid[] not null default '{}',
  has_consent     boolean not null default false,
  is_published    boolean not null default false,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  -- A customer's car can never be shown without the customer's permission.
  constraint build_needs_consent check (not is_published or has_consent)
);
create index builds_list_idx on public.builds (is_published, created_at desc);
create index builds_before_idx on public.builds (before_media_id);
create index builds_after_idx on public.builds (after_media_id);
create index builds_video_idx on public.builds (video_id);
alter table public.builds enable row level security;
revoke all on public.builds from anon, authenticated;
grant select on public.builds to anon, authenticated;
grant insert, update, delete on public.builds to authenticated;
grant all on public.builds to service_role;
create policy "public reads builds" on public.builds for select using (is_published);
create policy "admins read" on public.builds for select to authenticated using ((select app.is_admin()));
create policy "admin insert" on public.builds for insert to authenticated with check ((select app.has_perm('content')));
create policy "admin update" on public.builds for update to authenticated using ((select app.has_perm('content'))) with check ((select app.has_perm('content')));
create policy "admin delete" on public.builds for delete to authenticated using ((select app.has_perm('content')));
create trigger log_change after insert or update or delete on public.builds for each row execute function app.log_change('customer build', 'title');

CREATE OR REPLACE FUNCTION app.media_is_public(mid uuid)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  select exists (select 1 from public.product_media pm where pm.media_id = mid and app.product_is_public(pm.product_id))
      or exists (select 1 from public.gallery_items g where g.media_id = mid and g.is_published)
      or exists (select 1 from public.gallery_items g where g.before_media_id = mid and g.is_published)
      or exists (select 1 from public.builds b where mid in (b.before_media_id, b.after_media_id, b.video_id) and b.is_published)
      or exists (select 1 from public.categories c where c.media_id = mid and c.is_published)
      or exists (select 1 from public.page_sections s where (s.media_id = mid or s.items @> jsonb_build_array(jsonb_build_object('media_id', mid))) and s.is_visible)
      or exists (select 1 from public.site_settings s where s.logo_media_id = mid);
$function$;

-- The gift and the warranty now appear once, in their own section, and no longer as slides on the first screen.
update public.page_sections set is_visible = false where page = 'home' and key = 'hero_warranty';
update public.page_sections set label = 'Free gift tag (next to the valvetronic warranty)', sort_order = 8 where page = 'home' and key = 'hero_gift';
update public.page_sections set label = 'First screen: main banner' where page = 'home' and key = 'hero';
update public.page_sections set items = (select coalesce(jsonb_agg(x order by n), '[]') from jsonb_array_elements(items) with ordinality t(x, n) where x->>'title' <> '1 Year Valvetronic Warranty') where page = 'home' and key = 'trust';
insert into public.page_sections (page, key, label, heading, body, cta_label, cta_href, items, sort_order) values
('home', 'story', 'Brand story', 'Built Around the Details.', 'Elite Automotive Concepts grew out of a passion for cars and personalisation. From New Delhi, we supply the parts that change how a car looks, sounds and feels from the driver''s seat.', 'Our Story', '/about',
 '[{"title": "Carbon, Honestly Named", "text": "Real carbon fibre is called real. Carbon-look is called carbon-look. You always know which one you are choosing.", "product": "volkswagen-virtus-carbon-fibre-steering-wheel", "photo": 2}, {"title": "Burnt Blue", "text": "Blue, violet and gold fade into polished metal and shift as the light moves.", "product": "hks-dual-exhaust-tip-burnt-blue-round"}, {"title": "Fit Comes First", "text": "A part only looks right when it fits. We check your model, variant and year with you before you order.", "product": "gloss-black-splitter-set-of-5", "photo": 2}]', 7),
('home', 'garage', 'The Elite Garage', 'The Elite Garage.', 'Real cars. Real owners. The parts they chose.', 'See All Builds', '/garage', '[]', 10)
on conflict (page, key) do nothing;
