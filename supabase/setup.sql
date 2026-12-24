-- Elite Automotive Concepts: complete database setup. Paste into Supabase > SQL Editor on a NEW, EMPTY project and press Run once.
-- Generated from supabase/migrations by: npm run db:bundle

-- >>> 20260101000001_schema.sql
-- Elite Automotive Concepts: core schema.
-- Tables, constraints, indexes. Access rules live in the next migration.

create extension if not exists pg_trgm with schema extensions;

create schema if not exists app;                    -- helper functions, never exposed through the API

create type public.stock_status   as enum ('in_stock', 'limited_stock', 'out_of_stock');
create type public.product_status as enum ('draft', 'published', 'archived');
create type public.review_status  as enum ('pending', 'approved', 'rejected', 'hidden');
create type public.media_kind     as enum ('image', 'video', 'external_video');
create type public.media_role     as enum ('photo', 'demo_video', 'installation_video', 'exhaust_sound');
create type public.contact_channel as enum ('whatsapp', 'instagram', 'phone');

-- ───────────── Admin users, roles and permissions ─────────────
create table public.roles (
  id          text primary key,
  name        text not null,
  description text not null default ''
);
create table public.permissions (
  id          text primary key,
  name        text not null,
  description text not null default '',
  sort_order  int  not null default 0
);
-- Which permissions a role starts with / is allowed to be given.
create table public.role_permissions (
  role_id       text not null references public.roles(id) on delete cascade,
  permission_id text not null references public.permissions(id) on delete cascade,
  is_default    boolean not null default true,
  primary key (role_id, permission_id)
);
create table public.admin_profiles (
  id         uuid primary key references auth.users(id) on delete cascade,
  email      text not null,
  full_name  text not null default '' check (length(full_name) <= 120),
  role_id    text not null references public.roles(id),
  is_active  boolean not null default true,
  last_login_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table public.admin_permissions (
  admin_id      uuid not null references public.admin_profiles(id) on delete cascade,
  permission_id text not null references public.permissions(id) on delete cascade,
  primary key (admin_id, permission_id)
);

-- ───────────── Media library (files live in Storage; only paths are stored here) ─────────────
create table public.media (
  id           uuid primary key default gen_random_uuid(),
  kind         public.media_kind not null,
  path         text,                       -- images: base path without the "-<width>.webp" suffix; videos: full path
  widths       int[] not null default '{}',-- image widths that were generated
  width        int,
  height       int,
  size_bytes   bigint,
  mime         text,
  poster_path  text,                       -- video thumbnail
  external_url text,
  provider     text check (provider in ('youtube', 'vimeo', 'instagram')),
  external_id  text,
  title        text not null default '' check (length(title) <= 200),
  alt          text not null default '' check (length(alt) <= 300),
  created_by   uuid references public.admin_profiles(id) on delete set null,
  created_at   timestamptz not null default now(),
  check ((kind = 'external_video' and external_url is not null and provider is not null)
      or (kind <> 'external_video' and path is not null))
);
create index media_created_idx on public.media (created_at desc);
create index media_created_by_idx on public.media (created_by);

-- ───────────── Categories ─────────────
create table public.categories (
  id              uuid primary key default gen_random_uuid(),
  parent_id       uuid references public.categories(id) on delete restrict,
  name            text not null check (length(trim(name)) between 1 and 80),
  slug            text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  description     text not null default '' check (length(description) <= 2000),
  cta_label       text not null default '' check (length(cta_label) <= 60),
  media_id        uuid references public.media(id) on delete set null,
  sort_order      int not null default 0,
  is_published    boolean not null default true,
  seo_title       text not null default '',
  seo_description text not null default '',
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  check (parent_id is distinct from id)
);
create index categories_parent_idx on public.categories (parent_id, sort_order);
create index categories_media_idx on public.categories (media_id);

-- ───────────── Vehicles ─────────────
create table public.car_brands (
  id         uuid primary key default gen_random_uuid(),
  name       text not null check (length(trim(name)) between 1 and 60),
  slug       text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  created_at timestamptz not null default now()
);
create unique index car_brands_name_uq on public.car_brands (lower(name));
create table public.car_models (
  id         uuid primary key default gen_random_uuid(),
  brand_id   uuid not null references public.car_brands(id) on delete cascade,
  name       text not null check (length(trim(name)) between 1 and 80),
  slug       text not null check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  year_from  int check (year_from between 1950 and 2100),
  year_to    int check (year_to between 1950 and 2100),
  created_at timestamptz not null default now(),
  unique (brand_id, slug),
  unique (id, brand_id),
  check (year_to is null or year_from is null or year_to >= year_from)
);

-- ───────────── Products ─────────────
create sequence public.product_sku_seq start 1001;
create table public.products (
  id                uuid primary key default gen_random_uuid(),
  name              text not null check (length(trim(name)) between 1 and 160),
  sku               text not null unique check (sku ~ '^[A-Z0-9][A-Z0-9._-]{1,39}$'),
  slug              text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and length(slug) <= 160),
  category_id       uuid references public.categories(id) on delete restrict,
  short_description text not null default '' check (length(short_description) <= 300),
  description       text not null default '' check (length(description) <= 20000),
  material          text not null default '',
  colour            text not null default '',
  finish            text not null default '',
  dimensions        text not null default '',
  package_contents  text not null default '',
  installation_info text not null default '',
  road_use_note     text not null default '',
  warranty_info     text not null default '',
  shipping_info     text not null default '',
  stock_status      public.stock_status not null default 'in_stock',
  status            public.product_status not null default 'draft',
  is_universal      boolean not null default false,
  cod_available     boolean not null default false,
  is_featured       boolean not null default false,
  featured_order    int not null default 0,
  is_new_arrival    boolean not null default false,
  price             numeric(12,2) check (price is null or price >= 0),
  show_price        boolean not null default false,
  -- The only price column the public can read. Empty unless the admin turns the price on.
  display_price     numeric(12,2) generated always as (case when show_price then price end) stored,
  seo_title         text not null default '' check (length(seo_title) <= 120),
  seo_description   text not null default '' check (length(seo_description) <= 320),
  rating_avg        numeric(3,2) not null default 0,
  rating_count      int not null default 0,
  search_doc        text not null default '',
  published_at      timestamptz,
  created_by        uuid references public.admin_profiles(id) on delete set null,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  check (status <> 'published' or (category_id is not null and length(trim(short_description)) > 0))
);
create index products_public_idx   on public.products (status, published_at desc);
create index products_category_idx on public.products (category_id);
create index products_featured_idx on public.products (featured_order) where is_featured;
create index products_search_idx   on public.products using gin (search_doc extensions.gin_trgm_ops);
create index products_created_by_idx on public.products (created_by);

create table public.product_specifications (
  id         uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  label      text not null check (length(trim(label)) between 1 and 80),
  value      text not null check (length(trim(value)) between 1 and 500),
  sort_order int not null default 0
);
create index product_specs_idx on public.product_specifications (product_id, sort_order);

create table public.product_media (
  product_id uuid not null references public.products(id) on delete cascade,
  media_id   uuid not null references public.media(id) on delete cascade,
  role       public.media_role not null default 'photo',
  sort_order int not null default 0,
  is_cover   boolean not null default false,
  primary key (product_id, media_id)
);
create unique index product_media_one_cover on public.product_media (product_id) where is_cover;
create index product_media_media_idx on public.product_media (media_id);

create table public.product_compatibility (
  id         uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  brand_id   uuid not null references public.car_brands(id) on delete restrict,
  model_id   uuid,                                  -- empty = every model of this brand
  year_from  int check (year_from between 1950 and 2100),
  year_to    int check (year_to between 1950 and 2100),
  notes      text not null default '' check (length(notes) <= 200),
  foreign key (model_id, brand_id) references public.car_models(id, brand_id) on delete restrict,
  check (year_to is null or year_from is null or year_to >= year_from)
);
create index compat_product_idx on public.product_compatibility (product_id);
create index compat_vehicle_idx on public.product_compatibility (brand_id, model_id);

-- ───────────── Reviews ─────────────
create table public.reviews (
  id                   uuid primary key default gen_random_uuid(),
  product_id           uuid not null references public.products(id) on delete cascade,
  customer_name        text not null check (length(trim(customer_name)) between 2 and 80),
  rating               int  not null check (rating between 1 and 5),
  title                text not null check (length(trim(title)) between 2 and 120),
  body                 text not null check (length(trim(body)) between 10 and 3000),
  vehicle              text not null default '' check (length(vehicle) <= 120),
  status               public.review_status not null default 'pending',
  is_verified_purchase boolean not null default false,
  verified_by          uuid references public.admin_profiles(id) on delete set null,
  verified_at          timestamptz,
  admin_response       text not null default '' check (length(admin_response) <= 2000),
  responded_at         timestamptz,
  created_at           timestamptz not null default now()
);
create index reviews_product_idx on public.reviews (product_id, status, created_at desc);
create index reviews_status_idx  on public.reviews (status, created_at desc);
create index reviews_verified_by_idx on public.reviews (verified_by);
-- Private details sit in their own table so no public query can ever reach them.
create table public.review_private (
  review_id    uuid primary key references public.reviews(id) on delete cascade,
  email        text not null check (length(email) <= 254),
  visitor_hash text not null default '',
  consented_at timestamptz not null default now()
);
create table public.review_photos (
  id         uuid primary key default gen_random_uuid(),
  review_id  uuid not null references public.reviews(id) on delete cascade,
  path       text not null,
  width      int not null,
  height     int not null,
  sort_order int not null default 0
);
create index review_photos_idx on public.review_photos (review_id, sort_order);

-- ───────────── Gallery ─────────────
create table public.gallery_categories (
  id         uuid primary key default gen_random_uuid(),
  name       text not null check (length(trim(name)) between 1 and 80),
  slug       text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);
create table public.gallery_items (
  id              uuid primary key default gen_random_uuid(),
  category_id     uuid references public.gallery_categories(id) on delete set null,
  media_id        uuid not null references public.media(id) on delete cascade,
  before_media_id uuid references public.media(id) on delete set null,  -- filled in = before/after pair
  title           text not null default '' check (length(title) <= 160),
  description     text not null default '' check (length(description) <= 1000),
  sort_order      int not null default 0,
  is_published    boolean not null default true,
  created_at      timestamptz not null default now()
);
create index gallery_items_idx on public.gallery_items (is_published, sort_order);
create index gallery_items_category_idx on public.gallery_items (category_id);
create index gallery_items_media_idx on public.gallery_items (media_id);
create index gallery_items_before_idx on public.gallery_items (before_media_id);

-- ───────────── Editable content and settings ─────────────
create table public.page_sections (
  page        text not null check (page in ('home', 'about', 'contact')),
  key         text not null,
  label       text not null,                        -- name shown in the admin panel
  heading     text not null default '',
  body        text not null default '',
  items       jsonb not null default '[]' check (jsonb_typeof(items) = 'array'),
  cta_label   text not null default '',
  cta_href    text not null default '',
  cta2_label  text not null default '',
  cta2_href   text not null default '',
  media_id    uuid references public.media(id) on delete set null,
  is_visible  boolean not null default true,
  sort_order  int not null default 0,
  updated_at  timestamptz not null default now(),
  primary key (page, key)
);
create index page_sections_media_idx on public.page_sections (media_id);

create table public.policy_pages (
  slug         text primary key,
  title        text not null,
  body         text not null default '',
  is_published boolean not null default false,
  published_at timestamptz,
  updated_at   timestamptz not null default now(),
  -- A policy with unanswered questions in it can never go live.
  constraint policy_needs_owner_approval check (not is_published or body !~* '\[OWNER TO CONFIRM')
);

create table public.faqs (
  id           uuid primary key default gen_random_uuid(),
  question     text not null check (length(trim(question)) between 3 and 300),
  answer       text not null check (length(trim(answer)) between 1 and 3000),
  sort_order   int not null default 0,
  is_published boolean not null default true
);

create table public.site_settings (
  id                 int primary key default 1 check (id = 1),     -- exactly one row
  company_name       text not null default 'Elite Automotive Concepts',
  tagline            text not null default 'Beyond Stock. Beyond Ordinary.',
  logo_media_id      uuid references public.media(id) on delete set null,
  footer_description text not null default '',
  whatsapp_number    text not null default '' check (whatsapp_number ~ '^([1-9][0-9]{7,14})?$'),
  phone_number       text not null default '' check (phone_number ~ '^(\+?[0-9]{6,15})?$'),
  instagram_username text not null default '' check (instagram_username ~ '^[A-Za-z0-9._]{0,30}$'),
  email              text not null default '',
  address            text not null default '',
  business_hours     text not null default '',
  shipping_info      text not null default '',
  cod_conditions     text not null default '',
  social_links       jsonb not null default '[]' check (jsonb_typeof(social_links) = 'array'),
  ga4_id             text not null default '' check (ga4_id ~ '^(G-[A-Z0-9]{4,20})?$'),
  google_site_verification text not null default '' check (google_site_verification ~ '^[A-Za-z0-9_-]{0,100}$'),
  updated_at         timestamptz not null default now()
);
create index site_settings_logo_idx on public.site_settings (logo_media_id);

-- ───────────── Analytics, logs, rate limiting ─────────────
create table public.product_views (
  id           bigint generated always as identity primary key,
  product_id   uuid not null references public.products(id) on delete cascade,
  visitor_hash text not null,
  viewed_at    timestamptz not null default now()
);
create index product_views_product_idx on public.product_views (product_id, viewed_at desc);
create index product_views_time_idx on public.product_views (viewed_at desc);

create table public.contact_clicks (
  id           bigint generated always as identity primary key,
  product_id   uuid references public.products(id) on delete set null,   -- empty = general contact button
  channel      public.contact_channel not null,
  page_path    text not null default '',
  visitor_hash text not null,
  clicked_at   timestamptz not null default now()
);
create index contact_clicks_product_idx on public.contact_clicks (product_id, clicked_at desc);
create index contact_clicks_time_idx on public.contact_clicks (clicked_at desc);

create table public.site_visits (                      -- one row per visitor per day
  day          date not null default (now() at time zone 'Asia/Kolkata')::date,
  visitor_hash text not null,
  primary key (day, visitor_hash)
);

create table public.product_stats (
  product_id uuid primary key references public.products(id) on delete cascade,
  views      int not null default 0,
  clicks     int not null default 0
);

create table public.admin_activity_logs (
  id          bigint generated always as identity primary key,
  admin_id    uuid references public.admin_profiles(id) on delete set null,
  admin_email text not null default '',
  action      text not null,
  entity      text not null,
  entity_id   text not null default '',
  summary     text not null default '',
  created_at  timestamptz not null default now()
);
create index activity_time_idx on public.admin_activity_logs (created_at desc);
create index activity_admin_idx on public.admin_activity_logs (admin_id);

create table public.rate_limits (
  key          text primary key,
  window_start timestamptz not null default now(),
  hits         int not null default 0
);

-- >>> 20260101000002_security.sql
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

-- >>> 20260101000003_functions.sql
-- Business logic that must be consistent no matter who calls it.

-- ───────────── Timestamps and search text ─────────────
create function app.touch() returns trigger language plpgsql set search_path = '' as $$
begin new.updated_at := now(); return new; end $$;
create trigger touch before update on public.categories     for each row execute function app.touch();
create trigger touch before update on public.page_sections  for each row execute function app.touch();
create trigger touch before update on public.policy_pages   for each row execute function app.touch();
create trigger touch before update on public.site_settings  for each row execute function app.touch();
create trigger touch before update on public.admin_profiles for each row execute function app.touch();

create function app.product_before_write() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  -- Everything a customer might type into search: name, SKU, descriptions, category, brand, model.
  new.search_doc := lower(concat_ws(' ', new.name, new.sku, new.short_description, new.description, new.material, new.colour, new.finish,
    (select concat_ws(' ', c.name, p.name) from public.categories c left join public.categories p on p.id = c.parent_id where c.id = new.category_id),
    (select string_agg(concat_ws(' ', b.name, m.name), ' ')
       from public.product_compatibility x join public.car_brands b on b.id = x.brand_id
       left join public.car_models m on m.id = x.model_id where x.product_id = new.id),
    case when new.is_universal then 'universal' end));
  if new.status = 'published' and new.published_at is null then new.published_at := now(); end if;
  if tg_op = 'UPDATE' and (new.rating_avg, new.rating_count) is not distinct from (old.rating_avg, old.rating_count) then
    new.updated_at := now();
  end if;
  return new;
end $$;
create trigger before_write before insert or update on public.products for each row execute function app.product_before_write();

create function app.refresh_search() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_table_name = 'product_compatibility' then
    update public.products set search_doc = '' where id = coalesce(new.product_id, old.product_id);
  elsif tg_table_name = 'categories' then
    update public.products set search_doc = '' where category_id in (select id from public.categories where id = new.id or parent_id = new.id);
  elsif tg_table_name = 'car_brands' then
    update public.products set search_doc = '' where id in (select product_id from public.product_compatibility where brand_id = new.id);
  elsif tg_table_name = 'car_models' then
    update public.products set search_doc = '' where id in (select product_id from public.product_compatibility where model_id = new.id);
  end if;
  return null;
end $$;
create trigger refresh_search after insert or update or delete on public.product_compatibility for each row execute function app.refresh_search();
create trigger refresh_search after update of name, parent_id on public.categories for each row execute function app.refresh_search();
create trigger refresh_search after update of name on public.car_brands for each row execute function app.refresh_search();
create trigger refresh_search after update of name on public.car_models for each row execute function app.refresh_search();

-- Categories are two levels deep: main category → subcategory.
create function app.check_category_depth() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.parent_id is not null then
    if exists (select 1 from public.categories where id = new.parent_id and parent_id is not null) then
      raise exception 'A subcategory cannot contain another subcategory.' using errcode = 'check_violation';
    end if;
    if exists (select 1 from public.categories where parent_id = new.id) then
      raise exception 'Move this category''s subcategories elsewhere before turning it into a subcategory.' using errcode = 'check_violation';
    end if;
  end if;
  return new;
end $$;
create trigger check_depth before insert or update of parent_id on public.categories for each row execute function app.check_category_depth();

-- ───────────── Ratings: calculated only from approved reviews ─────────────
create function app.refresh_rating() returns trigger
language plpgsql security definer set search_path = '' as $$
declare pid uuid := coalesce(new.product_id, old.product_id);
begin
  update public.products p set
    rating_count = s.n, rating_avg = s.a
  from (select count(*)::int n, coalesce(round(avg(rating), 2), 0) a
        from public.reviews where product_id = pid and status = 'approved') s
  where p.id = pid;
  return null;
end $$;
create trigger refresh_rating after insert or update of status or delete on public.reviews for each row execute function app.refresh_rating();

-- ───────────── Never lose the last super admin ─────────────
create function app.protect_last_super_admin() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if old.role_id = 'super_admin' and old.is_active
     and (tg_op = 'DELETE' or new.role_id <> 'super_admin' or not new.is_active)
     and not exists (select 1 from public.admin_profiles where id <> old.id and role_id = 'super_admin' and is_active) then
    raise exception 'At least one active Super Admin is required.' using errcode = 'check_violation';
  end if;
  return coalesce(new, old);
end $$;
create trigger protect_last before update or delete on public.admin_profiles for each row execute function app.protect_last_super_admin();

-- ───────────── Activity log ─────────────
create function app.write_log(p_action text, p_entity text, p_id text, p_summary text) returns void
language sql security definer set search_path = '' as $$
  insert into public.admin_activity_logs (admin_id, admin_email, action, entity, entity_id, summary)
  select a.id, a.email, p_action, p_entity, coalesce(p_id, ''), left(coalesce(p_summary, ''), 300)
  from public.admin_profiles a where a.id = auth.uid();
$$;

-- Arguments: name shown in the log, column used as the title, column used as the record id.
create function app.log_change() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  ignored text[] := array['updated_at','search_doc','rating_avg','rating_count','published_at','responded_at','verified_at','verified_by'];
  o jsonb := case when tg_op <> 'INSERT' then to_jsonb(old) - ignored end;
  n jsonb := case when tg_op <> 'DELETE' then to_jsonb(new) - ignored end;
  r jsonb := coalesce(n, o);
  act text := case tg_op when 'INSERT' then 'created' when 'DELETE' then 'deleted' else 'updated' end;
begin
  if auth.uid() is null or coalesce(current_setting('app.skip_log', true), '') = '1' then return null; end if;
  if tg_op = 'UPDATE' then
    if o = n then return null; end if;
    if o->>'status' is distinct from n->>'status' then act := 'marked ' || (n->>'status');
    elsif o->>'stock_status' is distinct from n->>'stock_status' then act := 'stock: ' || replace(n->>'stock_status', '_', ' ');
    elsif o->>'is_published' is distinct from n->>'is_published' then act := case when (n->>'is_published')::boolean then 'published' else 'unpublished' end;
    end if;
  end if;
  perform app.write_log(act, tg_argv[0], r->>coalesce(tg_argv[2], 'id'), r->>tg_argv[1]);
  return null;
end $$;
create trigger log_change after insert or update or delete on public.products           for each row execute function app.log_change('product', 'name');
create trigger log_change after insert or update or delete on public.categories         for each row execute function app.log_change('category', 'name');
create trigger log_change after insert or update or delete on public.car_brands         for each row execute function app.log_change('car brand', 'name');
create trigger log_change after insert or update or delete on public.car_models         for each row execute function app.log_change('car model', 'name');
create trigger log_change after insert or update or delete on public.media              for each row execute function app.log_change('media', 'title');
create trigger log_change after insert or update or delete on public.gallery_items      for each row execute function app.log_change('gallery item', 'title');
create trigger log_change after insert or update or delete on public.gallery_categories for each row execute function app.log_change('gallery category', 'name');
create trigger log_change after insert or update or delete on public.faqs               for each row execute function app.log_change('FAQ', 'question');
create trigger log_change after update or delete           on public.reviews            for each row execute function app.log_change('review', 'title');
create trigger log_change after update                     on public.page_sections      for each row execute function app.log_change('page section', 'label', 'key');
create trigger log_change after update                     on public.policy_pages       for each row execute function app.log_change('policy page', 'title', 'slug');
create trigger log_change after update                     on public.site_settings      for each row execute function app.log_change('website settings', 'company_name');

-- ───────────── Saving a product (all parts together, or nothing) ─────────────
-- Runs with the admin's own rights, so row-level security still applies.
create function public.next_sku() returns text language sql volatile set search_path = '' as $$
  select 'EAC-' || lpad(nextval('public.product_sku_seq')::text, 5, '0');
$$;

create function public.save_product(p jsonb) returns uuid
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
    warranty_info = coalesce(p->>'warranty_info', ''), shipping_info = coalesce(p->>'shipping_info', ''),
    stock_status = (p->>'stock_status')::public.stock_status, status = (p->>'status')::public.product_status,
    is_universal = (p->>'is_universal')::boolean, cod_available = (p->>'cod_available')::boolean,
    is_featured = (p->>'is_featured')::boolean, is_new_arrival = (p->>'is_new_arrival')::boolean,
    price = nullif(p->>'price', '')::numeric, show_price = (p->>'show_price')::boolean,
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

-- Lets staff who only hold the "stock" permission change stock and nothing else.
create function public.set_stock_status(p_product uuid, p_status public.stock_status) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not (app.has_perm('stock') or app.has_perm('products')) then
    raise exception 'You do not have permission to change stock.' using errcode = '42501';
  end if;
  update public.products set stock_status = p_status where id = p_product;
  if not found then raise exception 'Product not found.' using errcode = 'P0002'; end if;
end $$;

-- ───────────── Public catalogue: search, filters, sorting, paging ─────────────
-- Returns ids of published products only.
create function public.catalogue(
  p_q text default null, p_category text default null, p_brand text default null, p_model text default null,
  p_year int default null, p_fit text default null, p_stock text default null, p_new boolean default null,
  p_sort text default 'newest', p_limit int default 12, p_offset int default 0
) returns table (id uuid, total bigint)
language sql stable security definer set search_path = '' as $$
  with words as (
    select '%' || replace(replace(replace(w, '\', '\\'), '%', '\%'), '_', '\_') || '%' as pat
    from unnest(string_to_array(lower(trim(regexp_replace(left(coalesce(p_q, ''), 100), '\s+', ' ', 'g'))), ' ')) w where w <> ''
  ), hits as (
    select p.*, coalesce(s.views, 0) + 5 * coalesce(s.clicks, 0) as popularity
    from public.products p
    left join public.product_stats s on s.product_id = p.id
    where p.status = 'published' and app.category_is_public(p.category_id)
      and not exists (select 1 from words where p.search_doc not like words.pat)
      and (p_category is null or p.category_id in (
            select c.id from public.categories c left join public.categories par on par.id = c.parent_id
            where c.slug = p_category or par.slug = p_category))
      and (p_fit is null or p.is_universal = (p_fit = 'universal'))
      and (p_stock is null
           or (p_stock = 'in'  and p.stock_status in ('in_stock', 'limited_stock'))
           or (p_stock = 'out' and p.stock_status = 'out_of_stock'))
      and (p_new is null or p.is_new_arrival = p_new)
      and ((p_brand is null and p_model is null and p_year is null) or p.is_universal or exists (
            select 1 from public.product_compatibility x
            join public.car_brands b on b.id = x.brand_id left join public.car_models m on m.id = x.model_id
            where x.product_id = p.id
              and (p_brand is null or b.slug = p_brand)
              and (p_model is null or x.model_id is null or m.slug = p_model)
              and (p_year is null or (coalesce(x.year_from, m.year_from, 0) <= p_year
                                      and coalesce(x.year_to, m.year_to, 9999) >= p_year))))
  )
  select h.id, count(*) over () from hits h
  order by
    -- With a vehicle selected, exact fits come before universal items.
    case when p_brand is not null and h.is_universal then 1 else 0 end,
    case when p_sort = 'popular' then h.popularity end desc nulls last,
    case when p_sort = 'rating' then h.rating_avg end desc nulls last,
    case when p_sort = 'rating' then h.rating_count end desc nulls last,
    case when p_sort = 'name_asc' then lower(h.name) end asc nulls last,
    case when p_sort = 'name_desc' then lower(h.name) end desc nulls last,
    h.published_at desc, h.id
  limit least(greatest(p_limit, 1), 48) offset greatest(p_offset, 0);
$$;

-- Brands, models and years that at least one published product is confirmed to fit.
create function public.vehicle_options() returns table (brand_name text, brand_slug text, model_name text, model_slug text, year_from int, year_to int)
language sql stable security definer set search_path = '' as $$
  select distinct b.name, b.slug, m.name, m.slug, coalesce(x.year_from, m.year_from), coalesce(x.year_to, m.year_to)
  from public.product_compatibility x
  join public.car_brands b on b.id = x.brand_id left join public.car_models m on m.id = x.model_id
  where app.product_is_public(x.product_id) order by 1, 3;
$$;

-- ───────────── Server-only: tracking and rate limiting ─────────────
create function public.hit_rate_limit(p_key text, p_limit int, p_window_seconds int) returns boolean   -- true = allowed
language plpgsql security definer set search_path = '' as $$
declare n int;
begin
  insert into public.rate_limits as r (key, window_start, hits) values (p_key, now(), 1)
  on conflict (key) do update set
    hits = case when r.window_start < now() - make_interval(secs => p_window_seconds) then 1 else r.hits + 1 end,
    window_start = case when r.window_start < now() - make_interval(secs => p_window_seconds) then now() else r.window_start end
  returning hits into n;
  if random() < 0.01 then delete from public.rate_limits where window_start < now() - interval '2 days'; end if;
  return n <= p_limit;
end $$;

create function public.track_visit(p_visitor text) returns void
language sql security definer set search_path = '' as $$
  insert into public.site_visits (visitor_hash) values (p_visitor) on conflict do nothing;
$$;

create function public.track_product_view(p_product uuid, p_visitor text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not app.product_is_public(p_product) then return; end if;
  -- Refreshing the page within 30 minutes does not count twice.
  if exists (select 1 from public.product_views where product_id = p_product and visitor_hash = p_visitor and viewed_at > now() - interval '30 minutes') then return; end if;
  insert into public.product_views (product_id, visitor_hash) values (p_product, p_visitor);
  insert into public.product_stats as s (product_id, views) values (p_product, 1) on conflict (product_id) do update set views = s.views + 1;
end $$;

create function public.track_contact_click(p_product uuid, p_channel public.contact_channel, p_page text, p_visitor text) returns void
language plpgsql security definer set search_path = '' as $$
declare pid uuid := case when app.product_is_public(p_product) then p_product end;
begin
  insert into public.contact_clicks (product_id, channel, page_path, visitor_hash) values (pid, p_channel, left(coalesce(p_page, ''), 300), p_visitor);
  if pid is not null then
    insert into public.product_stats as s (product_id, clicks) values (pid, 1) on conflict (product_id) do update set clicks = s.clicks + 1;
  end if;
end $$;

-- ───────────── Dashboard numbers (runs with the admin's own rights) ─────────────
create function public.dashboard_stats(p_from timestamptz, p_to timestamptz) returns jsonb
language sql stable security invoker set search_path = '' as $$
  select jsonb_build_object(
    'visitors',  (select count(*) from public.site_visits where day between (p_from at time zone 'Asia/Kolkata')::date and (p_to at time zone 'Asia/Kolkata')::date),
    'views',     (select count(*) from public.product_views where viewed_at between p_from and p_to),
    'whatsapp',  (select count(*) from public.contact_clicks where channel = 'whatsapp'  and clicked_at between p_from and p_to),
    'instagram', (select count(*) from public.contact_clicks where channel = 'instagram' and clicked_at between p_from and p_to),
    'phone',     (select count(*) from public.contact_clicks where channel = 'phone'     and clicked_at between p_from and p_to),
    'top_viewed', coalesce((select jsonb_agg(t) from (
        select p.id, p.name, count(*) as n from public.product_views v join public.products p on p.id = v.product_id
        where v.viewed_at between p_from and p_to group by p.id, p.name order by n desc, p.name limit 5) t), '[]'),
    'top_contacted', coalesce((select jsonb_agg(t) from (
        select p.id, p.name, count(*) as n, count(*) filter (where c.channel = 'whatsapp') as whatsapp,
          count(*) filter (where c.channel = 'instagram') as instagram, count(*) filter (where c.channel = 'phone') as phone
        from public.contact_clicks c join public.products p on p.id = c.product_id
        where c.clicked_at between p_from and p_to group by p.id, p.name order by n desc, p.name limit 5) t), '[]'));
$$;

-- ───────────── First administrator (run from the Supabase SQL editor only) ─────────────
create function public.make_super_admin(p_email text) returns text
language plpgsql security definer set search_path = '' as $$
declare uid uuid;
begin
  select id into uid from auth.users where lower(email) = lower(trim(p_email));
  if uid is null then
    return 'No login exists for ' || p_email || '. First add it under Authentication > Users > Add user, then run this again.';
  end if;
  insert into public.admin_profiles (id, email, role_id) values (uid, lower(trim(p_email)), 'super_admin')
  on conflict (id) do update set role_id = 'super_admin', is_active = true;
  return p_email || ' is now a Super Admin. Sign in at /admin/login.';
end $$;

-- ───────────── Who may call what ─────────────
revoke execute on all functions in schema public from public, anon, authenticated;
grant execute on all functions in schema public to service_role;
revoke execute on function public.make_super_admin(text) from service_role;
grant execute on function public.catalogue, public.vehicle_options to anon, authenticated;
grant execute on function public.next_sku, public.save_product, public.set_stock_status,
  public.dashboard_stats to authenticated;
revoke execute on all functions in schema app from public;
grant execute on function app.write_log to authenticated;

-- >>> 20260101000004_content.sql
-- Starting content supplied by the business owner. Everything here can be edited in the admin panel.

insert into public.roles values
  ('super_admin', 'Super Admin', 'Full access to every module and setting.'),
  ('catalogue_manager', 'Catalogue Manager', 'Products, stock, media and reviews, subject to the permissions ticked.');

insert into public.permissions (id, name, description, sort_order) values
  ('products',   'Products',            'Add, edit, publish, archive and delete products.', 1),
  ('stock',      'Stock status',        'Change stock status from the product list.', 2),
  ('media',      'Photos and videos',   'Upload, replace and delete media.', 3),
  ('reviews',    'Customer reviews',    'Approve, reject, hide and reply to reviews.', 4),
  ('categories', 'Categories',          'Add, edit, reorder and hide categories.', 5),
  ('vehicles',   'Car brands & models', 'Manage the vehicle list used for compatibility.', 6),
  ('gallery',    'Gallery',             'Manage gallery photographs and videos.', 7),
  ('content',    'Page content & FAQs', 'Edit homepage, About, Contact and FAQ text.', 8),
  ('analytics',  'Analytics',           'See visitor, product view and contact click numbers.', 9),
  ('settings',   'Website settings',    'Change contact details, logo and policies.', 10);

insert into public.role_permissions (role_id, permission_id, is_default)
select 'catalogue_manager', id, id in ('products', 'stock', 'media', 'reviews') from public.permissions;

-- ───────────── Illustrations used until real photographs are uploaded ─────────────
insert into public.media (id, kind, path, widths, width, height, mime, title, alt) values
  ('00000000-0000-4000-a000-000000000001', 'image', '/illustrations/hero',      '{640,1200,1920}', 1920, 1080, 'image/webp', 'Illustration: hero',      'Alloy wheel with a red brake caliper lit in electric blue'),
  ('00000000-0000-4000-a000-000000000002', 'image', '/illustrations/exterior',  '{480,960,1600}',  1600, 1200, 'image/webp', 'Illustration: exterior',  'Carbon-look rear wing lit in electric blue'),
  ('00000000-0000-4000-a000-000000000003', 'image', '/illustrations/exhaust',   '{480,960,1600}',  1600, 1200, 'image/webp', 'Illustration: exhaust',   'Pair of polished exhaust tips'),
  ('00000000-0000-4000-a000-000000000004', 'image', '/illustrations/interior',  '{480,960,1600}',  1600, 1200, 'image/webp', 'Illustration: interior',  'Flat-bottom sports steering wheel'),
  ('00000000-0000-4000-a000-000000000005', 'image', '/illustrations/universal', '{480,960,1600}',  1600, 1200, 'image/webp', 'Illustration: universal', 'Tyre with white sidewall lettering');

-- ───────────── Categories ─────────────
insert into public.categories (name, slug, description, cta_label, media_id, sort_order) values
  ('Exterior Styling', 'exterior-styling', 'Give your car a bold and distinctive road presence with our collection of bumpers, full body kits, splitters and spoilers.', 'Explore Exterior Styling', '00000000-0000-4000-a000-000000000002', 1),
  ('Exhaust and Performance', 'exhaust-and-performance', 'Explore single-tip and dual-tip exhausts, remote-controlled valvetronic exhaust valve kits and air filters.', 'Explore Performance', '00000000-0000-4000-a000-000000000003', 2),
  ('Interior Accessories', 'interior-accessories', 'Transform your driving space with premium steering wheels, gear knobs and interior styling accessories.', 'Explore Interiors', '00000000-0000-4000-a000-000000000004', 3),
  ('Universal Accessories', 'universal-accessories', 'Discover versatile ABS automotive accessories and styling products designed for a range of vehicles, subject to compatibility.', 'Explore Accessories', '00000000-0000-4000-a000-000000000005', 4);

insert into public.categories (parent_id, name, slug, description, sort_order)
select p.id, v.name, v.slug, v.description, v.sort_order from (values
  ('exterior-styling', 'Car Bumpers', 'car-bumpers', 'Transform your car''s exterior with sporty and distinctive bumper designs that enhance its visual presence.', 1),
  ('exterior-styling', 'Full Car Body Kits', 'full-car-body-kits', 'Completely redefine your vehicle''s appearance with coordinated exterior styling upgrades.', 2),
  ('exterior-styling', 'Splitters', 'splitters', 'Enhance your car''s front-end styling with aggressive, sporty splitter designs.', 3),
  ('exterior-styling', 'Spoilers', 'spoilers', 'Add a performance-inspired character to your vehicle with our collection of spoilers.', 4),
  ('exhaust-and-performance', 'Dual-Tip Exhausts', 'dual-tip-exhausts', 'Explore sporty dual-tip exhaust options that add a distinctive finish to your vehicle''s rear profile.', 1),
  ('exhaust-and-performance', 'Single-Tip Exhausts', 'single-tip-exhausts', 'Achieve a clean and sporty exhaust appearance with our range of single-tip exhaust options.', 2),
  ('exhaust-and-performance', 'Valvetronic Exhaust Valve Kits', 'valvetronic-exhaust-valve-kits', 'Explore remote-controlled exhaust valve kits that allow adjustable exhaust flow and sound on compatible setups.', 3),
  ('exhaust-and-performance', 'Remote-Controlled Exhaust Valve Kits', 'remote-controlled-exhaust-valve-kits', 'Remote-controlled valve kits for adjustable exhaust flow and sound on compatible setups.', 4),
  ('exhaust-and-performance', 'Air Filters', 'air-filters', 'Explore performance-oriented air filter options for compatible vehicle configurations.', 5),
  ('interior-accessories', 'BMW Steering Wheels', 'bmw-steering-wheels', 'Upgrade your driving space with premium steering wheel designs for compatible BMW models.', 1),
  ('interior-accessories', 'Gear Knobs', 'gear-knobs', 'Add a personalised touch to your car''s interior with stylish gear knob designs.', 2),
  ('universal-accessories', 'Tyre Stickers', 'tyre-stickers', 'Give your wheels a distinctive motorsport-inspired appearance.', 1),
  ('universal-accessories', 'Universal ABS Accessories', 'universal-abs-accessories', 'Discover versatile ABS automotive styling accessories for a variety of vehicle applications.', 2)
) v(parent, name, slug, description, sort_order) join public.categories p on p.slug = v.parent;

-- ───────────── Homepage, About and Contact text ─────────────
insert into public.page_sections (page, key, label, heading, body, items, cta_label, cta_href, cta2_label, cta2_href, media_id, sort_order) values
('home', 'announcement', 'Announcement bar', '', 'PAN India Shipping | COD Available | 1,000+ Orders Shipped Across India', '[]', '', '', '', '', null, 1),
('home', 'hero', 'Hero banner', E'BEYOND STOCK.\nBEYOND ORDINARY.', E'Transform your driving experience with premium imported automotive accessories, performance-oriented upgrades and distinctive styling solutions.\n\nFrom aggressive body kits and sporty exhaust systems to refined interior accessories, discover everything you need to make your car truly yours.', '[]', 'Explore Products', '/products', 'Contact Us', '#contact', '00000000-0000-4000-a000-000000000001', 2),
('home', 'trust', 'Trust indicators', '', '', '[{"icon":"package","title":"1,000+ Orders Shipped"},{"icon":"truck","title":"PAN India Delivery"},{"icon":"banknote","title":"COD Available"},{"icon":"shield","title":"Assured Quality"},{"icon":"globe","title":"Imported Accessories"}]', '', '', '', '', null, 3),
('home', 'collection', 'Explore our collection', 'Upgrade Your Ride', E'Your car is more than just a mode of transportation. It is an expression of your personality.\n\nAt Elite Automotive Concepts, we bring together a carefully selected range of imported automotive accessories for enthusiasts who appreciate distinctive styling, quality and performance-oriented upgrades.', '[]', '', '', '', '', null, 4),
('home', 'featured', 'Featured products', 'Discover Our Featured Products', 'Explore our selection of automotive upgrades. Discover product specifications, photographs, videos and customer reviews before connecting with our team.', '[]', 'View All Products', '/products', '', '', null, 5),
('home', 'finder', 'Find accessories for your car', 'Find the Perfect Upgrade for Your Car', 'Discover accessories suitable for your vehicle by selecting your car''s brand, model and manufacturing year.', '[]', 'Find Products', '/products', '', '', null, 6),
('home', 'why', 'Why choose us', 'Driven by Passion. Defined by Quality.', '', '[{"icon":"globe","title":"Imported Automotive Accessories","text":"Explore a curated collection of imported automotive accessories and performance-oriented products."},{"icon":"shield","title":"Assured Quality","text":"We prioritise product quality and customer satisfaction across our collection."},{"icon":"truck","title":"PAN India Delivery","text":"Get your favourite automotive accessories delivered across India, subject to delivery serviceability."},{"icon":"banknote","title":"Cash on Delivery","text":"Enjoy convenient payment options, including COD on eligible orders."},{"icon":"package","title":"1,000+ Orders Shipped","text":"Join a growing community of automotive enthusiasts who have trusted us with their car upgrades."},{"icon":"headset","title":"Personalised Product Assistance","text":"Connect directly with our team for product recommendations, compatibility information, pricing and availability."}]', '', '', '', '', null, 7),
('home', 'gallery', 'Product videos and gallery', 'See the Upgrade. Experience the Difference.', E'Explore product demonstrations, installation videos, exhaust sound previews and automotive transformations.\n\nDiscover how the right accessories can redefine the look and character of your vehicle.', '[]', 'Explore Gallery', '/gallery', '', '', null, 8),
('home', 'reviews', 'Customer reviews', 'What Our Customers Say', E'Real experiences from automotive enthusiasts across India.\n\nExplore customer ratings, product reviews and photographs shared by our community.', '[]', '', '', '', '', null, 9),
('home', 'contact', 'Contact call-to-action', 'Ready to Redefine Your Ride?', E'Whether you have a specific product in mind or need help finding the right accessory for your vehicle, our team is here to assist you.\n\nConnect with us for product availability, pricing, compatibility and delivery information.', '[]', '', '', '', '', null, 10),
('about', 'intro', 'Introduction', 'Driven by Passion. Defined by Quality.', E'Elite Automotive Concepts is an Indian proprietorship firm specialising in the distribution of imported automotive accessories, performance-oriented upgrades and universal car styling products.\n\nBuilt around a passion for automobiles and personalisation, we aim to make distinctive automotive accessories accessible to car enthusiasts across India.\n\nOur product portfolio includes bumpers, full car body kits, steering wheels, exhaust systems, valvetronic exhaust valve kits, spoilers, splitters, air filters, gear knobs, tyre stickers and universal ABS accessories.\n\nWith over 1,000 orders shipped across India, we continue to build relationships with customers who share our enthusiasm for automotive styling and upgrades.', '[]', '', '', '', '', null, 1),
('about', 'mission', 'Mission', 'Our Mission', 'To provide automotive enthusiasts with quality accessories that allow them to personalise their vehicles and express their individual style.', '[]', '', '', '', '', null, 2),
('about', 'vision', 'Vision', 'Our Vision', 'To become a trusted name in India''s automotive accessories market, recognised for our product range, quality, customer service and accessibility.', '[]', '', '', '', '', null, 3),
('about', 'commitment', 'Commitment', 'Our Commitment', 'At Elite Automotive Concepts, we believe every vehicle has the potential to stand out.', '[{"icon":"shield","title":"Assured product quality"},{"icon":"globe","title":"Carefully selected imported accessories"},{"icon":"truck","title":"PAN India shipping"},{"icon":"banknote","title":"Cash on delivery on eligible orders"},{"icon":"info","title":"Transparent product information"},{"icon":"headset","title":"Personalised customer assistance"}]', '', '', '', '', null, 4),
('about', 'closing', 'Closing line', 'Your Car. Your Style. Your Statement.', '', '[]', 'Explore Products', '/products', '', '', null, 5),
('contact', 'intro', 'Introduction', 'Let''s Talk About Your Next Upgrade', 'Looking for the perfect accessory for your vehicle? Our team is here to assist you with product recommendations, pricing, compatibility, availability and delivery information.', '[]', '', '', '', '', null, 1);

insert into public.faqs (question, answer, sort_order) values
  ('Do you deliver across India?', 'Yes, Elite Automotive Concepts offers PAN India shipping, subject to delivery serviceability.', 1),
  ('Is cash on delivery available?', 'Yes, COD is available on eligible orders. Contact our team to confirm availability.', 2),
  ('How can I place an order?', 'Explore our product catalogue and contact our team through WhatsApp, Instagram or phone to complete your purchase.', 3),
  ('How can I check product prices?', 'Click the Contact Us button on the product page to enquire about pricing.', 4),
  ('How do I know if a product fits my car?', 'Share your car''s brand, model, variant and manufacturing year with our team to confirm compatibility.', 5),
  ('Are your products imported?', 'We specialise in the distribution of imported automotive accessories.', 6),
  ('Can I submit a product review?', 'Yes, customers can submit ratings, written reviews and photographs on individual product pages.', 7),
  ('What if a product is out of stock?', 'Contact our team to enquire about restock availability.', 8),
  ('Do products require professional installation?', 'Installation requirements vary by product. Contact our team for product-specific guidance.', 9);

insert into public.site_settings (id, footer_description) values
  (1, 'Elite Automotive Concepts is a distributor of imported automotive accessories, performance-oriented products and car styling solutions, serving automotive enthusiasts across India.');

insert into public.gallery_categories (name, slug, sort_order) values
  ('Product Demonstrations', 'product-demonstrations', 1), ('Exhaust Sound', 'exhaust-sound', 2),
  ('Installation', 'installation', 3), ('Before & After', 'before-and-after', 4), ('Customer Vehicles', 'customer-vehicles', 5);

-- ───────────── Policy templates: unpublished until the owner answers every marked point ─────────────
insert into public.policy_pages (slug, title, body) values
('shipping-policy', 'Shipping Policy', $md$## Where we deliver

Elite Automotive Concepts offers PAN India shipping, subject to delivery serviceability at your PIN code.

## Dispatch and delivery times

[OWNER TO CONFIRM: how long orders take to be dispatched, and typical delivery times by region]

## Shipping charges

[OWNER TO CONFIRM: whether shipping is free, flat-rate or calculated by weight and location]

## Cash on Delivery

COD is available on eligible orders. Contact our team to confirm availability for your order.

[OWNER TO CONFIRM: COD eligibility, order value limits, advance payment and any COD charges]

## Damaged or missing parcels

[OWNER TO CONFIRM: what the customer should do, how quickly they must report it, and whether an unboxing video is needed]

## Contact

For delivery questions, reach us through the [Contact Us](/contact) page.$md$),
('return-and-refund-policy', 'Return and Refund Policy', $md$## Return eligibility

[OWNER TO CONFIRM: whether returns are accepted, the time limit, and the condition items must be in]

## Items that cannot be returned

[OWNER TO CONFIRM: for example installed, painted, modified or custom-ordered products]

## Wrong, damaged or defective products

[OWNER TO CONFIRM: how to report the problem, the proof required and the time limit]

## Refunds

[OWNER TO CONFIRM: refund method, processing time and any deductions, including for COD orders]

## Cancellations

[OWNER TO CONFIRM: when an order can be cancelled and any charges that apply]

## Contact

To raise a return request, reach us through the [Contact Us](/contact) page.$md$),
('privacy-policy', 'Privacy Policy', $md$This policy explains what information Elite Automotive Concepts collects through this website and how it is used.

## Information you give us

- **Product reviews:** your name, email address, rating, review text, and, if you choose to add them, your car details and photographs. Your name, review, car details and photographs may be shown publicly after approval. Your email address is never shown publicly.
- **Enquiries:** when you contact us through WhatsApp, Instagram or phone, the conversation takes place on those services and is subject to their own privacy policies.

## Information collected automatically

We count visits, product views and contact button clicks so we can improve the website. This uses an anonymous code that changes every day. We do not store your IP address for this purpose.

If Google Analytics is enabled, it only runs after you accept analytics cookies.

## How we use information

We use it to publish and moderate reviews, answer enquiries, prevent spam and understand which products interest visitors.

## Who we share it with

We use service providers to host the website and store its data. [OWNER TO CONFIRM: any courier, payment, marketing or other partners who receive customer details]

## How long we keep it

[OWNER TO CONFIRM: how long reviews, enquiries and order details are kept]

## Your choices

You can ask us to correct or delete your information, or withdraw your consent, by contacting us.

[OWNER TO CONFIRM: name and contact details of the person responsible for privacy requests]$md$),
('terms-and-conditions', 'Terms and Conditions', $md$## About this website

This website is a product catalogue operated by Elite Automotive Concepts, an Indian proprietorship firm. Orders are not placed or paid for on this website. They are confirmed directly with our team.

## Product information

We aim to keep photographs, descriptions and availability accurate. Colours and finishes may look different on your screen. Please confirm price, availability and compatibility with our team before ordering.

## Compatibility and installation

Share your car's brand, model, variant and manufacturing year with our team before ordering. We recommend installation by a qualified professional.

## Road use

Rules on vehicle modifications vary. You are responsible for checking that a product and its installation comply with the laws and regulations that apply to your vehicle.

## Orders, pricing and payment

[OWNER TO CONFIRM: how orders are confirmed, accepted payment methods, and taxes or invoices]

## Warranty

[OWNER TO CONFIRM: whether any warranty applies and what it covers]

## Limitation of liability

[OWNER TO CONFIRM: wording approved by your legal adviser]

## Reviews

By submitting a review you confirm that it reflects your own experience and allow us to display it on this website. We may reject or hide reviews that are abusive, misleading or unrelated to the product.

## Governing law

[OWNER TO CONFIRM: the city and state whose courts have jurisdiction]$md$);

-- >>> 20260101000005_products.sql
-- The owner's product catalogue, written from the supplied photographs.
-- Only details visible in the photos or printed on the packaging are stated.
-- Photos ship with the website in public/catalogue and can be replaced in the admin panel.

insert into public.categories (parent_id, name, slug, description, sort_order)
select p.id, v.name, v.slug, v.description, v.sort_order from (values
  ('exterior-styling', 'Fog Lamps', 'fog-lamps', 'Explore projector fog lamps that add a modern look to the front of your car.', 5),
  ('interior-accessories', 'Gauges and Pillar Pods', 'gauges-and-pillar-pods', 'Add illuminated gauges and pillar pods for a motorsport-inspired cabin.', 3),
  ('interior-accessories', 'Seat Belt Pads', 'seat-belt-pads', 'Soft seat belt pads with racing-inspired styling.', 4)
) v(parent, name, slug, description, sort_order) join public.categories p on p.slug = v.parent;

insert into public.car_brands (name, slug) values ('Lamborghini', 'lamborghini'), ('BMW', 'bmw');
insert into public.car_models (brand_id, name, slug) select id, 'Urus', 'urus' from public.car_brands where slug = 'lamborghini';

insert into public.media (id, kind, path, widths, width, height, mime, title, alt) values
  ('00000000-0000-4000-a000-000000000101', 'image', '/catalogue/urus-body-kit-front', '{480,960,1280}', 1280, 1254, 'image/webp', 'Body Kit for Lamborghini Urus', 'Orange Lamborghini Urus fitted with the black body kit, front view'),
  ('00000000-0000-4000-a000-000000000102', 'image', '/catalogue/urus-body-kit-rear', '{480,960,1265}', 1265, 1109, 'image/webp', 'Body Kit for Lamborghini Urus', 'Orange Lamborghini Urus fitted with the black body kit, rear view'),
  ('00000000-0000-4000-a000-000000000103', 'image', '/catalogue/urus-body-kit-parts', '{480,932}', 932, 935, 'image/webp', 'Body Kit for Lamborghini Urus', 'All body kit parts laid out on the floor, including bonnet, splitter, skirts and diffuser'),
  ('00000000-0000-4000-a000-000000000104', 'image', '/catalogue/bmw-m-steering-wheel-1', '{480,960}', 960, 1120, 'image/webp', 'BMW M Style Steering Wheel, Carbon Weave', 'BMW M style steering wheel with carbon weave and tri-colour stripe, front view'),
  ('00000000-0000-4000-a000-000000000105', 'image', '/catalogue/bmw-m-steering-wheel-2', '{480,960}', 960, 960, 'image/webp', 'BMW M Style Steering Wheel, Carbon Weave', 'BMW M style steering wheel held in hand, showing perforated grips and paddles'),
  ('00000000-0000-4000-a000-000000000106', 'image', '/catalogue/akrapovic-forged-carbon-dual-tip', '{480,900}', 900, 900, 'image/webp', 'Akrapovič Dual Exhaust Tip, Forged Carbon Look', 'Akrapovič branded dual exhaust tip with forged carbon pattern sleeves'),
  ('00000000-0000-4000-a000-000000000107', 'image', '/catalogue/remote-exhaust-valve-kit', '{480,960,1208}', 1208, 1208, 'image/webp', 'Remote-Control Exhaust Valve Kit', 'Remote-control exhaust valve kit with valve, blue control box, two remotes, hose and power cable'),
  ('00000000-0000-4000-a000-000000000108', 'image', '/catalogue/splitter-set-black-red', '{480,960,1508}', 1508, 1508, 'image/webp', 'Front Splitter and Side Skirt Set, Black and Red', 'Five-piece gloss black front splitter and side skirt set with red accents'),
  ('00000000-0000-4000-a000-000000000109', 'image', '/catalogue/iphcar-m617-fog-lamps', '{480,960,1274}', 1274, 1280, 'image/webp', 'iPHCAR M617 Bi-LED Projector Fog Lamps, 3 Colours', 'iPHCAR M617 Bi-LED fog lamps with box, drivers and brackets'),
  ('00000000-0000-4000-a000-000000000110', 'image', '/catalogue/pillar-gauge-pods-1', '{480,960}', 960, 1150, 'image/webp', 'Triple Gauge A-Pillar Pod: RPM, Volt and Temperature', 'Two triple gauge A-pillar pods with illuminated dials, top view'),
  ('00000000-0000-4000-a000-000000000111', 'image', '/catalogue/pillar-gauge-pods-2', '{480,960}', 960, 960, 'image/webp', 'Triple Gauge A-Pillar Pod: RPM, Volt and Temperature', 'Triple gauge pods showing illuminated RPM dials'),
  ('00000000-0000-4000-a000-000000000112', 'image', '/catalogue/katana-gear-knob', '{480,940}', 940, 940, 'image/webp', 'Katana Gear Knob', 'Red katana gear knob in hand with black version, adapter sleeves and hex key'),
  ('00000000-0000-4000-a000-000000000113', 'image', '/catalogue/hks-dual-tip-oval', '{480,900}', 900, 900, 'image/webp', 'HKS Dual Exhaust Tip, Burnt Blue, Squared Oval', 'HKS branded dual exhaust tip with squared-oval outlets and burnt blue finish'),
  ('00000000-0000-4000-a000-000000000114', 'image', '/catalogue/hks-dual-tip-round', '{480,860}', 860, 860, 'image/webp', 'HKS Dual Exhaust Tip, Burnt Blue, Round', 'HKS branded dual exhaust tip with round outlets and burnt blue finish'),
  ('00000000-0000-4000-a000-000000000115', 'image', '/catalogue/hks-single-tip', '{480,860}', 860, 860, 'image/webp', 'HKS Single Exhaust Tip, Burnt Blue, Wide Oval', 'HKS branded single wide-oval exhaust tip with burnt blue finish'),
  ('00000000-0000-4000-a000-000000000116', 'image', '/catalogue/air-intake-kit-1', '{480,920}', 920, 920, 'image/webp', 'Air Intake Kit with Cone Filter, Red', 'Air intake kit with red pipe, black cone filter and blue hose'),
  ('00000000-0000-4000-a000-000000000117', 'image', '/catalogue/air-intake-kit-2', '{480,960,980}', 980, 980, 'image/webp', 'Air Intake Kit with Cone Filter, Red', 'Air intake kit held in hand'),
  ('00000000-0000-4000-a000-000000000118', 'image', '/catalogue/kn-air-filter-1', '{480,960,1040}', 1040, 1040, 'image/webp', 'K&N Cone Air Filter 14084-2', 'K&N branded cone air filter held next to its box'),
  ('00000000-0000-4000-a000-000000000119', 'image', '/catalogue/kn-air-filter-2', '{480,960,1110}', 1110, 1110, 'image/webp', 'K&N Cone Air Filter 14084-2', 'K&N branded cone air filter beside its box, showing the inlet'),
  ('00000000-0000-4000-a000-000000000120', 'image', '/catalogue/sparco-belt-pads', '{480,960,1052}', 1052, 1100, 'image/webp', 'Sparco Seat Belt Pads, Pair', 'Black Sparco seat belt pads with white embroidery');

-- Body Kit for Lamborghini Urus
insert into public.products (name, sku, slug, category_id, short_description, description, colour, finish, package_contents, installation_info, road_use_note, is_universal, is_featured, featured_order, is_new_arrival, status, published_at)
select 'Body Kit for Lamborghini Urus', 'EAC-01001', 'lamborghini-urus-carbon-look-body-kit', id, 'A complete exterior styling kit for the Lamborghini Urus, from bonnet and front lip to side skirts, wheel-arch trims and rear diffuser.',
  'Give the Urus a sharper, more aggressive presence from every angle. This coordinated kit replaces or adds to the key exterior panels, so the front, sides and rear follow one consistent design.

The parts carry a gloss finish with a visible carbon-style weave that contrasts strongly with the body colour, as shown on the orange car.',
  'Gloss black with visible carbon-style weave', 'Gloss', 'Parts shown in the photo:

- Bonnet with sculpted vents
- Front lip and front splitter sections
- Front bumper intake trims
- Side skirts with extensions
- Wheel-arch trims
- Mirror covers
- Rear diffuser
- Rear spoilers

Please confirm the exact list of parts with our team before ordering.',
  'Professional fitting is strongly recommended. Large panels need careful alignment.', '', false, true, 1, true, 'published', now() - interval '0 minutes'
from public.categories where slug = 'full-car-body-kits';
insert into public.product_specifications (product_id, label, value, sort_order) values
  ((select id from public.products where slug = 'lamborghini-urus-carbon-look-body-kit'), 'Kit type', 'Multi-piece exterior body kit', 1);
insert into public.product_media (product_id, media_id, sort_order, is_cover) values
  ((select id from public.products where slug = 'lamborghini-urus-carbon-look-body-kit'), '00000000-0000-4000-a000-000000000101', 1, true),
  ((select id from public.products where slug = 'lamborghini-urus-carbon-look-body-kit'), '00000000-0000-4000-a000-000000000102', 2, false),
  ((select id from public.products where slug = 'lamborghini-urus-carbon-look-body-kit'), '00000000-0000-4000-a000-000000000103', 3, false);
insert into public.product_compatibility (product_id, brand_id, model_id)
select (select id from public.products where slug = 'lamborghini-urus-carbon-look-body-kit'), brand_id, id from public.car_models where slug = 'urus';

-- BMW M Style Steering Wheel, Carbon Weave
insert into public.products (name, sku, slug, category_id, short_description, description, colour, finish, package_contents, installation_info, road_use_note, is_universal, is_featured, featured_order, is_new_arrival, status, published_at)
select 'BMW M Style Steering Wheel, Carbon Weave', 'EAC-01002', 'bmw-m-style-carbon-steering-wheel', id, 'Flat-bottom M style steering wheel with gloss carbon weave, perforated grips, shift paddles and a tri-colour centre stripe.',
  'Bring a motorsport feel to the part of your car you touch most. The gloss carbon weave runs across the top, bottom and centre spoke, while perforated grips on both sides give a secure, comfortable hold.

- Flat-bottom shape with contoured thumb rests
- Tri-colour stripe at the 12 o''clock position
- Shift paddles marked + and −
- Multifunction buttons, including M1 and M2
- Contrast stitching and silver spoke trim',
  'Black with blue and red centre stripe', 'Gloss carbon weave with perforated black grips', '',
  'The steering wheel is a safety-critical part. It must be fitted by a qualified professional who is trained to work with airbags.

Please confirm with our team whether the airbag, buttons and wiring are included, and whether they suit your car.', '', false, true, 2, true, 'published', now() - interval '1 minutes'
from public.categories where slug = 'bmw-steering-wheels';
insert into public.product_specifications (product_id, label, value, sort_order) values
  ((select id from public.products where slug = 'bmw-m-style-carbon-steering-wheel'), 'Shape', 'Flat bottom', 1),
  ((select id from public.products where slug = 'bmw-m-style-carbon-steering-wheel'), 'Shift paddles', 'Yes, as shown', 2);
insert into public.product_media (product_id, media_id, sort_order, is_cover) values
  ((select id from public.products where slug = 'bmw-m-style-carbon-steering-wheel'), '00000000-0000-4000-a000-000000000104', 1, true),
  ((select id from public.products where slug = 'bmw-m-style-carbon-steering-wheel'), '00000000-0000-4000-a000-000000000105', 2, false);

-- Akrapovič Dual Exhaust Tip, Forged Carbon Look
insert into public.products (name, sku, slug, category_id, short_description, description, colour, finish, package_contents, installation_info, road_use_note, is_universal, is_featured, featured_order, is_new_arrival, status, published_at)
select 'Akrapovič Dual Exhaust Tip, Forged Carbon Look', 'EAC-01003', 'akrapovic-dual-exhaust-tip-forged-carbon', id, 'Y-shaped dual exhaust tip with forged carbon pattern sleeves, matte black pipework and Akrapovič branding.',
  'Two round outlets wrapped in a marbled forged carbon pattern give the rear of your car an unmistakable look. The matte black Y-pipe keeps the focus on the sleeves.

- Twin round outlets
- Forged carbon pattern, so every piece looks slightly different
- Clamp-on fitting with a slotted inlet
- Akrapovič logo on each sleeve',
  'Matte black with forged carbon pattern', 'Matte black pipe, gloss sleeves', '',
  'Tell our team your exhaust pipe''s outer diameter so we can confirm the fit.', 'Exhaust modifications must comply with the noise and emission rules that apply to your vehicle. Please check before fitting.', false, true, 3, true, 'published', now() - interval '2 minutes'
from public.categories where slug = 'dual-tip-exhausts';
insert into public.product_specifications (product_id, label, value, sort_order) values
  ((select id from public.products where slug = 'akrapovic-dual-exhaust-tip-forged-carbon'), 'Outlets', '2, round', 1),
  ((select id from public.products where slug = 'akrapovic-dual-exhaust-tip-forged-carbon'), 'Fitting', 'Clamp-on', 2);
insert into public.product_media (product_id, media_id, sort_order, is_cover) values
  ((select id from public.products where slug = 'akrapovic-dual-exhaust-tip-forged-carbon'), '00000000-0000-4000-a000-000000000106', 1, true);

-- Remote-Control Exhaust Valve Kit
insert into public.products (name, sku, slug, category_id, short_description, description, colour, finish, package_contents, installation_info, road_use_note, is_universal, is_featured, featured_order, is_new_arrival, status, published_at)
select 'Remote-Control Exhaust Valve Kit', 'EAC-01004', 'remote-control-exhaust-valve-kit', id, 'Open or close your exhaust valve from a key-fob remote. Supplied with valve, control box, two remotes, hose and power cable.',
  'Choose how your car sounds. Press a button to open the valve for a fuller exhaust note, or close it for quieter driving, on compatible exhaust setups.

The valve is opened and closed by a vacuum actuator, managed by the control box and its two wireless remotes.',
  'Blue control box', '', '- Exhaust valve with vacuum actuator
- Control box with antenna
- 2 key-fob remotes with clips
- Blue vacuum hose
- Brass T-connector
- Power cable with 12 V socket plug
- Pipe bend
- Pipe reducer',
  'The valve must be welded or clamped into the exhaust pipe by a professional. Share your pipe diameter with our team to confirm the size.', 'Exhaust modifications must comply with the noise and emission rules that apply to your vehicle. Please check before fitting.', false, true, 4, false, 'published', now() - interval '3 minutes'
from public.categories where slug = 'remote-controlled-exhaust-valve-kits';
insert into public.product_specifications (product_id, label, value, sort_order) values
  ((select id from public.products where slug = 'remote-control-exhaust-valve-kit'), 'Control', 'Wireless ON/OFF remote', 1),
  ((select id from public.products where slug = 'remote-control-exhaust-valve-kit'), 'Valve operation', 'Vacuum actuator', 2);
insert into public.product_media (product_id, media_id, sort_order, is_cover) values
  ((select id from public.products where slug = 'remote-control-exhaust-valve-kit'), '00000000-0000-4000-a000-000000000107', 1, true);

-- Front Splitter and Side Skirt Set, Black and Red
insert into public.products (name, sku, slug, category_id, short_description, description, colour, finish, package_contents, installation_info, road_use_note, is_universal, is_featured, featured_order, is_new_arrival, status, published_at)
select 'Front Splitter and Side Skirt Set, Black and Red', 'EAC-01005', 'front-splitter-side-skirt-set-black-red', id, 'Five-piece styling set with a three-section front splitter and two side skirt extensions in gloss black with red accents.',
  'Lower, wider and sharper. This set adds a layered front splitter and matching side skirt extensions, so the styling flows from the front bumper along the sides of the car.

The red lower lip on the centre section and the fine red edge on the corners stand out against the gloss black finish.',
  'Gloss black with red accents', 'Gloss', '- 1 front splitter centre section with red lower lip
- 2 front splitter corner sections
- 2 side skirt extensions',
  'Ask our team about the fixing method and hardware for your bumper. Professional fitting is recommended.', '', false, true, 5, false, 'published', now() - interval '4 minutes'
from public.categories where slug = 'splitters';
insert into public.product_specifications (product_id, label, value, sort_order) values
  ((select id from public.products where slug = 'front-splitter-side-skirt-set-black-red'), 'Pieces', '5', 1);
insert into public.product_media (product_id, media_id, sort_order, is_cover) values
  ((select id from public.products where slug = 'front-splitter-side-skirt-set-black-red'), '00000000-0000-4000-a000-000000000108', 1, true);

-- iPHCAR M617 Bi-LED Projector Fog Lamps, 3 Colours
insert into public.products (name, sku, slug, category_id, short_description, description, colour, finish, package_contents, installation_info, road_use_note, is_universal, is_featured, featured_order, is_new_arrival, status, published_at)
select 'iPHCAR M617 Bi-LED Projector Fog Lamps, 3 Colours', 'EAC-01006', 'iphcar-m617-bi-led-projector-fog-lamps', id, 'Pair of 3.0-inch Bi-LED projector fog lamps with three light colours, drivers and mounting brackets.',
  'Upgrade your fog lamps with a projector lens and three selectable light colours. Each lamp has a finned heat sink and a separate driver unit.

The technical details below are taken from the manufacturer''s packaging.',
  'Black housing', '', '- 2 fog lamps with drivers
- 2 sets of mounting brackets
- Screws and washers
- Printed leaflet',
  'Electrical connection by a professional is recommended. Ask our team to confirm the bracket fit for your bumper.', 'Lamp colour, brightness and alignment must comply with the rules that apply to your vehicle.', false, true, 6, true, 'published', now() - interval '5 minutes'
from public.categories where slug = 'fog-lamps';
insert into public.product_specifications (product_id, label, value, sort_order) values
  ((select id from public.products where slug = 'iphcar-m617-bi-led-projector-fog-lamps'), 'Model', 'M617', 1),
  ((select id from public.products where slug = 'iphcar-m617-bi-led-projector-fog-lamps'), 'Lens size', '3.0 inch', 2),
  ((select id from public.products where slug = 'iphcar-m617-bi-led-projector-fog-lamps'), 'Voltage', '10–18 V', 3),
  ((select id from public.products where slug = 'iphcar-m617-bi-led-projector-fog-lamps'), 'Colour temperature', '3000K–5500K', 4),
  ((select id from public.products where slug = 'iphcar-m617-bi-led-projector-fog-lamps'), 'Water protection', 'IP67', 5);
insert into public.product_media (product_id, media_id, sort_order, is_cover) values
  ((select id from public.products where slug = 'iphcar-m617-bi-led-projector-fog-lamps'), '00000000-0000-4000-a000-000000000109', 1, true);

-- Triple Gauge A-Pillar Pod: RPM, Volt and Temperature
insert into public.products (name, sku, slug, category_id, short_description, description, colour, finish, package_contents, installation_info, road_use_note, is_universal, is_featured, featured_order, is_new_arrival, status, published_at)
select 'Triple Gauge A-Pillar Pod: RPM, Volt and Temperature', 'EAC-01007', 'triple-gauge-a-pillar-pod-rpm-volt-temperature', id, 'Gloss black A-pillar pod with three illuminated dials for engine speed, battery voltage and temperature.',
  'Keep key readings in your line of sight and give your cabin a true motorsport look. Three backlit dials sit one above the other in a gloss black pod shaped to follow the A-pillar.

- RPM dial marked 0 to 8 (x1000)
- Voltmeter marked 8 to 18 V
- Temperature dial in °C
- Red needles with blue and white markings

The photos show left-side and right-side versions. Tell our team which side you need.',
  'Gloss black pod, blue, white and red dial lighting', 'Gloss', '',
  'Requires wiring to your car''s electrical system and a temperature sensor connection. Professional fitting is recommended.', '', false, true, 7, false, 'published', now() - interval '6 minutes'
from public.categories where slug = 'gauges-and-pillar-pods';
insert into public.product_specifications (product_id, label, value, sort_order) values
  ((select id from public.products where slug = 'triple-gauge-a-pillar-pod-rpm-volt-temperature'), 'Dials', '3: RPM, volt, temperature', 1),
  ((select id from public.products where slug = 'triple-gauge-a-pillar-pod-rpm-volt-temperature'), 'RPM range', '0–8 (x1000)', 2),
  ((select id from public.products where slug = 'triple-gauge-a-pillar-pod-rpm-volt-temperature'), 'Voltmeter range', '8–18 V', 3);
insert into public.product_media (product_id, media_id, sort_order, is_cover) values
  ((select id from public.products where slug = 'triple-gauge-a-pillar-pod-rpm-volt-temperature'), '00000000-0000-4000-a000-000000000110', 1, true),
  ((select id from public.products where slug = 'triple-gauge-a-pillar-pod-rpm-volt-temperature'), '00000000-0000-4000-a000-000000000111', 2, false);

-- Katana Gear Knob
insert into public.products (name, sku, slug, category_id, short_description, description, colour, finish, package_contents, installation_info, road_use_note, is_universal, is_featured, featured_order, is_new_arrival, status, published_at)
select 'Katana Gear Knob', 'EAC-01008', 'katana-gear-knob', id, 'Samurai sword handle gear knob with woven wrap and ornate gold-tone guard. Available in red or black.',
  'A conversation starter in any cabin. The handle follows the look of a traditional katana, with a criss-cross woven wrap, decorative inlays and a detailed gold-tone guard above a polished metal base.

Choose red wrap with black diamonds, or black wrap with red diamonds. Tell our team which colour you would like.',
  'Red or black wrap with gold-tone guard', '', '- 1 katana gear knob
- Adapter sleeves
- Grub screws
- Hex key',
  'Slides over the gear lever with the matching adapter sleeve and is locked with grub screws. Ask our team to confirm the fit for your gear lever.', '', false, true, 8, false, 'published', now() - interval '7 minutes'
from public.categories where slug = 'gear-knobs';
insert into public.product_media (product_id, media_id, sort_order, is_cover) values
  ((select id from public.products where slug = 'katana-gear-knob'), '00000000-0000-4000-a000-000000000112', 1, true);

-- HKS Dual Exhaust Tip, Burnt Blue, Squared Oval
insert into public.products (name, sku, slug, category_id, short_description, description, colour, finish, package_contents, installation_info, road_use_note, is_universal, is_featured, featured_order, is_new_arrival, status, published_at)
select 'HKS Dual Exhaust Tip, Burnt Blue, Squared Oval', 'EAC-01009', 'hks-dual-exhaust-tip-burnt-blue-oval', id, 'Dual exhaust tip with squared-oval outlets, a burnt blue colour fade and HKS branding.',
  'Blue, violet and gold tones fade into polished metal for the heat-treated look popular on tuned cars. Two wide squared-oval outlets give the rear bumper a fuller appearance.

- Twin squared-oval outlets on a Y-pipe
- Engraved HKS branding
- Bolt-on fitting',
  'Burnt blue fading to polished silver', 'Polished', '',
  'Tell our team your exhaust pipe''s outer diameter so we can confirm the fit.', 'Exhaust modifications must comply with the noise and emission rules that apply to your vehicle. Please check before fitting.', false, false, 0, false, 'published', now() - interval '8 minutes'
from public.categories where slug = 'dual-tip-exhausts';
insert into public.product_specifications (product_id, label, value, sort_order) values
  ((select id from public.products where slug = 'hks-dual-exhaust-tip-burnt-blue-oval'), 'Outlets', '2, squared oval', 1),
  ((select id from public.products where slug = 'hks-dual-exhaust-tip-burnt-blue-oval'), 'Fitting', 'Bolt-on', 2);
insert into public.product_media (product_id, media_id, sort_order, is_cover) values
  ((select id from public.products where slug = 'hks-dual-exhaust-tip-burnt-blue-oval'), '00000000-0000-4000-a000-000000000113', 1, true);

-- HKS Dual Exhaust Tip, Burnt Blue, Round
insert into public.products (name, sku, slug, category_id, short_description, description, colour, finish, package_contents, installation_info, road_use_note, is_universal, is_featured, featured_order, is_new_arrival, status, published_at)
select 'HKS Dual Exhaust Tip, Burnt Blue, Round', 'EAC-01010', 'hks-dual-exhaust-tip-burnt-blue-round', id, 'Dual exhaust tip with round outlets, a burnt blue colour fade and HKS branding.',
  'A classic twin round outlet with a vivid burnt blue finish. The colour shifts from deep blue through violet and gold into polished metal as the light changes.

- Twin round outlets on a curved Y-pipe
- Engraved HKS branding
- Screw-fixed inlet',
  'Burnt blue fading to polished silver', 'Polished', '',
  'Tell our team your exhaust pipe''s outer diameter so we can confirm the fit.', 'Exhaust modifications must comply with the noise and emission rules that apply to your vehicle. Please check before fitting.', false, false, 0, false, 'published', now() - interval '9 minutes'
from public.categories where slug = 'dual-tip-exhausts';
insert into public.product_specifications (product_id, label, value, sort_order) values
  ((select id from public.products where slug = 'hks-dual-exhaust-tip-burnt-blue-round'), 'Outlets', '2, round', 1),
  ((select id from public.products where slug = 'hks-dual-exhaust-tip-burnt-blue-round'), 'Fitting', 'Screw-fixed', 2);
insert into public.product_media (product_id, media_id, sort_order, is_cover) values
  ((select id from public.products where slug = 'hks-dual-exhaust-tip-burnt-blue-round'), '00000000-0000-4000-a000-000000000114', 1, true);

-- HKS Single Exhaust Tip, Burnt Blue, Wide Oval
insert into public.products (name, sku, slug, category_id, short_description, description, colour, finish, package_contents, installation_info, road_use_note, is_universal, is_featured, featured_order, is_new_arrival, status, published_at)
select 'HKS Single Exhaust Tip, Burnt Blue, Wide Oval', 'EAC-01011', 'hks-single-exhaust-tip-burnt-blue-oval', id, 'Wide oval single exhaust tip with a burnt blue colour fade and HKS branding.',
  'One wide outlet, one bold statement. The body flares out to a large oval opening, finished in a burnt blue fade that runs from polished metal through gold and violet to deep blue.

- Wide oval outlet
- Engraved HKS branding
- Screw-fixed inlet',
  'Burnt blue fading to polished silver', 'Polished', '',
  'Tell our team your exhaust pipe''s outer diameter so we can confirm the fit.', 'Exhaust modifications must comply with the noise and emission rules that apply to your vehicle. Please check before fitting.', false, false, 0, false, 'published', now() - interval '10 minutes'
from public.categories where slug = 'single-tip-exhausts';
insert into public.product_specifications (product_id, label, value, sort_order) values
  ((select id from public.products where slug = 'hks-single-exhaust-tip-burnt-blue-oval'), 'Outlets', '1, wide oval', 1),
  ((select id from public.products where slug = 'hks-single-exhaust-tip-burnt-blue-oval'), 'Fitting', 'Screw-fixed', 2);
insert into public.product_media (product_id, media_id, sort_order, is_cover) values
  ((select id from public.products where slug = 'hks-single-exhaust-tip-burnt-blue-oval'), '00000000-0000-4000-a000-000000000115', 1, true);

-- Air Intake Kit with Cone Filter, Red
insert into public.products (name, sku, slug, category_id, short_description, description, colour, finish, package_contents, installation_info, road_use_note, is_universal, is_featured, featured_order, is_new_arrival, status, published_at)
select 'Air Intake Kit with Cone Filter, Red', 'EAC-01012', 'air-intake-kit-with-cone-filter-red', id, 'Air intake kit with a red metallic pipe, black cone filter, coupler, breather hose and clamps.',
  'Add colour and character to your engine bay. A curved metallic red pipe connects to a pleated black cone filter, finished with a red coupler and a bright blue breather hose.',
  'Red pipe, black filter, blue hose', '', '- Curved intake pipe
- Cone air filter
- Red coupler
- Blue breather hose
- Hose clamps',
  'Engine bay layouts differ. Share your car''s model and engine with our team to confirm the fit. Professional fitting is recommended.', 'Intake modifications must comply with the noise and emission rules that apply to your vehicle.', false, false, 0, false, 'published', now() - interval '11 minutes'
from public.categories where slug = 'air-filters';
insert into public.product_media (product_id, media_id, sort_order, is_cover) values
  ((select id from public.products where slug = 'air-intake-kit-with-cone-filter-red'), '00000000-0000-4000-a000-000000000116', 1, true),
  ((select id from public.products where slug = 'air-intake-kit-with-cone-filter-red'), '00000000-0000-4000-a000-000000000117', 2, false);

-- K&N Cone Air Filter 14084-2
insert into public.products (name, sku, slug, category_id, short_description, description, colour, finish, package_contents, installation_info, road_use_note, is_universal, is_featured, featured_order, is_new_arrival, status, published_at)
select 'K&N Cone Air Filter 14084-2', 'EAC-01013', 'kn-cone-air-filter-14084-2', id, 'Black cone air filter with K&N branding, supplied in its box. Marked washable and reusable on the packaging.',
  'A pleated cone filter with a wide flanged base and moulded rubber top, for compatible intake setups.

The packaging describes the filter as washable and reusable.',
  'Black', '', '',
  'Tell our team your intake pipe diameter so we can confirm the fit.', '', false, false, 0, false, 'published', now() - interval '12 minutes'
from public.categories where slug = 'air-filters';
insert into public.product_specifications (product_id, label, value, sort_order) values
  ((select id from public.products where slug = 'kn-cone-air-filter-14084-2'), 'Number on box', '14084-2', 1),
  ((select id from public.products where slug = 'kn-cone-air-filter-14084-2'), 'Shape', 'Cone', 2);
insert into public.product_media (product_id, media_id, sort_order, is_cover) values
  ((select id from public.products where slug = 'kn-cone-air-filter-14084-2'), '00000000-0000-4000-a000-000000000118', 1, true),
  ((select id from public.products where slug = 'kn-cone-air-filter-14084-2'), '00000000-0000-4000-a000-000000000119', 2, false);

-- Sparco Seat Belt Pads, Pair
insert into public.products (name, sku, slug, category_id, short_description, description, colour, finish, package_contents, installation_info, road_use_note, is_universal, is_featured, featured_order, is_new_arrival, status, published_at)
select 'Sparco Seat Belt Pads, Pair', 'EAC-01014', 'sparco-seat-belt-pads', id, 'Pair of soft black seat belt pads with embroidered Sparco branding.',
  'Soft padding between you and the seat belt, with a racing-inspired look. Each pad has the Sparco name embroidered in white.',
  'Black with white embroidery', '', '- 2 seat belt pads',
  'Wraps around the shoulder section of the belt. Make sure the belt still moves freely and lies flat after fitting.', '', true, false, 0, false, 'published', now() - interval '13 minutes'
from public.categories where slug = 'seat-belt-pads';
insert into public.product_media (product_id, media_id, sort_order, is_cover) values
  ((select id from public.products where slug = 'sparco-seat-belt-pads'), '00000000-0000-4000-a000-000000000120', 1, true);

select setval('public.product_sku_seq', 1014);

insert into public.gallery_items (category_id, media_id, title, description, sort_order)
select c.id, v.media::uuid, v.title, v.description, v.ord from (values
  ('00000000-0000-4000-a000-000000000101', 'Lamborghini Urus body kit, front', 'Bonnet, front splitter and intake trims in gloss black.', 1),
  ('00000000-0000-4000-a000-000000000102', 'Lamborghini Urus body kit, rear', 'Rear diffuser, spoilers and wheel-arch trims.', 2),
  ('00000000-0000-4000-a000-000000000105', 'BMW M style steering wheel', 'Carbon weave, perforated grips and shift paddles.', 3),
  ('00000000-0000-4000-a000-000000000110', 'Triple gauge A-pillar pods', 'RPM, volt and temperature dials, lit up.', 4),
  ('00000000-0000-4000-a000-000000000114', 'Burnt blue dual exhaust tip', 'The colour shifts from blue to gold in the light.', 5),
  ('00000000-0000-4000-a000-000000000106', 'Forged carbon look dual tip', 'Every sleeve has its own pattern.', 6)
) v(media, title, description, ord) cross join (select id from public.gallery_categories where slug = 'product-demonstrations') c;

-- >>> 20261224000001_homepage_redesign.sql
-- Homepage redesign: new pictures, new sections and shorter words.
-- Text is only replaced where it is still the original, so anything changed in the admin panel is kept.
-- Safe to run more than once.

insert into public.media (id, kind, path, widths, width, height, mime, title, alt) values
  ('00000000-0000-4000-a000-000000000121', 'image', '/catalogue/urus-hero', '{960,1600,2560}', 2560, 1440, 'image/webp', 'Homepage hero: Urus body kit', 'Orange Lamborghini Urus fitted with the black body kit'),
  ('00000000-0000-4000-a000-000000000122', 'image', '/catalogue/urus-rear-dark', '{480,960,1265}', 1265, 1109, 'image/webp', 'Urus body kit, rear, dark surroundings', 'Orange Lamborghini Urus fitted with the black body kit, rear view')
on conflict (id) do nothing;

-- Real photographs replace the 3D pictures.
update public.page_sections set media_id = '00000000-0000-4000-a000-000000000121' where page = 'home' and key = 'hero' and media_id = '00000000-0000-4000-a000-000000000001';
update public.categories c set media_id = n.new::uuid from (values
  ('00000000-0000-4000-a000-000000000002', '00000000-0000-4000-a000-000000000122'),
  ('00000000-0000-4000-a000-000000000003', '00000000-0000-4000-a000-000000000114'),
  ('00000000-0000-4000-a000-000000000004', '00000000-0000-4000-a000-000000000111'),
  ('00000000-0000-4000-a000-000000000005', '00000000-0000-4000-a000-000000000108')) n(old, new) where c.media_id = n.old::uuid;

-- New sections.
insert into public.page_sections (page, key, label, heading, body, cta_label, cta_href, media_id) values
  ('home', 'spotlight', 'Product spotlight (your first featured product)', '', '', '', '', null),
  ('home', 'transform', 'Before and after', 'Same Car. New Character.', 'Drag across the photo to see the difference.', '', '', null),
  ('home', 'sound', 'Exhaust sound and videos', 'Sound. Style. Character.', '', '', '', '00000000-0000-4000-a000-000000000113'),
  ('home', 'arrivals', 'New arrivals', 'Just Landed.', '', 'All New Arrivals', '/new-arrivals', null)
on conflict (page, key) do nothing;

-- Shorter words.
update public.page_sections set body = 'Imported automotive accessories. Distinctive styling. Performance-inspired upgrades.' where page = 'home' and key = 'hero' and body like 'Transform your driving experience%';
update public.page_sections set cta_label = 'Explore the Collection' where page = 'home' and key = 'hero' and cta_label = 'Explore Products';
update public.page_sections s set heading = n.heading, body = n.body from (values
  ('collection', 'Upgrade Your Ride', 'The Upgrade Starts Here.', ''),
  ('featured', 'Discover Our Featured Products', 'Parts With Presence.', ''),
  ('finder', 'Find the Perfect Upgrade for Your Car', 'Find Your Fit.', ''),
  ('gallery', 'See the Upgrade. Experience the Difference.', 'Built by Enthusiasts.', ''),
  ('reviews', 'What Our Customers Say', 'Built on Trust.', ''),
  ('contact', 'Ready to Redefine Your Ride?', 'Let''s Build Your Next Upgrade.', 'Tell us your car and what you have in mind.')
) n(key, old, heading, body) where s.page = 'home' and s.key = n.key and s.heading = n.old;

-- The owner's own Google rating, as shown on Google on 24 December 2026. Update it under Homepage, Customer reviews.
update public.page_sections set items = '[{"title":"5.0","text":"63 reviews on Google, December 2026"}]', cta_label = 'Read Them on Google', cta_href = 'https://maps.app.goo.gl/6kz9Uz4sz17JQvLS8' where page = 'home' and key = 'reviews' and items = '[]' and cta_href = '';

-- Names and order in the admin panel follow the page.
update public.page_sections s set sort_order = n.pos, label = n.label from (values
  ('announcement', 1, 'Announcement bar (every page except the homepage)'), ('hero', 2, 'Hero banner'), ('trust', 3, 'Trust strip'), ('collection', 4, 'Categories'),
  ('spotlight', 5, 'Product spotlight (your first featured product)'), ('featured', 6, 'Featured products'), ('transform', 7, 'Before and after'), ('sound', 8, 'Exhaust sound and videos'),
  ('finder', 9, 'Find accessories for your car'), ('gallery', 10, 'Customer builds'), ('arrivals', 11, 'New arrivals'), ('reviews', 12, 'Customer reviews'), ('contact', 13, 'Contact call-to-action'), ('why', 14, 'Why choose us (not used in this design)')
) n(key, pos, label) where s.page = 'home' and s.key = n.key;

-- >>> 20261224000002_google_reviews_video.sql
-- The owner's screen recording of their Google reviews, shown under Customer reviews on the homepage.
-- Safe to run more than once; a video chosen later in the admin panel is kept.
insert into public.media (id, kind, path, width, height, size_bytes, mime, poster_path, title) values
  ('00000000-0000-4000-a000-000000000123', 'video', '/video/google-reviews.mp4', 1100, 800, 2645844, 'video/mp4', '/video/google-reviews.webp', 'Our reviews on Google')
on conflict (id) do nothing;
update public.page_sections set media_id = '00000000-0000-4000-a000-000000000123' where page = 'home' and key = 'reviews' and media_id is null;
