-- Access rules. Every table has row-level security switched on.
-- Visitors (anon) may only read published content. Admins may only change what their permissions allow.

-- ───────────── Helpers ─────────────
create function app.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.admin_profiles where id = (select auth.uid()) and is_active);
$$;

create function app.is_super_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.admin_profiles
                 where id = (select auth.uid()) and is_active and role_id = 'super_admin');
$$;

create function app.has_perm(p text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.admin_profiles a
    where a.id = (select auth.uid()) and a.is_active
      and (a.role_id = 'super_admin'
           or exists (select 1 from public.admin_permissions x where x.admin_id = a.id and x.permission_id = p)));
$$;

-- A category is public only when it and its parent are both published.
create function app.category_is_public(cid uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.categories c left join public.categories p on p.id = c.parent_id
                 where c.id = cid and c.is_published and coalesce(p.is_published, true));
$$;

create function app.product_is_public(pid uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.products p
                 where p.id = pid and p.status = 'published' and app.category_is_public(p.category_id));
$$;

create function app.media_is_public(mid uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.product_media pm where pm.media_id = mid and app.product_is_public(pm.product_id))
      or exists (select 1 from public.gallery_items g where g.media_id = mid and g.is_published)
      or exists (select 1 from public.gallery_items g where g.before_media_id = mid and g.is_published)
      or exists (select 1 from public.categories c where c.media_id = mid and c.is_published)
      or exists (select 1 from public.page_sections s where s.media_id = mid and s.is_visible)
      or exists (select 1 from public.site_settings s where s.logo_media_id = mid);
$$;

create function app.review_is_public(rid uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.reviews r
                 where r.id = rid and r.status = 'approved' and app.product_is_public(r.product_id));
$$;

revoke all on schema app from public;
grant usage on schema app to anon, authenticated, service_role;
revoke execute on all functions in schema app from public;
grant execute on all functions in schema app to anon, authenticated, service_role;

-- ───────────── Grants: start from nothing, then allow exactly what is needed ─────────────
revoke all on all tables    in schema public from anon, authenticated;
revoke all on all sequences in schema public from anon, authenticated;
grant all on all tables    in schema public to service_role;
grant all on all sequences in schema public to service_role;

grant select on public.media, public.categories, public.car_brands, public.car_models,
  public.product_specifications, public.product_media, public.product_compatibility,
  public.review_photos, public.gallery_categories, public.gallery_items,
  public.page_sections, public.policy_pages, public.faqs, public.site_settings
  to anon, authenticated;

-- Visitors cannot read a hidden price, internal search text or who created a product.
grant select (id, name, sku, slug, category_id, short_description, description, material, colour, finish,
  dimensions, package_contents, installation_info, road_use_note, warranty_info, shipping_info, stock_status,
  status, is_universal, cod_available, is_featured, featured_order, is_new_arrival, display_price, seo_title,
  seo_description, rating_avg, rating_count, published_at, created_at, updated_at)
  on public.products to anon;
grant select on public.products to authenticated;

grant select (id, product_id, customer_name, rating, title, body, vehicle, status, is_verified_purchase,
  admin_response, responded_at, created_at) on public.reviews to anon;
grant select on public.reviews to authenticated;

grant insert, update, delete on public.media, public.categories, public.car_brands, public.car_models,
  public.products, public.product_specifications, public.product_media, public.product_compatibility,
  public.gallery_categories, public.gallery_items, public.faqs to authenticated;
grant update on public.page_sections, public.policy_pages, public.site_settings to authenticated;
-- Admins moderate reviews but can never rewrite a customer's words or rating.
grant update (status, is_verified_purchase, verified_by, verified_at, admin_response, responded_at)
  on public.reviews to authenticated;
grant delete on public.reviews to authenticated;
grant select on public.review_private, public.roles, public.permissions, public.role_permissions,
  public.admin_profiles, public.admin_permissions, public.product_views, public.contact_clicks,
  public.site_visits, public.product_stats, public.admin_activity_logs to authenticated;
grant usage on sequence public.product_sku_seq to authenticated;

-- ───────────── Row-level security ─────────────
do $$ declare t text; begin
  for t in select tablename from pg_tables where schemaname = 'public' loop
    execute format('alter table public.%I enable row level security', t);
  end loop;
end $$;

-- Public reading
create policy "public reads published categories" on public.categories for select
  using (app.category_is_public(id));
-- Visitors only (anon): signed-in roles can also read the internal price column, so they must be active admins.
create policy "public reads published products" on public.products for select to anon
  using (status = 'published' and app.category_is_public(category_id));
create policy "public reads specs" on public.product_specifications for select using (app.product_is_public(product_id));
create policy "public reads product media" on public.product_media for select using (app.product_is_public(product_id));
create policy "public reads compatibility" on public.product_compatibility for select using (app.product_is_public(product_id));
create policy "public reads media in use" on public.media for select using (app.media_is_public(id));
create policy "public reads brands" on public.car_brands for select using (true);
create policy "public reads models" on public.car_models for select using (true);
create policy "public reads approved reviews" on public.reviews for select
  using (status = 'approved' and app.product_is_public(product_id));
create policy "public reads approved review photos" on public.review_photos for select using (app.review_is_public(review_id));
create policy "public reads gallery categories" on public.gallery_categories for select using (true);
create policy "public reads gallery" on public.gallery_items for select using (is_published);
create policy "public reads sections" on public.page_sections for select using (is_visible);
create policy "public reads published policies" on public.policy_pages for select using (is_published);
create policy "public reads faqs" on public.faqs for select using (is_published);
create policy "public reads settings" on public.site_settings for select using (true);

-- Admin reading
do $$ declare t text; begin
  foreach t in array array['categories','products','product_specifications','product_media','product_compatibility',
    'media','reviews','review_photos','gallery_items','page_sections','policy_pages','faqs','product_stats',
    'roles','permissions','role_permissions'] loop
    execute format('create policy "admins read" on public.%I for select to authenticated using ((select app.is_admin()))', t);
  end loop;
end $$;
create policy "reviewers read emails" on public.review_private for select to authenticated using ((select app.has_perm('reviews')));
create policy "read own or all profiles" on public.admin_profiles for select to authenticated
  using (id = (select auth.uid()) or (select app.is_super_admin()));
create policy "read own or all permissions" on public.admin_permissions for select to authenticated
  using (admin_id = (select auth.uid()) or (select app.is_super_admin()));
create policy "analytics read views" on public.product_views for select to authenticated using ((select app.has_perm('analytics')));
create policy "analytics read clicks" on public.contact_clicks for select to authenticated using ((select app.has_perm('analytics')));
create policy "analytics read visits" on public.site_visits for select to authenticated using ((select app.has_perm('analytics')));
create policy "super admin reads activity" on public.admin_activity_logs for select to authenticated using ((select app.is_super_admin()));
-- rate_limits has no policy on purpose: only the server can touch it.

-- Admin writing: table → permission
do $$ declare r record; c text; begin
  for r in select * from (values
    ('products','products'), ('product_specifications','products'), ('product_media','products'),
    ('product_compatibility','products'), ('categories','categories'), ('car_brands','vehicles'),
    ('car_models','vehicles'), ('gallery_categories','gallery'), ('gallery_items','gallery'),
    ('faqs','content')) v(tbl, perm) loop
    execute format('create policy "admin insert" on public.%I for insert to authenticated with check ((select app.has_perm(%L)))', r.tbl, r.perm);
    execute format('create policy "admin update" on public.%I for update to authenticated using ((select app.has_perm(%L))) with check ((select app.has_perm(%L)))', r.tbl, r.perm, r.perm);
    execute format('create policy "admin delete" on public.%I for delete to authenticated using ((select app.has_perm(%L)))', r.tbl, r.perm);
  end loop;
end $$;
create policy "media update" on public.media for update to authenticated
  using ((select app.has_perm('media'))) with check ((select app.has_perm('media')));
create policy "media insert" on public.media for insert to authenticated with check ((select app.has_perm('media')));
create policy "media delete" on public.media for delete to authenticated using ((select app.has_perm('media')));
create policy "moderate reviews" on public.reviews for update to authenticated
  using ((select app.has_perm('reviews'))) with check ((select app.has_perm('reviews')));
create policy "delete reviews" on public.reviews for delete to authenticated using ((select app.has_perm('reviews')));
create policy "edit sections" on public.page_sections for update to authenticated
  using ((select app.has_perm('content'))) with check ((select app.has_perm('content')));
create policy "edit policies" on public.policy_pages for update to authenticated
  using ((select app.has_perm('settings'))) with check ((select app.has_perm('settings')));
create policy "edit settings" on public.site_settings for update to authenticated
  using ((select app.has_perm('settings'))) with check ((select app.has_perm('settings')));

-- ───────────── Storage ─────────────
-- "media" is the public website library. "incoming" holds raw uploads until the server has checked them.
-- "review-photos" keeps customer photographs private until the review is approved.
-- No storage policies are created: visitors and admins cannot write directly. The server issues
-- one-time upload links after checking permissions.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('media', 'media', true, 52428800, array['image/webp','image/jpeg','image/png','video/mp4','video/webm','video/quicktime']),
  ('incoming', 'incoming', false, 52428800, array['image/webp','image/jpeg','image/png','video/mp4','video/webm','video/quicktime']),
  ('review-photos', 'review-photos', false, 5242880, array['image/webp'])
on conflict (id) do nothing;
