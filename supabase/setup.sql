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

-- >>> 20261224000003_catalogue.sql
-- Products from the owner's Google Drive catalogue (December 2026).
-- Names and photos come from the catalogue. No prices, stock numbers or measurements are invented.

insert into public.categories (parent_id, name, slug, description, sort_order)
select p.id, v.name, v.slug, v.description, v.sort_order from (values
  ('exterior-styling', 'Side Skirts', 'side-skirts', 'Side skirts that give your car a lower, sharper line.', 6),
  ('exterior-styling', 'Rear Diffusers', 'rear-diffusers', 'Finned rear diffusers for a motorsport-inspired rear.', 7),
  ('exterior-styling', 'Headlights and Tail Lights', 'headlights-and-tail-lights', 'Headlamps and tail lamps with modern light designs.', 8),
  ('exterior-styling', 'Carbon Fibre Bonnets', 'bonnets', 'Vented carbon fibre bonnets with a visible weave.', 9),
  ('exterior-styling', 'Mirror Caps, Grilles and Trims', 'exterior-trims', 'Mirror caps, grilles, louvres, logos and other finishing details.', 10),
  ('interior-accessories', 'Steering Wheels', 'steering-wheels', 'Carbon fibre and carbon-look steering wheels for popular cars.', 5),
  ('interior-accessories', 'Interior Trims', 'interior-trims', 'Small details that finish your cabin.', 6),
  ('exhaust-and-performance', 'Valvetronic Exhaust Systems', 'valvetronic-exhaust-systems', 'Mufflers with a remote-controlled valve, so you choose the sound.', 6)
) v(parent, name, slug, description, sort_order) join public.categories p on p.slug = v.parent
on conflict (slug) do nothing;

insert into public.car_brands (name, slug) values ('Maruti Suzuki', 'maruti-suzuki'), ('Volkswagen', 'volkswagen'), ('Skoda', 'skoda'), ('Honda', 'honda'), ('Ford', 'ford'), ('Mahindra', 'mahindra'), ('Toyota', 'toyota')
on conflict do nothing;
insert into public.car_models (brand_id, name, slug)
select b.id, v.name, v.slug from (values ('maruti-suzuki', 'Swift', 'swift'), ('maruti-suzuki', 'Baleno', 'baleno'), ('maruti-suzuki', 'Fronx', 'fronx'), ('volkswagen', 'Polo', 'polo'), ('volkswagen', 'Virtus', 'virtus'), ('skoda', 'Slavia', 'slavia'), ('honda', 'Civic', 'civic'), ('ford', 'Endeavour', 'endeavour'), ('mahindra', 'Thar', 'thar')) v(brand, name, slug)
join public.car_brands b on b.slug = v.brand
on conflict do nothing;

insert into public.media (id, kind, path, widths, width, height, mime, title, alt) values
  ('00000000-0000-4000-a000-000000200000', 'image', '/catalogue/c/0', '{480,600}', 600, 768, 'image/webp', 'Universal Side Skirts, 240 cm, Black and Red', 'Universal Side Skirts, 240 cm, Black and Red, photo 2'),
  ('00000000-0000-4000-a000-000000200001', 'image', '/catalogue/c/1', '{480,584}', 584, 589, 'image/webp', 'Universal Side Skirts, 240 cm, Black and Red', 'Universal Side Skirts, 240 cm, Black and Red'),
  ('00000000-0000-4000-a000-000000200002', 'image', '/catalogue/c/2', '{480,720}', 720, 776, 'image/webp', 'Gloss Black Splitter Set of 5', 'Gloss Black Splitter Set of 5, photo 2'),
  ('00000000-0000-4000-a000-000000200003', 'image', '/catalogue/c/3', '{480,960,1400}', 1400, 1399, 'image/webp', 'Fish Cut Rear Bumper Skirts, Pair', 'Fish Cut Rear Bumper Skirts, Pair'),
  ('00000000-0000-4000-a000-000000200004', 'image', '/catalogue/c/4', '{480,960,1200}', 1200, 1600, 'image/webp', 'Fish Cut Rear Bumper Skirts, Pair', 'Fish Cut Rear Bumper Skirts, Pair, photo 2'),
  ('00000000-0000-4000-a000-000000200005', 'image', '/catalogue/c/5', '{480,960,1400}', 1400, 1547, 'image/webp', 'Rear Bumper Canards, Pair', 'Rear Bumper Canards, Pair, photo 2'),
  ('00000000-0000-4000-a000-000000200006', 'image', '/catalogue/c/6', '{480,960,1400}', 1400, 1400, 'image/webp', 'Rear Bumper Canards, Pair', 'Rear Bumper Canards, Pair'),
  ('00000000-0000-4000-a000-000000200007', 'image', '/catalogue/c/7', '{480,960,1400}', 1400, 1050, 'image/webp', 'Universal Side Skirts, Gloss Black', 'Universal Side Skirts, Gloss Black'),
  ('00000000-0000-4000-a000-000000200008', 'image', '/catalogue/c/8', '{480,960,1400}', 1400, 1418, 'image/webp', 'Carbon-Look Splitter Set of 5', 'Carbon-Look Splitter Set of 5'),
  ('00000000-0000-4000-a000-000000200009', 'image', '/catalogue/c/9', '{480,640}', 640, 1138, 'image/webp', 'Front Rocket Splitter, Gloss Black', 'Front Rocket Splitter, Gloss Black, photo 2'),
  ('00000000-0000-4000-a000-000000200010', 'image', '/catalogue/c/10', '{480,960,1400}', 1400, 1400, 'image/webp', 'Front Rocket Splitter, Gloss Black', 'Front Rocket Splitter, Gloss Black'),
  ('00000000-0000-4000-a000-000000200011', 'image', '/catalogue/c/11', '{480,960,1400}', 1400, 1468, 'image/webp', 'Gloss Black Splitter Set of 5', 'Gloss Black Splitter Set of 5'),
  ('00000000-0000-4000-a000-000000200012', 'image', '/catalogue/c/12', '{480,960,1400}', 1400, 1399, 'image/webp', 'Gloss Black Splitter Set of 5 with Red Edge', 'Gloss Black Splitter Set of 5 with Red Edge'),
  ('00000000-0000-4000-a000-000000200013', 'image', '/catalogue/c/13', '{480,720}', 720, 916, 'image/webp', 'Front Splitter and Side Skirt Set', 'Front Splitter and Side Skirt Set, photo 3'),
  ('00000000-0000-4000-a000-000000200014', 'image', '/catalogue/c/14', '{480,960,989}', 989, 1600, 'image/webp', 'Front Splitter and Side Skirt Set', 'Front Splitter and Side Skirt Set, photo 2'),
  ('00000000-0000-4000-a000-000000200015', 'image', '/catalogue/c/15', '{480,720}', 720, 958, 'image/webp', 'Front Splitter and Side Skirt Set', 'Front Splitter and Side Skirt Set, photo 4'),
  ('00000000-0000-4000-a000-000000200017', 'image', '/catalogue/c/17', '{480,900}', 900, 1600, 'image/webp', 'Universal 6 Fin Rear Diffuser, Small', 'Universal 6 Fin Rear Diffuser, Small'),
  ('00000000-0000-4000-a000-000000200018', 'image', '/catalogue/c/18', '{480,960,1200}', 1200, 1600, 'image/webp', 'Universal 7 Fin Rear Diffuser', 'Universal 7 Fin Rear Diffuser'),
  ('00000000-0000-4000-a000-000000200019', 'image', '/catalogue/c/19', '{480,960,1267}', 1267, 1280, 'image/webp', 'Sedan GT Wing Spoiler', 'Sedan GT Wing Spoiler, photo 2'),
  ('00000000-0000-4000-a000-000000200020', 'image', '/catalogue/c/20', '{480,768}', 768, 1024, 'image/webp', 'Sedan GT Wing Spoiler', 'Sedan GT Wing Spoiler'),
  ('00000000-0000-4000-a000-000000200021', 'image', '/catalogue/c/21', '{480,960,1200}', 1200, 1600, 'image/webp', 'Hatchback Roof Spoiler for Baleno and Fronx', 'Hatchback Roof Spoiler for Baleno and Fronx, photo 3'),
  ('00000000-0000-4000-a000-000000200022', 'image', '/catalogue/c/22', '{480,960,1271}', 1271, 1280, 'image/webp', 'Hatchback Roof Spoiler for Baleno and Fronx', 'Hatchback Roof Spoiler for Baleno and Fronx, photo 2'),
  ('00000000-0000-4000-a000-000000200024', 'image', '/catalogue/c/24', '{480,768}', 768, 768, 'image/webp', 'Hatchback Roof Spoiler for Baleno and Fronx', 'Hatchback Roof Spoiler for Baleno and Fronx'),
  ('00000000-0000-4000-a000-000000200026', 'image', '/catalogue/c/26', '{480,960,1200}', 1200, 1600, 'image/webp', 'Mammoth Big Wing Spoiler', 'Mammoth Big Wing Spoiler'),
  ('00000000-0000-4000-a000-000000200027', 'image', '/catalogue/c/27', '{480,960,1200}', 1200, 1600, 'image/webp', 'Mammoth Big Wing Spoiler', 'Mammoth Big Wing Spoiler, photo 2'),
  ('00000000-0000-4000-a000-000000200028', 'image', '/catalogue/c/28', '{480,720}', 720, 1280, 'image/webp', 'Mammoth Big Wing Spoiler', 'Mammoth Big Wing Spoiler, photo 3'),
  ('00000000-0000-4000-a000-000000200031', 'image', '/catalogue/c/31', '{480,960,1200}', 1200, 1600, 'image/webp', 'Universal Sleek Hatchback Spoiler', 'Universal Sleek Hatchback Spoiler'),
  ('00000000-0000-4000-a000-000000200035', 'image', '/catalogue/c/35', '{480,960,1375}', 1375, 1600, 'image/webp', 'V Cut Sedan Spoiler', 'V Cut Sedan Spoiler, photo 2'),
  ('00000000-0000-4000-a000-000000200037', 'image', '/catalogue/c/37', '{480,960,1312}', 1312, 1600, 'image/webp', 'V Cut Sedan Spoiler', 'V Cut Sedan Spoiler'),
  ('00000000-0000-4000-a000-000000200038', 'image', '/catalogue/c/38', '{480,960,1280}', 1280, 472, 'image/webp', 'V Cut Sedan Spoiler', 'V Cut Sedan Spoiler, photo 3'),
  ('00000000-0000-4000-a000-000000200040', 'image', '/catalogue/c/40', '{480,960,1351}', 1351, 1600, 'image/webp', 'Carbon Fibre Steering Wheel for Ford Endeavour', 'Carbon Fibre Steering Wheel for Ford Endeavour'),
  ('00000000-0000-4000-a000-000000200041', 'image', '/catalogue/c/41', '{480,960,1200}', 1200, 1600, 'image/webp', 'Carbon Fibre Steering Wheel for Mahindra Thar', 'Carbon Fibre Steering Wheel for Mahindra Thar'),
  ('00000000-0000-4000-a000-000000200042', 'image', '/catalogue/c/42', '{480,960,1080}', 1080, 1350, 'image/webp', 'Carbon-Look Steering Wheel for Suzuki Swift', 'Carbon-Look Steering Wheel for Suzuki Swift'),
  ('00000000-0000-4000-a000-000000200043', 'image', '/catalogue/c/43', '{480,960,1080}', 1080, 814, 'image/webp', 'Carbon Fibre Steering Wheel with RPM Shift Lights for Suzuki Swift', 'Carbon Fibre Steering Wheel with RPM Shift Lights for Suzuki Swift, photo 2'),
  ('00000000-0000-4000-a000-000000200044', 'image', '/catalogue/c/44', '{480,960,1080}', 1080, 810, 'image/webp', 'Carbon Fibre Steering Wheel with RPM Shift Lights for Suzuki Swift', 'Carbon Fibre Steering Wheel with RPM Shift Lights for Suzuki Swift'),
  ('00000000-0000-4000-a000-000000200045', 'image', '/catalogue/c/45', '{480,494}', 494, 494, 'image/webp', 'Carbon Fibre Steering Wheel for Suzuki Swift', 'Carbon Fibre Steering Wheel for Suzuki Swift'),
  ('00000000-0000-4000-a000-000000200046', 'image', '/catalogue/c/46', '{480,960,1400}', 1400, 1536, 'image/webp', 'Carbon-Look Steering Wheel for Toyota, LC300 GR Style', 'Carbon-Look Steering Wheel for Toyota, LC300 GR Style'),
  ('00000000-0000-4000-a000-000000200047', 'image', '/catalogue/c/47', '{480,960,1400}', 1400, 1525, 'image/webp', 'Carbon-Look Steering Wheel for Toyota, LC250 Style', 'Carbon-Look Steering Wheel for Toyota, LC250 Style'),
  ('00000000-0000-4000-a000-000000200048', 'image', '/catalogue/c/48', '{480,960,1200}', 1200, 1600, 'image/webp', 'Carbon-Look Steering Wheel for Toyota, LC300 GR Style', 'Carbon-Look Steering Wheel for Toyota, LC300 GR Style, photo 2'),
  ('00000000-0000-4000-a000-000000200049', 'image', '/catalogue/c/49', '{480,554}', 554, 554, 'image/webp', 'Carbon Fibre Steering Wheel for Toyota, LC300 GR Style', 'Carbon Fibre Steering Wheel for Toyota, LC300 GR Style'),
  ('00000000-0000-4000-a000-000000200050', 'image', '/catalogue/c/50', '{480,960,1393}', 1393, 1600, 'image/webp', 'Carbon-Look Steering Wheel for Volkswagen Polo', 'Carbon-Look Steering Wheel for Volkswagen Polo'),
  ('00000000-0000-4000-a000-000000200051', 'image', '/catalogue/c/51', '{480,960,1400}', 1400, 1433, 'image/webp', 'Carbon Fibre Steering Wheel for Volkswagen Polo', 'Carbon Fibre Steering Wheel for Volkswagen Polo'),
  ('00000000-0000-4000-a000-000000200052', 'image', '/catalogue/c/52', '{480,960,1300}', 1300, 1600, 'image/webp', 'Carbon Fibre Steering Wheel with RPM Shift Lights for Volkswagen Polo', 'Carbon Fibre Steering Wheel with RPM Shift Lights for Volkswagen Polo'),
  ('00000000-0000-4000-a000-000000200053', 'image', '/catalogue/c/53', '{480,960,1080}', 1080, 1080, 'image/webp', 'Carbon Fibre Steering Wheel for Volkswagen Virtus', 'Carbon Fibre Steering Wheel for Volkswagen Virtus, photo 2'),
  ('00000000-0000-4000-a000-000000200054', 'image', '/catalogue/c/54', '{480,960,1400}', 1400, 1342, 'image/webp', 'Carbon Fibre Steering Wheel for Volkswagen Virtus', 'Carbon Fibre Steering Wheel for Volkswagen Virtus'),
  ('00000000-0000-4000-a000-000000200055', 'image', '/catalogue/c/55', '{480,960,1400}', 1400, 1381, 'image/webp', 'Mugen Style Wide Body Kit for Honda Civic 2020', 'Mugen Style Wide Body Kit for Honda Civic 2020'),
  ('00000000-0000-4000-a000-000000200060', 'image', '/catalogue/c/60', '{480,960,1200}', 1200, 1600, 'image/webp', 'LED Style Headlights for Honda Civic 2010', 'LED Style Headlights for Honda Civic 2010'),
  ('00000000-0000-4000-a000-000000200061', 'image', '/catalogue/c/61', '{480,960,1024}', 1024, 717, 'image/webp', 'Mugen RR Style Body Kit for Honda Civic 2010', 'Mugen RR Style Body Kit for Honda Civic 2010, photo 2'),
  ('00000000-0000-4000-a000-000000200062', 'image', '/catalogue/c/62', '{480,960,1024}', 1024, 722, 'image/webp', 'Mugen RR Style Body Kit for Honda Civic 2010', 'Mugen RR Style Body Kit for Honda Civic 2010, photo 3'),
  ('00000000-0000-4000-a000-000000200065', 'image', '/catalogue/c/65', '{480,960,1280}', 1280, 1051, 'image/webp', 'Mugen RR Style Body Kit for Honda Civic 2010', 'Mugen RR Style Body Kit for Honda Civic 2010'),
  ('00000000-0000-4000-a000-000000200066', 'image', '/catalogue/c/66', '{480,960,1400}', 1400, 1294, 'image/webp', 'LED Style Tail Lights for Honda Civic 2010', 'LED Style Tail Lights for Honda Civic 2010'),
  ('00000000-0000-4000-a000-000000200072', 'image', '/catalogue/c/72', '{480,960,1276}', 1276, 1276, 'image/webp', 'C Style Tail Lamps for Suzuki Swift', 'C Style Tail Lamps for Suzuki Swift'),
  ('00000000-0000-4000-a000-000000200073', 'image', '/catalogue/c/73', '{480,960,1400}', 1400, 1399, 'image/webp', 'Batman Style Roof Spoiler for Suzuki Swift', 'Batman Style Roof Spoiler for Suzuki Swift'),
  ('00000000-0000-4000-a000-000000200075', 'image', '/catalogue/c/75', '{480,960,1400}', 1400, 1379, 'image/webp', 'Mercedes Style Tail Lamps for Suzuki Swift', 'Mercedes Style Tail Lamps for Suzuki Swift'),
  ('00000000-0000-4000-a000-000000200079', 'image', '/catalogue/c/79', '{480,960,1000}', 1000, 1500, 'image/webp', 'Carbon Fibre Bonnet for Suzuki Swift', 'Carbon Fibre Bonnet for Suzuki Swift, photo 2'),
  ('00000000-0000-4000-a000-000000200080', 'image', '/catalogue/c/80', '{480,960,1000}', 1000, 1500, 'image/webp', 'Carbon Fibre Bonnet for Suzuki Swift', 'Carbon Fibre Bonnet for Suzuki Swift, photo 3'),
  ('00000000-0000-4000-a000-000000200081', 'image', '/catalogue/c/81', '{480,960,1000}', 1000, 1500, 'image/webp', 'Carbon Fibre Bonnet for Suzuki Swift', 'Carbon Fibre Bonnet for Suzuki Swift, photo 4'),
  ('00000000-0000-4000-a000-000000200082', 'image', '/catalogue/c/82', '{480,960,1000}', 1000, 1500, 'image/webp', 'Carbon Fibre Bonnet for Suzuki Swift', 'Carbon Fibre Bonnet for Suzuki Swift'),
  ('00000000-0000-4000-a000-000000200088', 'image', '/catalogue/c/88', '{480,495}', 495, 619, 'image/webp', 'RS Style Body Kit for Suzuki Swift', 'RS Style Body Kit for Suzuki Swift'),
  ('00000000-0000-4000-a000-000000200089', 'image', '/catalogue/c/89', '{480,960,1400}', 1400, 1400, 'image/webp', 'RS Style Grille for Suzuki Swift', 'RS Style Grille for Suzuki Swift'),
  ('00000000-0000-4000-a000-000000200090', 'image', '/catalogue/c/90', '{480,960,1290}', 1290, 1213, 'image/webp', 'Taiwan Style Headlamps for Suzuki Swift', 'Taiwan Style Headlamps for Suzuki Swift, photo 2'),
  ('00000000-0000-4000-a000-000000200091', 'image', '/catalogue/c/91', '{480,960,1400}', 1400, 1512, 'image/webp', 'Taiwan Style Headlamps for Suzuki Swift', 'Taiwan Style Headlamps for Suzuki Swift'),
  ('00000000-0000-4000-a000-000000200092', 'image', '/catalogue/c/92', '{480,960,1400}', 1400, 1308, 'image/webp', 'Batman Style Mirror Caps for Suzuki Swift', 'Batman Style Mirror Caps for Suzuki Swift'),
  ('00000000-0000-4000-a000-000000200093', 'image', '/catalogue/c/93', '{480,960,1400}', 1400, 1400, 'image/webp', 'Double Monster Spoiler for Suzuki Swift', 'Double Monster Spoiler for Suzuki Swift'),
  ('00000000-0000-4000-a000-000000200094', 'image', '/catalogue/c/94', '{480,960,1040}', 1040, 585, 'image/webp', 'Double Monster Spoiler for Suzuki Swift', 'Double Monster Spoiler for Suzuki Swift, photo 2'),
  ('00000000-0000-4000-a000-000000200095', 'image', '/catalogue/c/95', '{480,960,1200}', 1200, 1600, 'image/webp', 'Akrapovič Dual Exhaust Tip, Carbon Fibre', 'Akrapovič Dual Exhaust Tip, Carbon Fibre, photo 2'),
  ('00000000-0000-4000-a000-000000200096', 'image', '/catalogue/c/96', '{480,960,1400}', 1400, 1160, 'image/webp', 'Akrapovič Dual Exhaust Tips, Carbon Fibre, Left and Right Pair', 'Akrapovič Dual Exhaust Tips, Carbon Fibre, Left and Right Pair'),
  ('00000000-0000-4000-a000-000000200097', 'image', '/catalogue/c/97', '{480,960,1400}', 1400, 1597, 'image/webp', 'Akrapovič Single Exhaust Tip, Coloured Forged Carbon', 'Akrapovič Single Exhaust Tip, Coloured Forged Carbon, photo 2'),
  ('00000000-0000-4000-a000-000000200098', 'image', '/catalogue/c/98', '{480,960,1319}', 1319, 1600, 'image/webp', 'Akrapovič Single Exhaust Tip, Coloured Forged Carbon', 'Akrapovič Single Exhaust Tip, Coloured Forged Carbon, photo 3'),
  ('00000000-0000-4000-a000-000000200099', 'image', '/catalogue/c/99', '{480,960,1391}', 1391, 1600, 'image/webp', 'Akrapovič Single Exhaust Tip, Coloured Forged Carbon', 'Akrapovič Single Exhaust Tip, Coloured Forged Carbon, photo 4'),
  ('00000000-0000-4000-a000-000000200100', 'image', '/catalogue/c/100', '{480,960,1395}', 1395, 1600, 'image/webp', 'Akrapovič Single Exhaust Tip, Coloured Forged Carbon', 'Akrapovič Single Exhaust Tip, Coloured Forged Carbon'),
  ('00000000-0000-4000-a000-000000200101', 'image', '/catalogue/c/101', '{480,960,1400}', 1400, 1600, 'image/webp', 'Akrapovič Single Exhaust Tip, Coloured Forged Carbon', 'Akrapovič Single Exhaust Tip, Coloured Forged Carbon, photo 5'),
  ('00000000-0000-4000-a000-000000200103', 'image', '/catalogue/c/103', '{480,960,1200}', 1200, 1600, 'image/webp', 'Akrapovič Dual Exhaust Tips, Forged Carbon, Left and Right Pair', 'Akrapovič Dual Exhaust Tips, Forged Carbon, Left and Right Pair'),
  ('00000000-0000-4000-a000-000000200104', 'image', '/catalogue/c/104', '{480,960,1200}', 1200, 1600, 'image/webp', 'Akrapovič Dual Exhaust Tip, Carbon Fibre', 'Akrapovič Dual Exhaust Tip, Carbon Fibre'),
  ('00000000-0000-4000-a000-000000200105', 'image', '/catalogue/c/105', '{480,960,1200}', 1200, 1600, 'image/webp', 'Akrapovič Single Exhaust Tip, Carbon Fibre', 'Akrapovič Single Exhaust Tip, Carbon Fibre'),
  ('00000000-0000-4000-a000-000000200107', 'image', '/catalogue/c/107', '{480,960,1290}', 1290, 1600, 'image/webp', 'HKS Dual Exhaust Tip, Burnt Gold and Violet, Round', 'HKS Dual Exhaust Tip, Burnt Gold and Violet, Round'),
  ('00000000-0000-4000-a000-000000200108', 'image', '/catalogue/c/108', '{480,960,1222}', 1222, 1600, 'image/webp', 'HKS Dual Exhaust Tip, Rainbow, Round', 'HKS Dual Exhaust Tip, Rainbow, Round'),
  ('00000000-0000-4000-a000-000000200109', 'image', '/catalogue/c/109', '{480,960,1259}', 1259, 1600, 'image/webp', 'HKS Dual Exhaust Tip, Black Chrome, Round', 'HKS Dual Exhaust Tip, Black Chrome, Round'),
  ('00000000-0000-4000-a000-000000200110', 'image', '/catalogue/c/110', '{480,960,1200}', 1200, 1600, 'image/webp', 'HKS Dual Exhaust Tip, Black Chrome, Squared Oval', 'HKS Dual Exhaust Tip, Black Chrome, Squared Oval'),
  ('00000000-0000-4000-a000-000000200112', 'image', '/catalogue/c/112', '{480,720}', 720, 720, 'image/webp', 'Universal Conical Air Filter Kit with Metal Pipe', 'Universal Conical Air Filter Kit with Metal Pipe'),
  ('00000000-0000-4000-a000-000000200113', 'image', '/catalogue/c/113', '{480,720}', 720, 720, 'image/webp', 'Universal Conical Air Filter Kit with Metal Pipe', 'Universal Conical Air Filter Kit with Metal Pipe, photo 2'),
  ('00000000-0000-4000-a000-000000200114', 'image', '/catalogue/c/114', '{480,960,1400}', 1400, 1399, 'image/webp', 'Flexible Air Intake Pipe', 'Flexible Air Intake Pipe'),
  ('00000000-0000-4000-a000-000000200115', 'image', '/catalogue/c/115', '{480,960,1284}', 1284, 1600, 'image/webp', 'HKS Mushroom Air Filter', 'HKS Mushroom Air Filter'),
  ('00000000-0000-4000-a000-000000200116', 'image', '/catalogue/c/116', '{480,960,1200}', 1200, 1600, 'image/webp', 'K&N Apollo Air Filter Kit', 'K&N Apollo Air Filter Kit, photo 5'),
  ('00000000-0000-4000-a000-000000200117', 'image', '/catalogue/c/117', '{480,853}', 853, 1280, 'image/webp', 'K&N Apollo Air Filter Kit', 'K&N Apollo Air Filter Kit, photo 2'),
  ('00000000-0000-4000-a000-000000200118', 'image', '/catalogue/c/118', '{480,853}', 853, 1280, 'image/webp', 'K&N Apollo Air Filter Kit', 'K&N Apollo Air Filter Kit, photo 3'),
  ('00000000-0000-4000-a000-000000200119', 'image', '/catalogue/c/119', '{480,853}', 853, 1280, 'image/webp', 'K&N Apollo Air Filter Kit', 'K&N Apollo Air Filter Kit, photo 4'),
  ('00000000-0000-4000-a000-000000200120', 'image', '/catalogue/c/120', '{480,960,1382}', 1382, 1600, 'image/webp', 'K&N Apollo Air Filter Kit', 'K&N Apollo Air Filter Kit'),
  ('00000000-0000-4000-a000-000000200121', 'image', '/catalogue/c/121', '{480,960,1200}', 1200, 1600, 'image/webp', 'K&N Apollo Air Filter Kit', 'K&N Apollo Air Filter Kit, photo 6'),
  ('00000000-0000-4000-a000-000000200126', 'image', '/catalogue/c/126', '{480,960,1200}', 1200, 1600, 'image/webp', 'K&N Cone Air Filter', 'K&N Cone Air Filter, photo 2'),
  ('00000000-0000-4000-a000-000000200127', 'image', '/catalogue/c/127', '{480,960,1400}', 1400, 877, 'image/webp', 'Air Intake Kit with Cone Filter', 'Air Intake Kit with Cone Filter, photo 2'),
  ('00000000-0000-4000-a000-000000200128', 'image', '/catalogue/c/128', '{480,960,1400}', 1400, 872, 'image/webp', 'Air Intake Kit with Cone Filter', 'Air Intake Kit with Cone Filter, photo 3'),
  ('00000000-0000-4000-a000-000000200129', 'image', '/catalogue/c/129', '{480,960,1400}', 1400, 972, 'image/webp', 'Air Intake Kit with Cone Filter', 'Air Intake Kit with Cone Filter, photo 4'),
  ('00000000-0000-4000-a000-000000200130', 'image', '/catalogue/c/130', '{480,960,1400}', 1400, 998, 'image/webp', 'Air Intake Kit with Cone Filter', 'Air Intake Kit with Cone Filter, photo 5'),
  ('00000000-0000-4000-a000-000000200133', 'image', '/catalogue/c/133', '{480,960,1200}', 1200, 1600, 'image/webp', 'Carbon Fibre Air Intake Kit', 'Carbon Fibre Air Intake Kit, photo 2'),
  ('00000000-0000-4000-a000-000000200134', 'image', '/catalogue/c/134', '{480,960,1200}', 1200, 1600, 'image/webp', 'Carbon Fibre Air Intake Kit', 'Carbon Fibre Air Intake Kit'),
  ('00000000-0000-4000-a000-000000200135', 'image', '/catalogue/c/135', '{480,960,1200}', 1200, 1600, 'image/webp', 'Carbon Fibre Air Intake Kit', 'Carbon Fibre Air Intake Kit, photo 3'),
  ('00000000-0000-4000-a000-000000200136', 'image', '/catalogue/c/136', '{480,960,1375}', 1375, 1600, 'image/webp', 'Universal Conical Air Filter', 'Universal Conical Air Filter, photo 3'),
  ('00000000-0000-4000-a000-000000200137', 'image', '/catalogue/c/137', '{480,960,1400}', 1400, 1257, 'image/webp', 'Universal Conical Air Filter', 'Universal Conical Air Filter'),
  ('00000000-0000-4000-a000-000000200138', 'image', '/catalogue/c/138', '{480,960,1391}', 1391, 1600, 'image/webp', 'Universal Conical Air Filter', 'Universal Conical Air Filter, photo 2'),
  ('00000000-0000-4000-a000-000000200162', 'image', '/catalogue/c/162', '{480,960,1400}', 1400, 1290, 'image/webp', 'Borla Valvetronic Exhaust, Dual Tip, Black Chrome', 'Borla Valvetronic Exhaust, Dual Tip, Black Chrome'),
  ('00000000-0000-4000-a000-000000200163', 'image', '/catalogue/c/163', '{480,960,1200}', 1200, 1600, 'image/webp', 'Borla Valvetronic Exhaust, Dual Tip, Burnt Blue', 'Borla Valvetronic Exhaust, Dual Tip, Burnt Blue, photo 2'),
  ('00000000-0000-4000-a000-000000200164', 'image', '/catalogue/c/164', '{480,960,1200}', 1200, 1600, 'image/webp', 'Borla Valvetronic Exhaust, Dual Tip, Burnt Blue', 'Borla Valvetronic Exhaust, Dual Tip, Burnt Blue'),
  ('00000000-0000-4000-a000-000000200165', 'image', '/catalogue/c/165', '{480,960,1200}', 1200, 1600, 'image/webp', 'Borla Valvetronic Exhaust, Dual Tip, Chrome', 'Borla Valvetronic Exhaust, Dual Tip, Chrome, photo 2'),
  ('00000000-0000-4000-a000-000000200166', 'image', '/catalogue/c/166', '{480,960,1200}', 1200, 1600, 'image/webp', 'Borla Valvetronic Exhaust, Dual Tip, Chrome', 'Borla Valvetronic Exhaust, Dual Tip, Chrome'),
  ('00000000-0000-4000-a000-000000200167', 'image', '/catalogue/c/167', '{480,960,1200}', 1200, 1600, 'image/webp', 'Borla Valvetronic Exhaust, Single Tip', 'Borla Valvetronic Exhaust, Single Tip, photo 2'),
  ('00000000-0000-4000-a000-000000200168', 'image', '/catalogue/c/168', '{480,960,1200}', 1200, 1600, 'image/webp', 'Borla Valvetronic Exhaust, Single Tip', 'Borla Valvetronic Exhaust, Single Tip'),
  ('00000000-0000-4000-a000-000000200169', 'image', '/catalogue/c/169', '{480,960,1200}', 1200, 1600, 'image/webp', 'Borla Spitfire Exhaust, Dual Tip', 'Borla Spitfire Exhaust, Dual Tip'),
  ('00000000-0000-4000-a000-000000200170', 'image', '/catalogue/c/170', '{480,960,1200}', 1200, 1600, 'image/webp', 'HKS Free Flow Muffler with DB Killer', 'HKS Free Flow Muffler with DB Killer, photo 2'),
  ('00000000-0000-4000-a000-000000200171', 'image', '/catalogue/c/171', '{480,960,1200}', 1200, 1600, 'image/webp', 'HKS Free Flow Muffler with DB Killer', 'HKS Free Flow Muffler with DB Killer, photo 3'),
  ('00000000-0000-4000-a000-000000200172', 'image', '/catalogue/c/172', '{480,960,1400}', 1400, 1400, 'image/webp', 'HKS Free Flow Muffler with DB Killer', 'HKS Free Flow Muffler with DB Killer'),
  ('00000000-0000-4000-a000-000000200173', 'image', '/catalogue/c/173', '{480,960,1400}', 1400, 1236, 'image/webp', 'Remus Valvetronic Exhaust, T Shape Quad Setup', 'Remus Valvetronic Exhaust, T Shape Quad Setup'),
  ('00000000-0000-4000-a000-000000200174', 'image', '/catalogue/c/174', '{480,960,1400}', 1400, 1230, 'image/webp', 'Remus Valvetronic Exhaust, T Shape Quad Setup', 'Remus Valvetronic Exhaust, T Shape Quad Setup, photo 2'),
  ('00000000-0000-4000-a000-000000200175', 'image', '/catalogue/c/175', '{480,960,1400}', 1400, 1236, 'image/webp', 'Remus Valvetronic Exhaust, Dual Tip, Burnt Blue', 'Remus Valvetronic Exhaust, Dual Tip, Burnt Blue'),
  ('00000000-0000-4000-a000-000000200176', 'image', '/catalogue/c/176', '{480,960,1280}', 1280, 1119, 'image/webp', 'Remus Valvetronic Exhaust, Dual Tip, Chrome', 'Remus Valvetronic Exhaust, Dual Tip, Chrome'),
  ('00000000-0000-4000-a000-000000200177', 'image', '/catalogue/c/177', '{480,960,1400}', 1400, 1239, 'image/webp', 'Remus Valvetronic Exhaust, Single Tip', 'Remus Valvetronic Exhaust, Single Tip'),
  ('00000000-0000-4000-a000-000000200178', 'image', '/catalogue/c/178', '{480,960,1400}', 1400, 1399, 'image/webp', 'Remus Valvetronic Exhaust, Single Tip', 'Remus Valvetronic Exhaust, Single Tip, photo 2'),
  ('00000000-0000-4000-a000-000000200180', 'image', '/catalogue/c/180', '{480,960,1400}', 1400, 1079, 'image/webp', 'Remote-Control Exhaust Valve Kit', 'Remote-Control Exhaust Valve Kit, photo 2'),
  ('00000000-0000-4000-a000-000000200187', 'image', '/catalogue/c/187', '{480,960,1200}', 1200, 1600, 'image/webp', '3 Fin Rear Diffuser for Volkswagen Polo', '3 Fin Rear Diffuser for Volkswagen Polo'),
  ('00000000-0000-4000-a000-000000200189', 'image', '/catalogue/c/189', '{415}', 415, 739, 'image/webp', '5 Fin Rear Diffuser for Volkswagen Polo', '5 Fin Rear Diffuser for Volkswagen Polo, photo 2'),
  ('00000000-0000-4000-a000-000000200190', 'image', '/catalogue/c/190', '{480}', 480, 640, 'image/webp', '5 Fin Rear Diffuser for Volkswagen Polo', '5 Fin Rear Diffuser for Volkswagen Polo'),
  ('00000000-0000-4000-a000-000000200191', 'image', '/catalogue/c/191', '{480,720}', 720, 851, 'image/webp', '6 Fin Rear Diffuser for Volkswagen Polo', '6 Fin Rear Diffuser for Volkswagen Polo'),
  ('00000000-0000-4000-a000-000000200192', 'image', '/catalogue/c/192', '{480,960,1400}', 1400, 1399, 'image/webp', '6 Fin Rear Diffuser for Volkswagen Polo', '6 Fin Rear Diffuser for Volkswagen Polo, photo 2'),
  ('00000000-0000-4000-a000-000000200195', 'image', '/catalogue/c/195', '{480,960,1400}', 1400, 1159, 'image/webp', 'Batman Style Mirror Caps for Volkswagen Polo', 'Batman Style Mirror Caps for Volkswagen Polo'),
  ('00000000-0000-4000-a000-000000200196', 'image', '/catalogue/c/196', '{480,960,1400}', 1400, 1244, 'image/webp', 'Batman Style Roof Spoiler for Volkswagen Polo', 'Batman Style Roof Spoiler for Volkswagen Polo'),
  ('00000000-0000-4000-a000-000000200198', 'image', '/catalogue/c/198', '{480,495}', 495, 619, 'image/webp', 'Headlight Eyelids for Volkswagen Polo', 'Headlight Eyelids for Volkswagen Polo'),
  ('00000000-0000-4000-a000-000000200199', 'image', '/catalogue/c/199', '{480,960,1280}', 1280, 960, 'image/webp', 'GTI Style Body Kit for Volkswagen Polo', 'GTI Style Body Kit for Volkswagen Polo'),
  ('00000000-0000-4000-a000-000000200200', 'image', '/catalogue/c/200', '{480,960,1400}', 1400, 1400, 'image/webp', 'Carbon Fibre Bonnet for Volkswagen Polo', 'Carbon Fibre Bonnet for Volkswagen Polo'),
  ('00000000-0000-4000-a000-000000200202', 'image', '/catalogue/c/202', '{480,960,1179}', 1179, 1180, 'image/webp', 'Carbon Fibre Bonnet for Volkswagen Polo', 'Carbon Fibre Bonnet for Volkswagen Polo, photo 2'),
  ('00000000-0000-4000-a000-000000200206', 'image', '/catalogue/c/206', '{480,800}', 800, 800, 'image/webp', 'Q2 Style Tail Lamps for Volkswagen Polo', 'Q2 Style Tail Lamps for Volkswagen Polo'),
  ('00000000-0000-4000-a000-000000200207', 'image', '/catalogue/c/207', '{480,720}', 720, 922, 'image/webp', 'Replacement Logo Set for Volkswagen Polo', 'Replacement Logo Set for Volkswagen Polo'),
  ('00000000-0000-4000-a000-000000200208', 'image', '/catalogue/c/208', '{480,720}', 720, 929, 'image/webp', 'Replacement Logo Set for Volkswagen Polo', 'Replacement Logo Set for Volkswagen Polo, photo 2'),
  ('00000000-0000-4000-a000-000000200209', 'image', '/catalogue/c/209', '{480,960,1400}', 1400, 1399, 'image/webp', 'Front Splitter for Volkswagen Polo', 'Front Splitter for Volkswagen Polo'),
  ('00000000-0000-4000-a000-000000200210', 'image', '/catalogue/c/210', '{480,960,1290}', 1290, 1600, 'image/webp', 'Redline Headlamps for Volkswagen Polo', 'Redline Headlamps for Volkswagen Polo, photo 2'),
  ('00000000-0000-4000-a000-000000200211', 'image', '/catalogue/c/211', '{480,960,1400}', 1400, 1292, 'image/webp', 'Redline Headlamps for Volkswagen Polo', 'Redline Headlamps for Volkswagen Polo'),
  ('00000000-0000-4000-a000-000000200213', 'image', '/catalogue/c/213', '{480,960,1200}', 1200, 1600, 'image/webp', 'Window Louvres for Volkswagen Polo', 'Window Louvres for Volkswagen Polo'),
  ('00000000-0000-4000-a000-000000200214', 'image', '/catalogue/c/214', '{480,960,1072}', 1072, 1280, 'image/webp', 'WRC Style Body Kit for Volkswagen Polo', 'WRC Style Body Kit for Volkswagen Polo'),
  ('00000000-0000-4000-a000-000000200216', 'image', '/catalogue/c/216', '{480,960,1320}', 1320, 1317, 'image/webp', 'Universal 7 Fin Rear Diffuser', 'Universal 7 Fin Rear Diffuser, photo 2'),
  ('00000000-0000-4000-a000-000000200218', 'image', '/catalogue/c/218', '{480,495}', 495, 501, 'image/webp', 'Batman Style Mirror Caps for Virtus and Slavia', 'Batman Style Mirror Caps for Virtus and Slavia, photo 2'),
  ('00000000-0000-4000-a000-000000200219', 'image', '/catalogue/c/219', '{480,960,1400}', 1400, 1463, 'image/webp', 'Batman Style Mirror Caps for Virtus and Slavia', 'Batman Style Mirror Caps for Virtus and Slavia'),
  ('00000000-0000-4000-a000-000000200220', 'image', '/catalogue/c/220', '{480,960,1400}', 1400, 1399, 'image/webp', '4 Fin Rear Diffuser for Volkswagen Virtus', '4 Fin Rear Diffuser for Volkswagen Virtus'),
  ('00000000-0000-4000-a000-000000200223', 'image', '/catalogue/c/223', '{480,960,1400}', 1400, 866, 'image/webp', 'Logo Set for Volkswagen Virtus, Black and Carbon', 'Logo Set for Volkswagen Virtus, Black and Carbon'),
  ('00000000-0000-4000-a000-000000200224', 'image', '/catalogue/c/224', '{480,960,1400}', 1400, 869, 'image/webp', 'Logo Set for Volkswagen Virtus, Full Carbon Pattern', 'Logo Set for Volkswagen Virtus, Full Carbon Pattern'),
  ('00000000-0000-4000-a000-000000200225', 'image', '/catalogue/c/225', '{480,960,1400}', 1400, 1400, 'image/webp', 'M4 Style Lip Spoiler for Volkswagen Virtus', 'M4 Style Lip Spoiler for Volkswagen Virtus'),
  ('00000000-0000-4000-a000-000000200226', 'image', '/catalogue/c/226', '{480,960,1400}', 1400, 1400, 'image/webp', 'Roof Spoiler for Volkswagen Virtus', 'Roof Spoiler for Volkswagen Virtus'),
  ('00000000-0000-4000-a000-000000200227', 'image', '/catalogue/c/227', '{480,960,1080}', 1080, 1068, 'image/webp', 'Front Splitter for Volkswagen Virtus', 'Front Splitter for Volkswagen Virtus'),
  ('00000000-0000-4000-a000-000000200228', 'image', '/catalogue/c/228', '{480,960,1080}', 1080, 1073, 'image/webp', 'Side Skirts for Volkswagen Virtus', 'Side Skirts for Volkswagen Virtus, photo 2'),
  ('00000000-0000-4000-a000-000000200229', 'image', '/catalogue/c/229', '{480,960,1400}', 1400, 714, 'image/webp', 'Front Splitter for Volkswagen Virtus', 'Front Splitter for Volkswagen Virtus, photo 2'),
  ('00000000-0000-4000-a000-000000200230', 'image', '/catalogue/c/230', '{480,712}', 712, 1266, 'image/webp', 'Side Skirts for Volkswagen Virtus', 'Side Skirts for Volkswagen Virtus'),
  ('00000000-0000-4000-a000-000000200231', 'image', '/catalogue/c/231', '{480,960}', 960, 1280, 'image/webp', 'GT Steering Badge for Volkswagen Virtus', 'GT Steering Badge for Volkswagen Virtus'),
  ('00000000-0000-4000-a000-000000200232', 'image', '/catalogue/c/232', '{480,960,1400}', 1400, 1247, 'image/webp', 'GT Steering Badge for Volkswagen Virtus', 'GT Steering Badge for Volkswagen Virtus, photo 2'),
  ('00000000-0000-4000-a000-000000200233', 'image', '/catalogue/c/233', '{480,712}', 712, 1266, 'image/webp', 'Window Louvres for Volkswagen Virtus', 'Window Louvres for Volkswagen Virtus, photo 2'),
  ('00000000-0000-4000-a000-000000200234', 'image', '/catalogue/c/234', '{480,960,1200}', 1200, 1600, 'image/webp', 'Window Louvres for Volkswagen Virtus', 'Window Louvres for Volkswagen Virtus, photo 3'),
  ('00000000-0000-4000-a000-000000200235', 'image', '/catalogue/c/235', '{480,960,1200}', 1200, 1600, 'image/webp', 'Window Louvres for Volkswagen Virtus', 'Window Louvres for Volkswagen Virtus'),
  ('00000000-0000-4000-a000-000000200237', 'image', '/catalogue/c/237', '{480,960,1400}', 1400, 1400, 'image/webp', 'Fog Lamp Covers for Volkswagen Virtus', 'Fog Lamp Covers for Volkswagen Virtus'),
  ('00000000-0000-4000-a000-000000201059', 'image', '/catalogue/c/1059', '{480,960,1290}', 1290, 791, 'image/webp', 'LED Style Headlights for Honda Civic 2010', 'LED Style Headlights for Honda Civic 2010, photo 2'),
  ('00000000-0000-4000-a000-000000201076', 'image', '/catalogue/c/1076', '{480}', 480, 848, 'image/webp', 'Mercedes Style Tail Lamps for Suzuki Swift', 'Mercedes Style Tail Lamps for Suzuki Swift, photo 2'),
  ('00000000-0000-4000-a000-000000201084', 'image', '/catalogue/c/1084', '{480,900}', 900, 1600, 'image/webp', 'RS Style Body Kit for Suzuki Swift', 'RS Style Body Kit for Suzuki Swift, photo 2'),
  ('00000000-0000-4000-a000-000000201212', 'image', '/catalogue/c/1212', '{480,720}', 720, 1280, 'image/webp', 'Silverline Headlamps for Volkswagen Polo', 'Silverline Headlamps for Volkswagen Polo'),
  ('00000000-0000-4000-a000-000000201221', 'image', '/catalogue/c/1221', '{480,960,1400}', 1400, 698, 'image/webp', 'Ducktail Spoiler for Virtus and Slavia', 'Ducktail Spoiler for Virtus and Slavia'),
  ('00000000-0000-4000-a000-000000202059', 'image', '/catalogue/c/2059', '{480,960,1290}', 1290, 782, 'image/webp', 'LED Style Tail Lights for Honda Civic 2010', 'LED Style Tail Lights for Honda Civic 2010, photo 2')
on conflict (id) do nothing;

insert into public.media (id, kind, path, width, height, size_bytes, mime, poster_path, title, alt) values
  ('00000000-0000-4000-a000-000000205001', 'video', '/video/cutout-kit-sound.mp4', 480, 848, 1504650, 'video/mp4', '/video/cutout-kit-sound.webp', 'Exhaust cutout kit sound', 'Exhaust cutout kit sound'),
  ('00000000-0000-4000-a000-000000205002', 'video', '/video/cutout-kit-working.mp4', 540, 960, 1769597, 'video/mp4', '/video/cutout-kit-working.webp', 'Exhaust valve opening and closing', 'Exhaust valve opening and closing'),
  ('00000000-0000-4000-a000-000000205003', 'video', '/video/valvetronic-working.mp4', 540, 960, 875669, 'video/mp4', '/video/valvetronic-working.webp', 'Valvetronic exhaust valve working', 'Valvetronic exhaust valve working'),
  ('00000000-0000-4000-a000-000000205004', 'video', '/video/swift-tail-lamp.mp4', 480, 848, 918675, 'video/mp4', '/video/swift-tail-lamp.webp', 'Swift tail lamp light pattern', 'Swift tail lamp light pattern'),
  ('00000000-0000-4000-a000-000000205005', 'video', '/video/polo-silverline-headlamp.mp4', 540, 960, 387904, 'video/mp4', '/video/polo-silverline-headlamp.webp', 'Polo silverline headlamp lit', 'Polo silverline headlamp lit'),
  ('00000000-0000-4000-a000-000000205006', 'video', '/video/swift-double-spoiler.mp4', 464, 832, 627910, 'video/mp4', '/video/swift-double-spoiler.webp', 'Double monster spoiler close up', 'Double monster spoiler close up'),
  ('00000000-0000-4000-a000-000000205007', 'video', '/video/polo-exhaust-sound.mp4', 540, 960, 1356462, 'video/mp4', '/video/polo-exhaust-sound.webp', 'Valvetronic exhaust on a Volkswagen Polo', 'Valvetronic exhaust on a Volkswagen Polo')
on conflict (id) do nothing;

insert into public.products (name, sku, slug, category_id, short_description, description, material, colour, package_contents, installation_info, road_use_note, is_universal, status, published_at)
select v.name, v.sku, v.slug, c.id, v.short, v.description, v.material, v.colour, v.pack, v.install, v.road, v.uni, 'published', now() - v.n * interval '1 minute' from (values
  ('Universal Side Skirts, 240 cm, Black and Red', 'EAC-01015', 'universal-side-skirts-240cm-black-red', 'side-skirts', 'Gloss black universal side skirt set with red accents, listed as the 240 cm size.', 'Adds a lower, sharper line along both sides of the car.

- Four sections, as shown in the photo
- Red accent along the lower edge
- Shown fitted on a hatchback and a sedan', 'ABS', 'Gloss black with red accents', '', 'Ask our team to confirm the fit and fixing method for your car. Professional fitting is recommended.', '', true, 15),
  ('Universal Side Skirts, Gloss Black', 'EAC-01016', 'universal-side-skirts-gloss-black', 'side-skirts', 'Universal gloss black ABS side skirt extensions, available in 120 cm and 75 cm.', 'A clean way to finish the sides of the car, with a raised fin at the rear end of each skirt.

- Sold in two lengths
- Gloss black finish', 'ABS', 'Gloss black', '', 'Ask our team to confirm the fit and fixing method for your car. Professional fitting is recommended.', '', true, 16),
  ('Gloss Black Splitter Set of 5', 'EAC-01017', 'gloss-black-splitter-set-of-5', 'splitters', 'Five-piece gloss black ABS set with a three-section front splitter and two side skirts.', 'Matching parts for the front and sides, so the whole car follows one line.

- Three front splitter sections
- Two side skirt extensions
- Shown fitted on a Suzuki Swift', 'ABS', 'Gloss black', '- 3 front splitter sections
- 2 side skirt extensions', 'Ask our team to confirm the fit and fixing method for your car. Professional fitting is recommended.', '', true, 17),
  ('Gloss Black Splitter Set of 5 with Red Edge', 'EAC-01018', 'gloss-black-splitter-set-red-edge', 'splitters', 'Five-piece gloss black splitter and side skirt set finished with red edge taping.', 'The gloss black set with a fine red outline on every piece.

- Three front splitter sections
- Two side skirt extensions
- Red edge taping', 'ABS', 'Gloss black with red edge', '- 3 front splitter sections
- 2 side skirt extensions', 'Ask our team to confirm the fit and fixing method for your car. Professional fitting is recommended.', '', true, 18),
  ('Carbon-Look Splitter Set of 5', 'EAC-01019', 'carbon-finish-splitter-set-of-5', 'splitters', 'Five-piece ABS splitter and side skirt set with a dipped carbon-look finish.', 'A carbon-style pattern on tough ABS parts for the front and sides.

- Three front splitter sections
- Two side skirt extensions
- Carbon-look pattern, not real carbon fibre', 'ABS', 'Carbon-look', '- 3 front splitter sections
- 2 side skirt extensions', 'Ask our team to confirm the fit and fixing method for your car. Professional fitting is recommended.', '', true, 19),
  ('Front Rocket Splitter, Gloss Black', 'EAC-01020', 'front-rocket-splitter-gloss-black', 'splitters', 'Universal gloss black front splitter with a wide, multi-section design and raised corners.', 'A deeper front splitter for a lower, wider look.

- Raised corner fins
- Ribbed centre section
- Shown fitted on a compact SUV', 'ABS', 'Gloss black', '', 'Ask our team to confirm the fit and fixing method for your car. Professional fitting is recommended.', '', true, 20),
  ('Fish Cut Rear Bumper Skirts, Pair', 'EAC-01021', 'fish-cut-rear-bumper-skirts', 'car-bumpers', 'Pair of universal gloss black rear bumper skirts with a stepped fish cut shape.', 'Adds shape to the lower corners of the rear bumper.

- Left and right pieces
- Pre-drilled holes, as shown', 'ABS', 'Gloss black', '- 1 left skirt
- 1 right skirt', 'Ask our team to confirm the fit and fixing method for your car. Professional fitting is recommended.', '', true, 21),
  ('Rear Bumper Canards, Pair', 'EAC-01022', 'universal-rear-bumper-canards', 'car-bumpers', 'Pair of universal gloss black canards for the rear bumper corners.', 'Slim vertical canards that sharpen the rear corners of the car.

- Left and right pieces
- Pre-drilled holes, as shown', 'ABS', 'Gloss black', '- 1 left canard
- 1 right canard', 'Ask our team to confirm the fit and fixing method for your car. Professional fitting is recommended.', '', true, 22),
  ('Universal 6 Fin Rear Diffuser, Small', 'EAC-01023', 'universal-6-fin-diffuser-small', 'rear-diffusers', 'Compact universal rear diffuser with six fins in gloss black.', 'A smaller diffuser for a sporty finish under the rear bumper.', 'ABS', 'Gloss black', '', 'Ask our team to confirm the fit and fixing method for your car. Professional fitting is recommended.', '', true, 23),
  ('Universal 7 Fin Rear Diffuser', 'EAC-01024', 'universal-7-fin-diffuser', 'rear-diffusers', 'Wide universal rear diffuser with seven fins and a honeycomb-pattern edge.', 'Seven raised fins give the rear bumper a motorsport look.

- Honeycomb-pattern strip
- Shown fitted on a Volkswagen Virtus', 'ABS', 'Gloss black', '', 'Ask our team to confirm the fit and fixing method for your car. Professional fitting is recommended.', '', true, 24),
  ('Sedan GT Wing Spoiler', 'EAC-01025', 'sedan-gt-wing-spoiler', 'spoilers', 'Raised GT wing boot spoiler for sedans in gloss black ABS.', 'A raised wing with sculpted end plates for sedan boots.', 'ABS', 'Gloss black', '', 'Ask our team to confirm the fit and fixing method for your car. Professional fitting is recommended.', '', false, 25),
  ('Hatchback Roof Spoiler for Baleno and Fronx', 'EAC-01026', 'hatchback-spoiler-baleno-fronx', 'spoilers', 'Gloss black roof spoiler for the Baleno and Fronx, also listed as a universal hatchback fit.', 'A bold roof spoiler with a stepped centre and large end plates.

- Shown fitted on a Baleno', 'ABS', 'Gloss black', '', 'Ask our team to confirm the fit and fixing method for your car. Professional fitting is recommended.', '', true, 26),
  ('Batman Style Roof Spoiler for Suzuki Swift', 'EAC-01027', 'batman-spoiler-suzuki-swift', 'spoilers', 'Gloss black Batman style roof spoiler for the 2018 to 2023 Suzuki Swift.', 'A smooth, stepped roof spoiler that follows the line of the tailgate.', 'ABS', 'Gloss black', '', 'Ask our team to confirm the fit and fixing method for your car. Professional fitting is recommended.', '', false, 27),
  ('Batman Style Roof Spoiler for Volkswagen Polo', 'EAC-01028', 'batman-spoiler-volkswagen-polo', 'spoilers', 'Gloss black Batman style roof spoiler made for the Volkswagen Polo.', 'A smooth, stepped roof spoiler that follows the line of the tailgate.', 'ABS', 'Gloss black', '', 'Ask our team to confirm the fit and fixing method for your car. Professional fitting is recommended.', '', false, 28),
  ('Mammoth Big Wing Spoiler', 'EAC-01029', 'mammoth-big-wing-spoiler', 'spoilers', 'Large boot-mounted wing in ABS and aluminium for a full track-inspired look.', 'The biggest statement you can add to a sedan boot.

- Wide blade with large end plates
- Raised mounting stands', 'ABS and aluminium', 'Black', '', 'Ask our team to confirm the fit and fixing method for your car. Professional fitting is recommended.', '', false, 29),
  ('Double Monster Spoiler for Suzuki Swift', 'EAC-01030', 'swift-double-monster-spoiler', 'spoilers', 'Two-level gloss black roof spoiler for the Suzuki Swift.', 'Two stacked blades give the Swift a rally-inspired rear.

- Listed for 2018 to 2023 and 2025 models', 'ABS', 'Gloss black', '', 'Ask our team to confirm the fit and fixing method for your car. Professional fitting is recommended.', '', false, 30),
  ('Universal Sleek Hatchback Spoiler', 'EAC-01031', 'universal-hatchback-sleek-spoiler', 'spoilers', 'Slim gloss black roof spoiler for hatchbacks.', 'A subtle curved blade on two mounting feet.', 'ABS', 'Gloss black', '', 'Ask our team to confirm the fit and fixing method for your car. Professional fitting is recommended.', '', true, 31),
  ('V Cut Sedan Spoiler', 'EAC-01032', 'v-cut-sedan-spoiler', 'spoilers', 'Gloss black sedan boot spoiler with a V-shaped centre and raised ends.', 'A wide boot spoiler with a distinctive V cut in the middle.

- Shown fitted on a sedan at night', 'ABS', 'Gloss black', '', 'Ask our team to confirm the fit and fixing method for your car. Professional fitting is recommended.', '', false, 32),
  ('Carbon Fibre Steering Wheel for Ford Endeavour', 'EAC-01033', 'ford-endeavour-carbon-fibre-steering-wheel', 'steering-wheels', 'Flat-bottom carbon fibre steering wheel for the Ford Endeavour with perforated grips and a red centre stripe.', 'A sportier wheel for a big SUV.

- Flat-bottom shape
- Red stripe at the top
- Shown fitted in the car', 'Carbon fibre', 'Black with red centre stripe', '', 'The steering wheel is a safety-critical part. It must be fitted by a qualified professional who is trained to work with airbags.

Please confirm with our team whether the airbag, buttons and wiring are included, and whether they suit your car.', '', false, 33),
  ('Carbon Fibre Steering Wheel for Mahindra Thar', 'EAC-01034', 'mahindra-thar-carbon-fibre-steering-wheel', 'steering-wheels', 'Flat-bottom carbon fibre steering wheel for the Mahindra Thar with perforated grips and a red centre stripe.', 'Carbon fibre at the top and lower spoke, with grippy perforated sides.

- Flat-bottom shape
- Red stripe at the top', 'Carbon fibre', 'Black with red centre stripe', '', 'The steering wheel is a safety-critical part. It must be fitted by a qualified professional who is trained to work with airbags.

Please confirm with our team whether the airbag, buttons and wiring are included, and whether they suit your car.', '', false, 34),
  ('Carbon-Look Steering Wheel for Suzuki Swift', 'EAC-01035', 'suzuki-swift-carbon-look-steering-wheel', 'steering-wheels', 'Flat-bottom steering wheel with a carbon-look finish for the 2018 to 2023 Suzuki Swift.', 'The carbon style at a simpler specification.

- Carbon-look finish, not real carbon fibre
- Perforated grips with red stitching
- Listed for Suzuki models from 2018', '', 'Carbon-look with red centre stripe', '', 'The steering wheel is a safety-critical part. It must be fitted by a qualified professional who is trained to work with airbags.

Please confirm with our team whether the airbag, buttons and wiring are included, and whether they suit your car.', '', false, 35),
  ('Carbon Fibre Steering Wheel with RPM Shift Lights for Suzuki Swift', 'EAC-01036', 'suzuki-swift-carbon-fibre-steering-wheel-rpm', 'steering-wheels', 'Carbon fibre steering wheel with built-in RPM shift lights and a small display for the 2018 to 2023 Suzuki Swift.', 'Shift lights across the top of the wheel bring a race car feel to the cabin.

- RPM shift lights
- Small display at the top
- Flat-bottom shape
- Listed for Suzuki models from 2018', 'Carbon fibre', 'Gloss carbon with perforated black grips', '', 'The steering wheel is a safety-critical part. It must be fitted by a qualified professional who is trained to work with airbags.

Please confirm with our team whether the airbag, buttons and wiring are included, and whether they suit your car.', '', false, 36),
  ('Carbon Fibre Steering Wheel for Suzuki Swift', 'EAC-01037', 'suzuki-swift-carbon-fibre-steering-wheel', 'steering-wheels', 'Flat-bottom carbon fibre steering wheel for the 2018 to 2023 Suzuki Swift, without shift lights.', 'Real carbon fibre with perforated grips.

- Flat-bottom shape
- Red stripe at the top
- Listed for Suzuki models from 2018', 'Carbon fibre', 'Black with red centre stripe', '', 'The steering wheel is a safety-critical part. It must be fitted by a qualified professional who is trained to work with airbags.

Please confirm with our team whether the airbag, buttons and wiring are included, and whether they suit your car.', '', false, 37),
  ('Carbon-Look Steering Wheel for Toyota, LC300 GR Style', 'EAC-01038', 'toyota-gr-lc300-carbon-look-steering-wheel', 'steering-wheels', 'LC300 GR style steering wheel for Toyota cars with a carbon-look finish.', 'The look of the latest Land Cruiser for your cabin.

- Carbon-look finish, not real carbon fibre
- GR badge on the lower spoke
- Also shown in a version with paddle shifters', '', 'Carbon-look with red centre stripe', '', 'The steering wheel is a safety-critical part. It must be fitted by a qualified professional who is trained to work with airbags.

Please confirm with our team whether the airbag, buttons and wiring are included, and whether they suit your car.', '', false, 38),
  ('Carbon-Look Steering Wheel for Toyota, LC250 Style', 'EAC-01039', 'toyota-lc250-carbon-look-steering-wheel', 'steering-wheels', 'LC250 style steering wheel for Toyota cars with a square centre and carbon-look finish.', 'A modern, squared-off Toyota design.

- Carbon-look finish, not real carbon fibre
- Toyota lettering on the centre', '', 'Carbon-look with red centre stripe', '', 'The steering wheel is a safety-critical part. It must be fitted by a qualified professional who is trained to work with airbags.

Please confirm with our team whether the airbag, buttons and wiring are included, and whether they suit your car.', '', false, 39),
  ('Carbon Fibre Steering Wheel for Toyota, LC300 GR Style', 'EAC-01040', 'toyota-gr-lc300-carbon-fibre-steering-wheel', 'steering-wheels', 'LC300 GR style steering wheel for Toyota cars in real carbon fibre.', 'Real carbon fibre at the top and bottom, with perforated grips.

- GR badge on the lower spoke', 'Carbon fibre', 'Gloss carbon with red centre stripe', '', 'The steering wheel is a safety-critical part. It must be fitted by a qualified professional who is trained to work with airbags.

Please confirm with our team whether the airbag, buttons and wiring are included, and whether they suit your car.', '', false, 40),
  ('Carbon-Look Steering Wheel for Volkswagen Polo', 'EAC-01041', 'volkswagen-polo-carbon-look-steering-wheel', 'steering-wheels', 'Flat-bottom steering wheel with a carbon-look finish for the Volkswagen Polo.', 'The carbon style at a simpler specification.

- Carbon-look finish, not real carbon fibre
- Red stitching and centre stripe', '', 'Carbon-look with red centre stripe', '', 'The steering wheel is a safety-critical part. It must be fitted by a qualified professional who is trained to work with airbags.

Please confirm with our team whether the airbag, buttons and wiring are included, and whether they suit your car.', '', false, 41),
  ('Carbon Fibre Steering Wheel for Volkswagen Polo', 'EAC-01042', 'volkswagen-polo-carbon-fibre-steering-wheel', 'steering-wheels', 'Flat-bottom carbon fibre steering wheel for the Volkswagen Polo with perforated grips.', 'Real carbon fibre at the top and bottom.

- Red stitching and centre stripe', 'Carbon fibre', 'Gloss carbon with red centre stripe', '', 'The steering wheel is a safety-critical part. It must be fitted by a qualified professional who is trained to work with airbags.

Please confirm with our team whether the airbag, buttons and wiring are included, and whether they suit your car.', '', false, 42),
  ('Carbon Fibre Steering Wheel with RPM Shift Lights for Volkswagen Polo', 'EAC-01043', 'volkswagen-polo-carbon-fibre-steering-wheel-rpm', 'steering-wheels', 'Carbon fibre steering wheel with built-in RPM shift lights for the Volkswagen Polo.', 'Green, amber and red shift lights run across the top of the wheel.

- Small display at the top
- Flat-bottom shape', 'Carbon fibre', 'Gloss carbon with perforated black grips', '', 'The steering wheel is a safety-critical part. It must be fitted by a qualified professional who is trained to work with airbags.

Please confirm with our team whether the airbag, buttons and wiring are included, and whether they suit your car.', '', false, 43),
  ('Carbon Fibre Steering Wheel for Volkswagen Virtus', 'EAC-01044', 'volkswagen-virtus-carbon-fibre-steering-wheel', 'steering-wheels', 'Flat-bottom carbon fibre steering wheel for the Volkswagen Virtus with a red centre stripe.', 'Real carbon fibre at the top and bottom, shown fitted and boxed.

- Perforated grips with red stitching', 'Carbon fibre', 'Gloss carbon with red centre stripe', '', 'The steering wheel is a safety-critical part. It must be fitted by a qualified professional who is trained to work with airbags.

Please confirm with our team whether the airbag, buttons and wiring are included, and whether they suit your car.', '', false, 44),
  ('Mugen Style Wide Body Kit for Honda Civic 2020', 'EAC-01045', 'honda-civic-2020-mugen-wide-body-kit', 'full-car-body-kits', 'Complete wide body conversion kit for the 2020 Honda Civic, from bumpers and wings to skirts and arches.', 'A full wide body transformation in one kit. The photo shows every part laid out.', '', 'Unpainted black', '- Front and rear bumper parts
- Front wings
- Wheel-arch extensions
- Side skirts
- Grille and lower trims', 'Painting and professional fitting are needed. Ask our team to confirm the exact parts included for your car.', '', false, 45),
  ('Mugen RR Style Body Kit for Honda Civic 2010', 'EAC-01046', 'honda-civic-mugen-rr-body-kit', 'full-car-body-kits', 'Mugen RR style body kit for the 2010 Honda Civic with bumpers, side skirts and mesh inserts.', 'One of the most loved Civic looks, shown as parts and fitted on a car.', '', 'Unpainted black', '- Front bumper
- Rear bumper
- Side skirts
- Mesh inserts
- Fixings and trims shown', 'Painting and professional fitting are needed. Ask our team to confirm the exact parts included for your car.', '', false, 46),
  ('LED Style Headlights for Honda Civic 2010', 'EAC-01047', 'honda-civic-2010-headlights', 'headlights-and-tail-lights', 'Black-housing headlights with a light strip design for the 2010 Honda Civic.', 'A modern face for the eighth-generation Civic.

- Imported
- Shown fitted on a car', '', 'Black housing', '', 'Ask our team to confirm the connector and fit for your car. Electrical fitting by a professional is recommended.', 'Lamp colour, brightness and alignment must comply with the rules that apply to your vehicle.', false, 47),
  ('LED Style Tail Lights for Honda Civic 2010', 'EAC-01048', 'honda-civic-2010-tail-lights', 'headlights-and-tail-lights', 'Smoked tail lights with a red light strip for the 2010 Honda Civic.', 'A modern light signature for the rear of the Civic.

- Imported
- Shown fitted on a car', '', 'Smoked', '', 'Ask our team to confirm the connector and fit for your car. Electrical fitting by a professional is recommended.', 'Lamp colour, brightness and alignment must comply with the rules that apply to your vehicle.', false, 48),
  ('C Style Tail Lamps for Suzuki Swift', 'EAC-01049', 'suzuki-swift-c-style-tail-lamps', 'headlights-and-tail-lights', 'Smoked tail lamps with a C-shaped light design for the 2018 to 2023 Suzuki Swift.', 'A darker, more modern rear light for the Swift.', '', 'Smoked', '- Left and right lamps', 'Ask our team to confirm the connector and fit for your car. Electrical fitting by a professional is recommended.', 'Lamp colour, brightness and alignment must comply with the rules that apply to your vehicle.', false, 49),
  ('Mercedes Style Tail Lamps for Suzuki Swift', 'EAC-01050', 'suzuki-swift-mercedes-style-tail-lamps', 'headlights-and-tail-lights', 'Smoked tail lamps with three curved light lines for the 2018 to 2023 Suzuki Swift.', 'Watch the video to see the light pattern in action.

- Three curved red light lines
- Smoked lens', '', 'Smoked', '- Left and right lamps', 'Ask our team to confirm the connector and fit for your car. Electrical fitting by a professional is recommended.', 'Lamp colour, brightness and alignment must comply with the rules that apply to your vehicle.', false, 50),
  ('Carbon Fibre Bonnet for Suzuki Swift', 'EAC-01051', 'suzuki-swift-carbon-fibre-bonnet', 'bonnets', 'Vented carbon fibre bonnet for the 2018 to 2023 Suzuki Swift.', 'A visible carbon weave with a sculpted centre scoop and side vents.

- Shown fitted on a white Swift', 'Carbon fibre', 'Gloss carbon', '', 'Must be fitted and aligned by a professional, with the bonnet latch checked before driving. Ask our team to confirm the fit for your car.', '', false, 51),
  ('RS Style Body Kit for Suzuki Swift', 'EAC-01052', 'suzuki-swift-rs-body-kit', 'full-car-body-kits', 'RS style body kit for the 2018 to 2023 Suzuki Swift with bumpers, grille and trims.', 'Gives the Swift a sportier front and rear. Photos show the parts and the rear fitted on a car.', '', 'Unpainted black', '- Front bumper
- Rear bumper
- Grille
- Trims shown', 'Painting and professional fitting are needed. Ask our team to confirm the exact parts included for your car.', '', false, 52),
  ('RS Style Grille for Suzuki Swift', 'EAC-01053', 'suzuki-swift-rs-grille', 'exterior-trims', 'Gloss black honeycomb grille for the 2018 to 2023 Suzuki Swift.', 'A deep honeycomb mesh for a cleaner, sportier front.', '', 'Gloss black', '', 'Ask our team to confirm the fit and fixing method for your car. Professional fitting is recommended.', '', false, 53),
  ('Taiwan Style Headlamps for Suzuki Swift', 'EAC-01054', 'suzuki-swift-taiwan-headlamps', 'headlights-and-tail-lights', 'Black-housing headlamps with an LED style light outline for the 2018 to 2023 Suzuki Swift.', 'A bright outline and dark housing change the whole face of the Swift.

- Imported
- Shown fitted on a purple Swift', '', 'Black housing', '', 'Ask our team to confirm the connector and fit for your car. Electrical fitting by a professional is recommended.', 'Lamp colour, brightness and alignment must comply with the rules that apply to your vehicle.', false, 54),
  ('Batman Style Mirror Caps for Suzuki Swift', 'EAC-01055', 'suzuki-swift-batman-mirror-caps', 'exterior-trims', 'Pair of gloss black Batman style mirror caps for the Suzuki Swift.', 'Pointed inner edges give the mirrors a sharper shape.

- Listed for 2018 to 2023 and 2025 models', '', 'Gloss black', '- 1 left cap
- 1 right cap', 'Ask our team to confirm the fit and fixing method for your car. Professional fitting is recommended.', '', false, 55),
  ('Akrapovič Dual Exhaust Tip, Carbon Fibre', 'EAC-01056', 'akrapovic-dual-exhaust-tip-carbon-fibre', 'dual-tip-exhausts', 'Dual exhaust tip with carbon fibre sleeves, a polished Y-pipe and Akrapovič branding.', 'Two carbon fibre sleeves on a bright polished pipe.

- Twin round outlets', 'Carbon fibre sleeves', 'Gloss carbon with polished pipe', '', 'Tell our team your exhaust pipe''s outer diameter so we can confirm the fit.', 'Exhaust modifications must comply with the noise and emission rules that apply to your vehicle. Please check before fitting.', false, 56),
  ('Akrapovič Dual Exhaust Tips, Carbon Fibre, Left and Right Pair', 'EAC-01057', 'akrapovic-dual-exhaust-tips-carbon-pair', 'dual-tip-exhausts', 'Left and right pair of dual exhaust tips with carbon fibre sleeves and Akrapovič branding.', 'Four outlets in total, for cars with an exhaust on both sides.

- Matte black pipework', 'Carbon fibre sleeves', 'Gloss carbon with black pipe', '- 1 left dual tip
- 1 right dual tip', 'Tell our team your exhaust pipe''s outer diameter so we can confirm the fit.', 'Exhaust modifications must comply with the noise and emission rules that apply to your vehicle. Please check before fitting.', false, 57),
  ('Akrapovič Dual Exhaust Tips, Forged Carbon, Left and Right Pair', 'EAC-01058', 'akrapovic-dual-exhaust-tips-forged-carbon-pair', 'dual-tip-exhausts', 'Left and right pair of dual exhaust tips with forged carbon sleeves and Akrapovič branding.', 'Four outlets with a marbled forged carbon pattern, so every piece looks slightly different.', 'Forged carbon sleeves', 'Forged carbon with black pipe', '- 1 left dual tip
- 1 right dual tip', 'Tell our team your exhaust pipe''s outer diameter so we can confirm the fit.', 'Exhaust modifications must comply with the noise and emission rules that apply to your vehicle. Please check before fitting.', false, 58),
  ('Akrapovič Single Exhaust Tip, Coloured Forged Carbon', 'EAC-01059', 'akrapovic-single-exhaust-tip-coloured-forged-carbon', 'single-tip-exhausts', 'Single exhaust tip with a coloured forged carbon sleeve, in five colours.', 'Coloured flakes run through the forged carbon, so no two look the same.

- Choose dark blue, sky blue, green, pink or red', 'Forged carbon sleeve', 'Dark blue, sky blue, green, pink or red', '', 'Tell our team your exhaust pipe''s outer diameter so we can confirm the fit.', 'Exhaust modifications must comply with the noise and emission rules that apply to your vehicle. Please check before fitting.', false, 59),
  ('Akrapovič Single Exhaust Tip, Carbon Fibre', 'EAC-01060', 'akrapovic-single-exhaust-tip-carbon-fibre', 'single-tip-exhausts', 'Single exhaust tip with a carbon fibre sleeve and Akrapovič branding, shown in gloss and matte.', 'A simple carbon upgrade for cars with one exhaust outlet.', 'Carbon fibre sleeve', 'Gloss or matte carbon', '', 'Tell our team your exhaust pipe''s outer diameter so we can confirm the fit.', 'Exhaust modifications must comply with the noise and emission rules that apply to your vehicle. Please check before fitting.', false, 60),
  ('HKS Dual Exhaust Tip, Burnt Gold and Violet, Round', 'EAC-01061', 'hks-dual-exhaust-tip-burnt-gold', 'dual-tip-exhausts', 'Dual round exhaust tip with a gold to violet burnt finish and HKS branding.', 'Warm gold tones fade to violet at the outlets.

- Bolt-on fitting', '', 'Burnt gold and violet', '', 'Tell our team your exhaust pipe''s outer diameter so we can confirm the fit.', 'Exhaust modifications must comply with the noise and emission rules that apply to your vehicle. Please check before fitting.', false, 61),
  ('HKS Dual Exhaust Tip, Rainbow, Round', 'EAC-01062', 'hks-dual-exhaust-tip-rainbow', 'dual-tip-exhausts', 'Dual round exhaust tip with a full rainbow burnt finish and HKS branding.', 'Violet, blue, green and gold across the whole tip.

- Bolt-on fitting', '', 'Rainbow burnt finish', '', 'Tell our team your exhaust pipe''s outer diameter so we can confirm the fit.', 'Exhaust modifications must comply with the noise and emission rules that apply to your vehicle. Please check before fitting.', false, 62),
  ('HKS Dual Exhaust Tip, Black Chrome, Round', 'EAC-01063', 'hks-dual-exhaust-tip-black-chrome-round', 'dual-tip-exhausts', 'Dual round exhaust tip in dark polished chrome with HKS branding.', 'A darker, understated finish.

- Bolt-on fitting', '', 'Black chrome', '', 'Tell our team your exhaust pipe''s outer diameter so we can confirm the fit.', 'Exhaust modifications must comply with the noise and emission rules that apply to your vehicle. Please check before fitting.', false, 63),
  ('HKS Dual Exhaust Tip, Black Chrome, Squared Oval', 'EAC-01064', 'hks-dual-exhaust-tip-black-chrome-square', 'dual-tip-exhausts', 'Dual exhaust tip with squared-oval outlets in black chrome and HKS branding.', 'Wide outlets with a dark mirror finish.

- Bolt-on fitting', '', 'Black chrome', '', 'Tell our team your exhaust pipe''s outer diameter so we can confirm the fit.', 'Exhaust modifications must comply with the noise and emission rules that apply to your vehicle. Please check before fitting.', false, 64),
  ('Universal Conical Air Filter Kit with Metal Pipe', 'EAC-01065', 'universal-conical-air-filter-kit-metal-pipe', 'air-filters', 'Red conical air filter with a metal intake pipe, coupler, clamps and hose.', 'A complete intake kit, shown fitted in several engine bays.

- Measurements are from the supplied size chart', '', 'Red', '- Conical air filter
- Metal intake pipe
- Silicone coupler
- Clamps
- Hose
- Bracket', 'Share your car model and intake pipe size with our team to confirm the fit.', '', true, 65),
  ('Flexible Air Intake Pipe', 'EAC-01066', 'flexible-air-intake-pipe', 'air-filters', 'Flexible black air intake pipe with metal ends and brackets, shown extended and compressed.', 'Bends and extends to suit different engine bays.', '', 'Black with silver ends', '', 'Share your car model and intake pipe size with our team to confirm the fit.', '', false, 66),
  ('HKS Mushroom Air Filter', 'EAC-01067', 'hks-mushroom-air-filter', 'air-filters', 'Green mushroom-style air filter with HKS Super Power Flow packaging.', 'The classic honeycomb-top filter known from tuned cars.', '', 'Green', '', 'Share your car model and intake pipe size with our team to confirm the fit.', '', false, 67),
  ('K&N Apollo Air Filter Kit', 'EAC-01068', 'kn-apollo-air-filter', 'air-filters', 'Enclosed cone air filter with flexible hose and K&N branding, in four colours.', 'A closed housing with a flexible hose to feed air to the filter.

- Choose black, silver, blue or red', '', 'Black, silver, blue or red', '- Filter housing
- Flexible hose
- Rubber coupler
- Hose fittings', 'Share your car model and intake pipe size with our team to confirm the fit.', '', false, 68),
  ('Carbon Fibre Air Intake Kit', 'EAC-01069', 'carbon-fibre-air-intake-kit', 'air-filters', 'Enclosed carbon fibre air intake with hose, couplers and clamps.', 'A visible carbon weave housing that looks as good as it fits.

- Shown fitted in an engine bay', 'Carbon fibre housing', 'Gloss carbon', '- Carbon fibre housing
- Flexible hose
- Rubber couplers
- Clamps
- Bracket', 'Share your car model and intake pipe size with our team to confirm the fit.', '', false, 69),
  ('Universal Conical Air Filter', 'EAC-01070', 'universal-conical-air-filter', 'air-filters', 'Universal conical air filter with a chrome ring, in red or blue.', 'A simple cone filter with a clamp-on neck.

- Choose red or blue', '', 'Red or blue with chrome ring', '', 'Share your car model and intake pipe size with our team to confirm the fit.', '', true, 70),
  ('Borla Valvetronic Exhaust, Dual Tip, Black Chrome', 'EAC-01071', 'borla-valvetronic-exhaust-dual-black-chrome', 'valvetronic-exhaust-systems', 'Remote-controlled valvetronic muffler with twin black chrome tips and Borla branding.', 'Open the valve for a fuller sound or close it for quieter driving.', '', 'Polished muffler, black chrome tips', '- Muffler with valve
- Control box
- 2 key-fob remotes
- Vacuum hose
- Power cable', 'The muffler must be fitted by an exhaust professional. Share your car model and pipe diameter with our team to confirm the size.', 'Exhaust modifications must comply with the noise and emission rules that apply to your vehicle. Please check before fitting.', false, 71),
  ('Borla Valvetronic Exhaust, Dual Tip, Burnt Blue', 'EAC-01072', 'borla-valvetronic-exhaust-dual-burnt-carbon', 'valvetronic-exhaust-systems', 'Remote-controlled valvetronic muffler with twin burnt blue tips and Borla branding.', 'Open the valve for a fuller sound or close it for quieter driving.

- Listed as burnt and carbon', '', 'Polished muffler, burnt blue tips', '- Muffler with valve
- Control box
- 2 key-fob remotes
- Vacuum hose
- Power cable', 'The muffler must be fitted by an exhaust professional. Share your car model and pipe diameter with our team to confirm the size.', 'Exhaust modifications must comply with the noise and emission rules that apply to your vehicle. Please check before fitting.', false, 72),
  ('Borla Valvetronic Exhaust, Dual Tip, Chrome', 'EAC-01073', 'borla-valvetronic-exhaust-dual-chrome-carbon', 'valvetronic-exhaust-systems', 'Remote-controlled valvetronic muffler with twin chrome tips and Borla branding.', 'Open the valve for a fuller sound or close it for quieter driving.

- Listed as chrome and carbon', '', 'Polished muffler, chrome tips', '- Muffler with valve
- Control box
- 2 key-fob remotes
- Vacuum hose
- Power cable', 'The muffler must be fitted by an exhaust professional. Share your car model and pipe diameter with our team to confirm the size.', 'Exhaust modifications must comply with the noise and emission rules that apply to your vehicle. Please check before fitting.', false, 73),
  ('Borla Valvetronic Exhaust, Single Tip', 'EAC-01074', 'borla-valvetronic-exhaust-single', 'valvetronic-exhaust-systems', 'Remote-controlled valvetronic muffler with a single polished outlet and Borla branding.', 'Open the valve for a fuller sound or close it for quieter driving.', '', 'Polished', '- Muffler with valve
- Control box
- 2 key-fob remotes
- Vacuum hose
- Power cable', 'The muffler must be fitted by an exhaust professional. Share your car model and pipe diameter with our team to confirm the size.', 'Exhaust modifications must comply with the noise and emission rules that apply to your vehicle. Please check before fitting.', false, 74),
  ('Borla Spitfire Exhaust, Dual Tip', 'EAC-01075', 'borla-spitfire-exhaust', 'valvetronic-exhaust-systems', 'Polished muffler with two long straight outlets and Borla branding.', 'Long twin pipes for a bold look at the rear.', '', 'Polished', '', 'The muffler must be fitted by an exhaust professional. Share your car model and pipe diameter with our team to confirm the size.', 'Exhaust modifications must comply with the noise and emission rules that apply to your vehicle. Please check before fitting.', false, 75),
  ('HKS Free Flow Muffler with DB Killer', 'EAC-01076', 'hks-free-flow-muffler-db-killer', 'single-tip-exhausts', 'Free flow muffler with a burnt blue tip, removable DB killer insert and HKS branding.', 'The DB killer insert sits in the outlet to reduce the sound level.', '', 'Burnt blue tip', '', 'Tell our team your exhaust pipe''s outer diameter so we can confirm the fit.', 'Exhaust modifications must comply with the noise and emission rules that apply to your vehicle. Please check before fitting.', false, 76),
  ('Remus Valvetronic Exhaust, T Shape Quad Setup', 'EAC-01077', 'remus-valvetronic-exhaust-t-shape', 'valvetronic-exhaust-systems', 'T-shaped remote-controlled valvetronic muffler with outlets on both sides and Remus branding.', 'Made for a quad-tip setup, with a valve on each side.', '', 'Polished', '- Muffler with valve
- Control box
- 2 key-fob remotes
- Vacuum hose
- Power cable', 'The muffler must be fitted by an exhaust professional. Share your car model and pipe diameter with our team to confirm the size.', 'Exhaust modifications must comply with the noise and emission rules that apply to your vehicle. Please check before fitting.', false, 77),
  ('Remus Valvetronic Exhaust, Dual Tip, Burnt Blue', 'EAC-01078', 'remus-valvetronic-exhaust-dual-burnt-carbon', 'valvetronic-exhaust-systems', 'Remote-controlled valvetronic muffler with twin burnt blue tips and Remus branding.', 'Open the valve for a fuller sound or close it for quieter driving.

- Listed as burnt and carbon', '', 'Polished and black muffler, burnt blue tips', '- Muffler with valve
- Control box
- 2 key-fob remotes
- Vacuum hose
- Power cable', 'The muffler must be fitted by an exhaust professional. Share your car model and pipe diameter with our team to confirm the size.', 'Exhaust modifications must comply with the noise and emission rules that apply to your vehicle. Please check before fitting.', false, 78),
  ('Remus Valvetronic Exhaust, Dual Tip, Chrome', 'EAC-01079', 'remus-valvetronic-exhaust-dual-chrome-carbon', 'valvetronic-exhaust-systems', 'Remote-controlled valvetronic muffler with twin chrome tips and Remus branding.', 'Open the valve for a fuller sound or close it for quieter driving.

- Listed as chrome and carbon', '', 'Polished muffler, chrome tips', '- Muffler with valve
- Control box
- 2 key-fob remotes
- Vacuum hose
- Power cable', 'The muffler must be fitted by an exhaust professional. Share your car model and pipe diameter with our team to confirm the size.', 'Exhaust modifications must comply with the noise and emission rules that apply to your vehicle. Please check before fitting.', false, 79),
  ('Remus Valvetronic Exhaust, Single Tip', 'EAC-01080', 'remus-valvetronic-exhaust-single', 'valvetronic-exhaust-systems', 'Remote-controlled valvetronic muffler with a single polished outlet and Remus branding.', 'Open the valve for a fuller sound or close it for quieter driving.', '', 'Polished', '- Muffler with valve
- Control box
- 2 key-fob remotes
- Vacuum hose
- Power cable', 'The muffler must be fitted by an exhaust professional. Share your car model and pipe diameter with our team to confirm the size.', 'Exhaust modifications must comply with the noise and emission rules that apply to your vehicle. Please check before fitting.', false, 80),
  ('3 Fin Rear Diffuser for Volkswagen Polo', 'EAC-01081', 'polo-3-fin-diffuser', 'rear-diffusers', 'Gloss black rear diffuser with three large fins for the Volkswagen Polo.', 'Three deep fins for a clean, sporty rear.', '', 'Gloss black', '', 'Ask our team to confirm the fit and fixing method for your car. Professional fitting is recommended.', '', false, 81),
  ('5 Fin Rear Diffuser for Volkswagen Polo', 'EAC-01082', 'polo-5-fin-diffuser', 'rear-diffusers', 'Black rear diffuser with five fins for the Volkswagen Polo.', 'Shown fitted on two customer cars.', '', 'Black', '', 'Ask our team to confirm the fit and fixing method for your car. Professional fitting is recommended.', '', false, 82),
  ('6 Fin Rear Diffuser for Volkswagen Polo', 'EAC-01083', 'polo-6-fin-diffuser', 'rear-diffusers', 'Gloss black rear diffuser with six fins and a red centre light for the Volkswagen Polo.', 'Wraps around the lower rear bumper, with a red light in the middle.', '', 'Gloss black', '', 'Ask our team to confirm the fit and fixing method for your car. Professional fitting is recommended.', '', false, 83),
  ('Batman Style Mirror Caps for Volkswagen Polo', 'EAC-01084', 'polo-batman-mirror-caps', 'exterior-trims', 'Pair of gloss black Batman style mirror caps for the Volkswagen Polo.', 'Pointed inner edges give the mirrors a sharper shape.', '', 'Gloss black', '- 1 left cap
- 1 right cap', 'Ask our team to confirm the fit and fixing method for your car. Professional fitting is recommended.', '', false, 84),
  ('Headlight Eyelids for Volkswagen Polo', 'EAC-01085', 'polo-headlight-eyelids', 'exterior-trims', 'Black eyelids that sit above the headlights of the Volkswagen Polo.', 'A small change that gives the front a more focused look.', '', 'Black', '- 1 left eyelid
- 1 right eyelid', 'Ask our team to confirm the fit and fixing method for your car. Professional fitting is recommended.', '', false, 85),
  ('GTI Style Body Kit for Volkswagen Polo', 'EAC-01086', 'polo-gti-body-kit', 'full-car-body-kits', 'Complete GTI style body kit for the Volkswagen Polo with bumpers, grille, lamps and side skirts.', 'Everything you see in the photo, including GT type side skirts.', '', 'Unpainted', '- Front bumper
- Rear bumper with diffuser
- GTI style grille
- Fog lamps and trims
- GT type side skirts', 'Painting and professional fitting are needed. Ask our team to confirm the exact parts included for your car.', '', false, 86),
  ('Carbon Fibre Bonnet for Volkswagen Polo', 'EAC-01087', 'polo-carbon-fibre-bonnet', 'bonnets', 'Vented carbon fibre bonnet for the Volkswagen Polo.', 'A visible carbon weave with a centre scoop and side vents.', 'Carbon fibre', 'Gloss carbon', '', 'Must be fitted and aligned by a professional, with the bonnet latch checked before driving. Ask our team to confirm the fit for your car.', '', false, 87),
  ('Q2 Style Tail Lamps for Volkswagen Polo', 'EAC-01088', 'polo-q2-style-tail-lamps', 'headlights-and-tail-lights', 'Dark tail lamps with a Q2 style red light pattern for the Volkswagen Polo.', 'A bold light signature, shown fitted on a white Polo.', '', 'Smoked', '', 'Ask our team to confirm the connector and fit for your car. Electrical fitting by a professional is recommended.', 'Lamp colour, brightness and alignment must comply with the rules that apply to your vehicle.', false, 88),
  ('Replacement Logo Set for Volkswagen Polo', 'EAC-01089', 'polo-replacement-logos', 'exterior-trims', 'Front and rear logo set for the 2011 to 2018 Volkswagen Polo, in gloss black or carbon-look.', 'Swap the chrome logos for a darker finish.

- Choose gloss black or carbon-look', '', 'Gloss black or carbon-look', '- 1 large logo
- 1 small logo', 'Ask our team to confirm the fit and fixing method for your car. Professional fitting is recommended.', '', false, 89),
  ('Front Splitter for Volkswagen Polo', 'EAC-01090', 'polo-specific-front-splitter', 'splitters', 'Front splitter shaped for the Volkswagen Polo, in gloss black or carbon-look.', 'Follows the shape of the Polo front bumper.

- Choose gloss black or carbon-look', '', 'Gloss black or carbon-look', '', 'Ask our team to confirm the fit and fixing method for your car. Professional fitting is recommended.', '', false, 90),
  ('Redline Headlamps for Volkswagen Polo', 'EAC-01091', 'polo-redline-headlamps', 'headlights-and-tail-lights', 'Black-housing projector style headlamps with a red line for the Volkswagen Polo.', 'Twin U-shaped light design with a GTI-inspired red line.', '', 'Black housing with red line', '- Left and right lamps', 'Ask our team to confirm the connector and fit for your car. Electrical fitting by a professional is recommended.', 'Lamp colour, brightness and alignment must comply with the rules that apply to your vehicle.', false, 91),
  ('Silverline Headlamps for Volkswagen Polo', 'EAC-01092', 'polo-silverline-headlamps', 'headlights-and-tail-lights', 'Projector style headlamps with a silver line for the Volkswagen Polo.', 'Twin U-shaped light design with a clean silver line. Watch the video to see it lit.', '', 'Black housing with silver line', '', 'Ask our team to confirm the connector and fit for your car. Electrical fitting by a professional is recommended.', 'Lamp colour, brightness and alignment must comply with the rules that apply to your vehicle.', false, 92),
  ('Window Louvres for Volkswagen Polo', 'EAC-01093', 'polo-window-louvres', 'exterior-trims', 'Pair of gloss black rear side window louvres for the 2011 to 2018 Volkswagen Polo.', 'Slatted covers that add a muscle car touch to the rear windows.', '', 'Gloss black', '- 1 left louvre
- 1 right louvre', 'Ask our team to confirm the fit and fixing method for your car. Professional fitting is recommended.', '', false, 93),
  ('WRC Style Body Kit for Volkswagen Polo', 'EAC-01094', 'polo-wrc-body-kit', 'full-car-body-kits', 'Complete WRC style conversion kit for the Volkswagen Polo with bumpers, grille and side skirts.', 'A rally-inspired transformation for the Polo.', '', 'Unpainted', '- Front bumper
- Rear bumper
- Grille
- Side skirts
- Fog lamps and trims shown', 'Painting and professional fitting are needed. Ask our team to confirm the exact parts included for your car.', '', false, 94),
  ('Batman Style Mirror Caps for Virtus and Slavia', 'EAC-01095', 'virtus-slavia-mirror-caps', 'exterior-trims', 'Pair of Batman style mirror caps for the Volkswagen Virtus and Skoda Slavia, in gloss black or carbon-look.', 'Pointed inner edges give the mirrors a sharper shape.

- Choose gloss black or carbon finish', '', 'Gloss black or carbon finish', '- 1 left cap
- 1 right cap', 'Ask our team to confirm the fit and fixing method for your car. Professional fitting is recommended.', '', false, 95),
  ('4 Fin Rear Diffuser for Volkswagen Virtus', 'EAC-01096', 'virtus-4-fin-diffuser', 'rear-diffusers', 'Three-piece gloss black rear diffuser with four fins for the Volkswagen Virtus.', 'A centre section with matching corner pieces.', '', 'Gloss black', '- 1 centre section
- 2 corner sections', 'Ask our team to confirm the fit and fixing method for your car. Professional fitting is recommended.', '', false, 96),
  ('Ducktail Spoiler for Virtus and Slavia', 'EAC-01097', 'virtus-slavia-ducktail-spoiler', 'spoilers', 'Gloss black ducktail boot spoiler for the Volkswagen Virtus and Skoda Slavia.', 'A raised edge that follows the boot line. Shown fitted on a Skoda Slavia.', '', 'Gloss black', '', 'Ask our team to confirm the fit and fixing method for your car. Professional fitting is recommended.', '', false, 97),
  ('Fog Lamp Covers for Volkswagen Virtus', 'EAC-01098', 'virtus-fog-lamp-covers', 'exterior-trims', 'Pair of gloss black ABS fog lamp covers for the Volkswagen Virtus.', 'Frames the fog lamps with slim blades. Shown fitted and off the car.', 'ABS', 'Gloss black', '- 1 left cover
- 1 right cover', 'Ask our team to confirm the fit and fixing method for your car. Professional fitting is recommended.', '', false, 98),
  ('Logo Set for Volkswagen Virtus, Black and Carbon', 'EAC-01099', 'virtus-logo-set-black-carbon', 'exterior-trims', 'Front and rear logo set for the Volkswagen Virtus in gloss black with carbon pattern.', 'Swap the chrome logos for a darker finish.', '', 'Gloss black with carbon pattern', '- 1 large logo
- 1 small logo', 'Ask our team to confirm the fit and fixing method for your car. Professional fitting is recommended.', '', false, 99),
  ('Logo Set for Volkswagen Virtus, Full Carbon Pattern', 'EAC-01100', 'virtus-logo-set-full-carbon', 'exterior-trims', 'Front and rear logo set for the Volkswagen Virtus in a full carbon pattern.', 'Swap the chrome logos for a carbon pattern.', '', 'Full carbon pattern', '- 1 large logo
- 1 small logo', 'Ask our team to confirm the fit and fixing method for your car. Professional fitting is recommended.', '', false, 100),
  ('M4 Style Lip Spoiler for Volkswagen Virtus', 'EAC-01101', 'virtus-m4-style-lip-spoiler', 'spoilers', 'Gloss black M4 style boot lip spoiler for the Volkswagen Virtus.', 'A slim lip with raised ends. Shown fitted and off the car.', '', 'Gloss black', '', 'Ask our team to confirm the fit and fixing method for your car. Professional fitting is recommended.', '', false, 101),
  ('Roof Spoiler for Volkswagen Virtus', 'EAC-01102', 'virtus-roof-spoiler', 'spoilers', 'Gloss black roof spoiler that sits above the rear window of the Volkswagen Virtus.', 'A slim blade that extends the roof line.', '', 'Gloss black', '', 'Ask our team to confirm the fit and fixing method for your car. Professional fitting is recommended.', '', false, 102),
  ('Front Splitter for Volkswagen Virtus', 'EAC-01103', 'virtus-front-splitter', 'splitters', 'Gloss black front splitter shaped for the Volkswagen Virtus.', 'Follows the shape of the Virtus front bumper. Also available with matching side skirts.', '', 'Gloss black', '', 'Ask our team to confirm the fit and fixing method for your car. Professional fitting is recommended.', '', false, 103),
  ('Side Skirts for Volkswagen Virtus', 'EAC-01104', 'virtus-side-skirts', 'side-skirts', 'Pair of gloss black side skirts shaped for the Volkswagen Virtus.', 'Lowers the look of the car from the side. Also available with the matching front splitter.', '', 'Gloss black', '- 1 left skirt
- 1 right skirt', 'Ask our team to confirm the fit and fixing method for your car. Professional fitting is recommended.', '', false, 104),
  ('GT Steering Badge for Volkswagen Virtus', 'EAC-01105', 'virtus-steering-gt-badge', 'interior-trims', 'GT badge trim for the lower spoke of the Volkswagen Virtus steering wheel, in red or carbon pattern.', 'A small detail you see on every drive.

- Choose gloss black with red edge or carbon pattern', '', 'Black with red edge, or carbon pattern', '', 'Ask our team to confirm the fit and fixing method for your car. Professional fitting is recommended.', '', false, 105),
  ('Window Louvres for Volkswagen Virtus', 'EAC-01106', 'virtus-window-louvres', 'exterior-trims', 'Pair of gloss black rear quarter window louvres for the Volkswagen Virtus.', 'Slatted covers for the small rear windows. Shown fitted and off the car.', '', 'Gloss black', '- 1 left louvre
- 1 right louvre', 'Ask our team to confirm the fit and fixing method for your car. Professional fitting is recommended.', '', false, 106)
) v(name, sku, slug, cat, short, description, material, colour, pack, install, road, uni, n) join public.categories c on c.slug = v.cat
on conflict do nothing;

insert into public.product_specifications (product_id, label, value, sort_order)
select p.id, v.label, v.value, v.n from (values
  ('universal-side-skirts-240cm-black-red', 'Listed size', '240 cm', 1),
  ('universal-side-skirts-gloss-black', 'Length options', '120 cm or 75 cm', 1),
  ('gloss-black-splitter-set-of-5', 'Pieces', '5', 1),
  ('gloss-black-splitter-set-red-edge', 'Pieces', '5', 1),
  ('carbon-finish-splitter-set-of-5', 'Pieces', '5', 1),
  ('universal-6-fin-diffuser-small', 'Fins', '6', 1),
  ('universal-7-fin-diffuser', 'Fins', '7', 1),
  ('ford-endeavour-carbon-fibre-steering-wheel', 'Shape', 'Flat bottom', 1),
  ('mahindra-thar-carbon-fibre-steering-wheel', 'Shape', 'Flat bottom', 1),
  ('suzuki-swift-carbon-look-steering-wheel', 'Shape', 'Flat bottom', 1),
  ('suzuki-swift-carbon-fibre-steering-wheel-rpm', 'Shape', 'Flat bottom', 1),
  ('suzuki-swift-carbon-fibre-steering-wheel-rpm', 'Shift lights', 'Yes', 2),
  ('suzuki-swift-carbon-fibre-steering-wheel', 'Shape', 'Flat bottom', 1),
  ('suzuki-swift-carbon-fibre-steering-wheel', 'Shift lights', 'No', 2),
  ('toyota-gr-lc300-carbon-look-steering-wheel', 'Style', 'LC300 GR', 1),
  ('toyota-lc250-carbon-look-steering-wheel', 'Style', 'LC250', 1),
  ('toyota-gr-lc300-carbon-fibre-steering-wheel', 'Style', 'LC300 GR', 1),
  ('volkswagen-polo-carbon-look-steering-wheel', 'Shape', 'Flat bottom', 1),
  ('volkswagen-polo-carbon-fibre-steering-wheel', 'Shape', 'Flat bottom', 1),
  ('volkswagen-polo-carbon-fibre-steering-wheel', 'Shift lights', 'No', 2),
  ('volkswagen-polo-carbon-fibre-steering-wheel-rpm', 'Shape', 'Flat bottom', 1),
  ('volkswagen-polo-carbon-fibre-steering-wheel-rpm', 'Shift lights', 'Yes', 2),
  ('volkswagen-virtus-carbon-fibre-steering-wheel', 'Shape', 'Flat bottom', 1),
  ('akrapovic-dual-exhaust-tip-carbon-fibre', 'Outlets', '2, round', 1),
  ('akrapovic-dual-exhaust-tips-carbon-pair', 'Outlets', '4, round', 1),
  ('akrapovic-dual-exhaust-tips-forged-carbon-pair', 'Outlets', '4, round', 1),
  ('akrapovic-single-exhaust-tip-coloured-forged-carbon', 'Outlets', '1, round', 1),
  ('akrapovic-single-exhaust-tip-carbon-fibre', 'Outlets', '1, round', 1),
  ('hks-dual-exhaust-tip-burnt-gold', 'Outlets', '2, round', 1),
  ('hks-dual-exhaust-tip-burnt-gold', 'Version', 'V1', 2),
  ('hks-dual-exhaust-tip-rainbow', 'Outlets', '2, round', 1),
  ('hks-dual-exhaust-tip-rainbow', 'Version', 'V2', 2),
  ('hks-dual-exhaust-tip-black-chrome-round', 'Outlets', '2, round', 1),
  ('hks-dual-exhaust-tip-black-chrome-round', 'Version', 'V3', 2),
  ('hks-dual-exhaust-tip-black-chrome-square', 'Outlets', '2, squared oval', 1),
  ('universal-conical-air-filter-kit-metal-pipe', 'Filter height', '155 mm', 1),
  ('universal-conical-air-filter-kit-metal-pipe', 'Filter inlet', '77 mm', 2),
  ('universal-conical-air-filter-kit-metal-pipe', 'Pipe outer diameter', '75.5 mm', 3),
  ('universal-conical-air-filter-kit-metal-pipe', 'Hose length', '500 mm', 4),
  ('borla-valvetronic-exhaust-dual-black-chrome', 'Outlets', '2', 1),
  ('borla-valvetronic-exhaust-dual-black-chrome', 'Control', 'Wireless remote', 2),
  ('borla-valvetronic-exhaust-dual-burnt-carbon', 'Outlets', '2', 1),
  ('borla-valvetronic-exhaust-dual-burnt-carbon', 'Control', 'Wireless remote', 2),
  ('borla-valvetronic-exhaust-dual-chrome-carbon', 'Outlets', '2', 1),
  ('borla-valvetronic-exhaust-dual-chrome-carbon', 'Control', 'Wireless remote', 2),
  ('borla-valvetronic-exhaust-single', 'Outlets', '1', 1),
  ('borla-valvetronic-exhaust-single', 'Control', 'Wireless remote', 2),
  ('borla-spitfire-exhaust', 'Outlets', '2', 1),
  ('hks-free-flow-muffler-db-killer', 'Outlets', '1, round', 1),
  ('remus-valvetronic-exhaust-t-shape', 'Layout', 'T shape, both sides', 1),
  ('remus-valvetronic-exhaust-t-shape', 'Control', 'Wireless remote', 2),
  ('remus-valvetronic-exhaust-dual-burnt-carbon', 'Outlets', '2', 1),
  ('remus-valvetronic-exhaust-dual-burnt-carbon', 'Control', 'Wireless remote', 2),
  ('remus-valvetronic-exhaust-dual-chrome-carbon', 'Outlets', '2', 1),
  ('remus-valvetronic-exhaust-dual-chrome-carbon', 'Control', 'Wireless remote', 2),
  ('remus-valvetronic-exhaust-single', 'Outlets', '1', 1),
  ('remus-valvetronic-exhaust-single', 'Control', 'Wireless remote', 2),
  ('polo-3-fin-diffuser', 'Fins', '3', 1),
  ('polo-5-fin-diffuser', 'Fins', '5', 1),
  ('polo-6-fin-diffuser', 'Fins', '6', 1),
  ('virtus-4-fin-diffuser', 'Fins', '4', 1)
) v(slug, label, value, n) join public.products p on p.slug = v.slug
where not exists (select 1 from public.product_specifications s where s.product_id = p.id and s.label = v.label);

insert into public.product_media (product_id, media_id, role, sort_order, is_cover)
select p.id, v.media::uuid, v.role::public.media_role, v.n, v.cover from (values
  ('universal-side-skirts-240cm-black-red', '00000000-0000-4000-a000-000000200001', 'photo', 1, true),
  ('universal-side-skirts-240cm-black-red', '00000000-0000-4000-a000-000000200000', 'photo', 2, false),
  ('universal-side-skirts-gloss-black', '00000000-0000-4000-a000-000000200007', 'photo', 1, true),
  ('gloss-black-splitter-set-of-5', '00000000-0000-4000-a000-000000200011', 'photo', 1, true),
  ('gloss-black-splitter-set-of-5', '00000000-0000-4000-a000-000000200002', 'photo', 2, false),
  ('gloss-black-splitter-set-red-edge', '00000000-0000-4000-a000-000000200012', 'photo', 1, true),
  ('carbon-finish-splitter-set-of-5', '00000000-0000-4000-a000-000000200008', 'photo', 1, true),
  ('front-rocket-splitter-gloss-black', '00000000-0000-4000-a000-000000200010', 'photo', 1, true),
  ('front-rocket-splitter-gloss-black', '00000000-0000-4000-a000-000000200009', 'photo', 2, false),
  ('fish-cut-rear-bumper-skirts', '00000000-0000-4000-a000-000000200003', 'photo', 1, true),
  ('fish-cut-rear-bumper-skirts', '00000000-0000-4000-a000-000000200004', 'photo', 2, false),
  ('universal-rear-bumper-canards', '00000000-0000-4000-a000-000000200006', 'photo', 1, true),
  ('universal-rear-bumper-canards', '00000000-0000-4000-a000-000000200005', 'photo', 2, false),
  ('universal-6-fin-diffuser-small', '00000000-0000-4000-a000-000000200017', 'photo', 1, true),
  ('universal-7-fin-diffuser', '00000000-0000-4000-a000-000000200018', 'photo', 1, true),
  ('universal-7-fin-diffuser', '00000000-0000-4000-a000-000000200216', 'photo', 2, false),
  ('sedan-gt-wing-spoiler', '00000000-0000-4000-a000-000000200020', 'photo', 1, true),
  ('sedan-gt-wing-spoiler', '00000000-0000-4000-a000-000000200019', 'photo', 2, false),
  ('hatchback-spoiler-baleno-fronx', '00000000-0000-4000-a000-000000200024', 'photo', 1, true),
  ('hatchback-spoiler-baleno-fronx', '00000000-0000-4000-a000-000000200022', 'photo', 2, false),
  ('hatchback-spoiler-baleno-fronx', '00000000-0000-4000-a000-000000200021', 'photo', 3, false),
  ('batman-spoiler-suzuki-swift', '00000000-0000-4000-a000-000000200073', 'photo', 1, true),
  ('batman-spoiler-volkswagen-polo', '00000000-0000-4000-a000-000000200196', 'photo', 1, true),
  ('mammoth-big-wing-spoiler', '00000000-0000-4000-a000-000000200026', 'photo', 1, true),
  ('mammoth-big-wing-spoiler', '00000000-0000-4000-a000-000000200027', 'photo', 2, false),
  ('mammoth-big-wing-spoiler', '00000000-0000-4000-a000-000000200028', 'photo', 3, false),
  ('swift-double-monster-spoiler', '00000000-0000-4000-a000-000000200093', 'photo', 1, true),
  ('swift-double-monster-spoiler', '00000000-0000-4000-a000-000000200094', 'photo', 2, false),
  ('universal-hatchback-sleek-spoiler', '00000000-0000-4000-a000-000000200031', 'photo', 1, true),
  ('v-cut-sedan-spoiler', '00000000-0000-4000-a000-000000200037', 'photo', 1, true),
  ('v-cut-sedan-spoiler', '00000000-0000-4000-a000-000000200035', 'photo', 2, false),
  ('v-cut-sedan-spoiler', '00000000-0000-4000-a000-000000200038', 'photo', 3, false),
  ('ford-endeavour-carbon-fibre-steering-wheel', '00000000-0000-4000-a000-000000200040', 'photo', 1, true),
  ('mahindra-thar-carbon-fibre-steering-wheel', '00000000-0000-4000-a000-000000200041', 'photo', 1, true),
  ('suzuki-swift-carbon-look-steering-wheel', '00000000-0000-4000-a000-000000200042', 'photo', 1, true),
  ('suzuki-swift-carbon-fibre-steering-wheel-rpm', '00000000-0000-4000-a000-000000200044', 'photo', 1, true),
  ('suzuki-swift-carbon-fibre-steering-wheel-rpm', '00000000-0000-4000-a000-000000200043', 'photo', 2, false),
  ('suzuki-swift-carbon-fibre-steering-wheel', '00000000-0000-4000-a000-000000200045', 'photo', 1, true),
  ('toyota-gr-lc300-carbon-look-steering-wheel', '00000000-0000-4000-a000-000000200046', 'photo', 1, true),
  ('toyota-gr-lc300-carbon-look-steering-wheel', '00000000-0000-4000-a000-000000200048', 'photo', 2, false),
  ('toyota-lc250-carbon-look-steering-wheel', '00000000-0000-4000-a000-000000200047', 'photo', 1, true),
  ('toyota-gr-lc300-carbon-fibre-steering-wheel', '00000000-0000-4000-a000-000000200049', 'photo', 1, true),
  ('volkswagen-polo-carbon-look-steering-wheel', '00000000-0000-4000-a000-000000200050', 'photo', 1, true),
  ('volkswagen-polo-carbon-fibre-steering-wheel', '00000000-0000-4000-a000-000000200051', 'photo', 1, true),
  ('volkswagen-polo-carbon-fibre-steering-wheel-rpm', '00000000-0000-4000-a000-000000200052', 'photo', 1, true),
  ('volkswagen-virtus-carbon-fibre-steering-wheel', '00000000-0000-4000-a000-000000200054', 'photo', 1, true),
  ('volkswagen-virtus-carbon-fibre-steering-wheel', '00000000-0000-4000-a000-000000200053', 'photo', 2, false),
  ('honda-civic-2020-mugen-wide-body-kit', '00000000-0000-4000-a000-000000200055', 'photo', 1, true),
  ('honda-civic-mugen-rr-body-kit', '00000000-0000-4000-a000-000000200065', 'photo', 1, true),
  ('honda-civic-mugen-rr-body-kit', '00000000-0000-4000-a000-000000200061', 'photo', 2, false),
  ('honda-civic-mugen-rr-body-kit', '00000000-0000-4000-a000-000000200062', 'photo', 3, false),
  ('honda-civic-2010-headlights', '00000000-0000-4000-a000-000000200060', 'photo', 1, true),
  ('honda-civic-2010-headlights', '00000000-0000-4000-a000-000000201059', 'photo', 2, false),
  ('honda-civic-2010-tail-lights', '00000000-0000-4000-a000-000000200066', 'photo', 1, true),
  ('honda-civic-2010-tail-lights', '00000000-0000-4000-a000-000000202059', 'photo', 2, false),
  ('suzuki-swift-c-style-tail-lamps', '00000000-0000-4000-a000-000000200072', 'photo', 1, true),
  ('suzuki-swift-mercedes-style-tail-lamps', '00000000-0000-4000-a000-000000200075', 'photo', 1, true),
  ('suzuki-swift-mercedes-style-tail-lamps', '00000000-0000-4000-a000-000000201076', 'photo', 2, false),
  ('suzuki-swift-carbon-fibre-bonnet', '00000000-0000-4000-a000-000000200082', 'photo', 1, true),
  ('suzuki-swift-carbon-fibre-bonnet', '00000000-0000-4000-a000-000000200079', 'photo', 2, false),
  ('suzuki-swift-carbon-fibre-bonnet', '00000000-0000-4000-a000-000000200080', 'photo', 3, false),
  ('suzuki-swift-carbon-fibre-bonnet', '00000000-0000-4000-a000-000000200081', 'photo', 4, false),
  ('suzuki-swift-rs-body-kit', '00000000-0000-4000-a000-000000200088', 'photo', 1, true),
  ('suzuki-swift-rs-body-kit', '00000000-0000-4000-a000-000000201084', 'photo', 2, false),
  ('suzuki-swift-rs-grille', '00000000-0000-4000-a000-000000200089', 'photo', 1, true),
  ('suzuki-swift-taiwan-headlamps', '00000000-0000-4000-a000-000000200091', 'photo', 1, true),
  ('suzuki-swift-taiwan-headlamps', '00000000-0000-4000-a000-000000200090', 'photo', 2, false),
  ('suzuki-swift-batman-mirror-caps', '00000000-0000-4000-a000-000000200092', 'photo', 1, true),
  ('akrapovic-dual-exhaust-tip-carbon-fibre', '00000000-0000-4000-a000-000000200104', 'photo', 1, true),
  ('akrapovic-dual-exhaust-tip-carbon-fibre', '00000000-0000-4000-a000-000000200095', 'photo', 2, false),
  ('akrapovic-dual-exhaust-tips-carbon-pair', '00000000-0000-4000-a000-000000200096', 'photo', 1, true),
  ('akrapovic-dual-exhaust-tips-forged-carbon-pair', '00000000-0000-4000-a000-000000200103', 'photo', 1, true),
  ('akrapovic-single-exhaust-tip-coloured-forged-carbon', '00000000-0000-4000-a000-000000200100', 'photo', 1, true),
  ('akrapovic-single-exhaust-tip-coloured-forged-carbon', '00000000-0000-4000-a000-000000200097', 'photo', 2, false),
  ('akrapovic-single-exhaust-tip-coloured-forged-carbon', '00000000-0000-4000-a000-000000200098', 'photo', 3, false),
  ('akrapovic-single-exhaust-tip-coloured-forged-carbon', '00000000-0000-4000-a000-000000200099', 'photo', 4, false),
  ('akrapovic-single-exhaust-tip-coloured-forged-carbon', '00000000-0000-4000-a000-000000200101', 'photo', 5, false),
  ('akrapovic-single-exhaust-tip-carbon-fibre', '00000000-0000-4000-a000-000000200105', 'photo', 1, true),
  ('hks-dual-exhaust-tip-burnt-gold', '00000000-0000-4000-a000-000000200107', 'photo', 1, true),
  ('hks-dual-exhaust-tip-rainbow', '00000000-0000-4000-a000-000000200108', 'photo', 1, true),
  ('hks-dual-exhaust-tip-black-chrome-round', '00000000-0000-4000-a000-000000200109', 'photo', 1, true),
  ('hks-dual-exhaust-tip-black-chrome-square', '00000000-0000-4000-a000-000000200110', 'photo', 1, true),
  ('universal-conical-air-filter-kit-metal-pipe', '00000000-0000-4000-a000-000000200112', 'photo', 1, true),
  ('universal-conical-air-filter-kit-metal-pipe', '00000000-0000-4000-a000-000000200113', 'photo', 2, false),
  ('flexible-air-intake-pipe', '00000000-0000-4000-a000-000000200114', 'photo', 1, true),
  ('hks-mushroom-air-filter', '00000000-0000-4000-a000-000000200115', 'photo', 1, true),
  ('kn-apollo-air-filter', '00000000-0000-4000-a000-000000200120', 'photo', 1, true),
  ('kn-apollo-air-filter', '00000000-0000-4000-a000-000000200117', 'photo', 2, false),
  ('kn-apollo-air-filter', '00000000-0000-4000-a000-000000200118', 'photo', 3, false),
  ('kn-apollo-air-filter', '00000000-0000-4000-a000-000000200119', 'photo', 4, false),
  ('kn-apollo-air-filter', '00000000-0000-4000-a000-000000200116', 'photo', 5, false),
  ('kn-apollo-air-filter', '00000000-0000-4000-a000-000000200121', 'photo', 6, false),
  ('carbon-fibre-air-intake-kit', '00000000-0000-4000-a000-000000200134', 'photo', 1, true),
  ('carbon-fibre-air-intake-kit', '00000000-0000-4000-a000-000000200133', 'photo', 2, false),
  ('carbon-fibre-air-intake-kit', '00000000-0000-4000-a000-000000200135', 'photo', 3, false),
  ('universal-conical-air-filter', '00000000-0000-4000-a000-000000200137', 'photo', 1, true),
  ('universal-conical-air-filter', '00000000-0000-4000-a000-000000200138', 'photo', 2, false),
  ('universal-conical-air-filter', '00000000-0000-4000-a000-000000200136', 'photo', 3, false),
  ('borla-valvetronic-exhaust-dual-black-chrome', '00000000-0000-4000-a000-000000200162', 'photo', 1, true),
  ('borla-valvetronic-exhaust-dual-burnt-carbon', '00000000-0000-4000-a000-000000200164', 'photo', 1, true),
  ('borla-valvetronic-exhaust-dual-burnt-carbon', '00000000-0000-4000-a000-000000200163', 'photo', 2, false),
  ('borla-valvetronic-exhaust-dual-chrome-carbon', '00000000-0000-4000-a000-000000200166', 'photo', 1, true),
  ('borla-valvetronic-exhaust-dual-chrome-carbon', '00000000-0000-4000-a000-000000200165', 'photo', 2, false),
  ('borla-valvetronic-exhaust-single', '00000000-0000-4000-a000-000000200168', 'photo', 1, true),
  ('borla-valvetronic-exhaust-single', '00000000-0000-4000-a000-000000200167', 'photo', 2, false),
  ('borla-spitfire-exhaust', '00000000-0000-4000-a000-000000200169', 'photo', 1, true),
  ('hks-free-flow-muffler-db-killer', '00000000-0000-4000-a000-000000200172', 'photo', 1, true),
  ('hks-free-flow-muffler-db-killer', '00000000-0000-4000-a000-000000200170', 'photo', 2, false),
  ('hks-free-flow-muffler-db-killer', '00000000-0000-4000-a000-000000200171', 'photo', 3, false),
  ('remus-valvetronic-exhaust-t-shape', '00000000-0000-4000-a000-000000200173', 'photo', 1, true),
  ('remus-valvetronic-exhaust-t-shape', '00000000-0000-4000-a000-000000200174', 'photo', 2, false),
  ('remus-valvetronic-exhaust-dual-burnt-carbon', '00000000-0000-4000-a000-000000200175', 'photo', 1, true),
  ('remus-valvetronic-exhaust-dual-chrome-carbon', '00000000-0000-4000-a000-000000200176', 'photo', 1, true),
  ('remus-valvetronic-exhaust-single', '00000000-0000-4000-a000-000000200177', 'photo', 1, true),
  ('remus-valvetronic-exhaust-single', '00000000-0000-4000-a000-000000200178', 'photo', 2, false),
  ('polo-3-fin-diffuser', '00000000-0000-4000-a000-000000200187', 'photo', 1, true),
  ('polo-5-fin-diffuser', '00000000-0000-4000-a000-000000200190', 'photo', 1, true),
  ('polo-5-fin-diffuser', '00000000-0000-4000-a000-000000200189', 'photo', 2, false),
  ('polo-6-fin-diffuser', '00000000-0000-4000-a000-000000200191', 'photo', 1, true),
  ('polo-6-fin-diffuser', '00000000-0000-4000-a000-000000200192', 'photo', 2, false),
  ('polo-batman-mirror-caps', '00000000-0000-4000-a000-000000200195', 'photo', 1, true),
  ('polo-headlight-eyelids', '00000000-0000-4000-a000-000000200198', 'photo', 1, true),
  ('polo-gti-body-kit', '00000000-0000-4000-a000-000000200199', 'photo', 1, true),
  ('polo-carbon-fibre-bonnet', '00000000-0000-4000-a000-000000200200', 'photo', 1, true),
  ('polo-carbon-fibre-bonnet', '00000000-0000-4000-a000-000000200202', 'photo', 2, false),
  ('polo-q2-style-tail-lamps', '00000000-0000-4000-a000-000000200206', 'photo', 1, true),
  ('polo-replacement-logos', '00000000-0000-4000-a000-000000200207', 'photo', 1, true),
  ('polo-replacement-logos', '00000000-0000-4000-a000-000000200208', 'photo', 2, false),
  ('polo-specific-front-splitter', '00000000-0000-4000-a000-000000200209', 'photo', 1, true),
  ('polo-redline-headlamps', '00000000-0000-4000-a000-000000200211', 'photo', 1, true),
  ('polo-redline-headlamps', '00000000-0000-4000-a000-000000200210', 'photo', 2, false),
  ('polo-silverline-headlamps', '00000000-0000-4000-a000-000000201212', 'photo', 1, true),
  ('polo-window-louvres', '00000000-0000-4000-a000-000000200213', 'photo', 1, true),
  ('polo-wrc-body-kit', '00000000-0000-4000-a000-000000200214', 'photo', 1, true),
  ('virtus-slavia-mirror-caps', '00000000-0000-4000-a000-000000200219', 'photo', 1, true),
  ('virtus-slavia-mirror-caps', '00000000-0000-4000-a000-000000200218', 'photo', 2, false),
  ('virtus-4-fin-diffuser', '00000000-0000-4000-a000-000000200220', 'photo', 1, true),
  ('virtus-slavia-ducktail-spoiler', '00000000-0000-4000-a000-000000201221', 'photo', 1, true),
  ('virtus-fog-lamp-covers', '00000000-0000-4000-a000-000000200237', 'photo', 1, true),
  ('virtus-logo-set-black-carbon', '00000000-0000-4000-a000-000000200223', 'photo', 1, true),
  ('virtus-logo-set-full-carbon', '00000000-0000-4000-a000-000000200224', 'photo', 1, true),
  ('virtus-m4-style-lip-spoiler', '00000000-0000-4000-a000-000000200225', 'photo', 1, true),
  ('virtus-m4-style-lip-spoiler', '00000000-0000-4000-a000-000000200216', 'photo', 2, false),
  ('virtus-roof-spoiler', '00000000-0000-4000-a000-000000200226', 'photo', 1, true),
  ('virtus-front-splitter', '00000000-0000-4000-a000-000000200227', 'photo', 1, true),
  ('virtus-front-splitter', '00000000-0000-4000-a000-000000200229', 'photo', 2, false),
  ('virtus-side-skirts', '00000000-0000-4000-a000-000000200230', 'photo', 1, true),
  ('virtus-side-skirts', '00000000-0000-4000-a000-000000200228', 'photo', 2, false),
  ('virtus-side-skirts', '00000000-0000-4000-a000-000000200229', 'photo', 3, false),
  ('virtus-steering-gt-badge', '00000000-0000-4000-a000-000000200231', 'photo', 1, true),
  ('virtus-steering-gt-badge', '00000000-0000-4000-a000-000000200232', 'photo', 2, false),
  ('virtus-window-louvres', '00000000-0000-4000-a000-000000200235', 'photo', 1, true),
  ('virtus-window-louvres', '00000000-0000-4000-a000-000000200233', 'photo', 2, false),
  ('virtus-window-louvres', '00000000-0000-4000-a000-000000200234', 'photo', 3, false),
  ('front-splitter-side-skirt-set-black-red', '00000000-0000-4000-a000-000000200014', 'photo', 5, false),
  ('front-splitter-side-skirt-set-black-red', '00000000-0000-4000-a000-000000200013', 'photo', 6, false),
  ('front-splitter-side-skirt-set-black-red', '00000000-0000-4000-a000-000000200015', 'photo', 7, false),
  ('air-intake-kit-with-cone-filter-red', '00000000-0000-4000-a000-000000200127', 'photo', 5, false),
  ('air-intake-kit-with-cone-filter-red', '00000000-0000-4000-a000-000000200128', 'photo', 6, false),
  ('air-intake-kit-with-cone-filter-red', '00000000-0000-4000-a000-000000200129', 'photo', 7, false),
  ('air-intake-kit-with-cone-filter-red', '00000000-0000-4000-a000-000000200130', 'photo', 8, false),
  ('kn-cone-air-filter-14084-2', '00000000-0000-4000-a000-000000200126', 'photo', 5, false),
  ('remote-control-exhaust-valve-kit', '00000000-0000-4000-a000-000000200180', 'photo', 5, false),
  ('remote-control-exhaust-valve-kit', '00000000-0000-4000-a000-000000205001', 'exhaust_sound', 21, false),
  ('remote-control-exhaust-valve-kit', '00000000-0000-4000-a000-000000205002', 'demo_video', 22, false),
  ('borla-valvetronic-exhaust-single', '00000000-0000-4000-a000-000000205003', 'demo_video', 23, false),
  ('suzuki-swift-mercedes-style-tail-lamps', '00000000-0000-4000-a000-000000205004', 'demo_video', 24, false),
  ('polo-silverline-headlamps', '00000000-0000-4000-a000-000000205005', 'demo_video', 25, false),
  ('swift-double-monster-spoiler', '00000000-0000-4000-a000-000000205006', 'demo_video', 26, false)
) v(slug, media, role, n, cover) join public.products p on p.slug = v.slug
on conflict do nothing;

insert into public.product_compatibility (product_id, brand_id, model_id, year_from, year_to)
select p.id, b.id, m.id, v.y1::int, v.y2::int from (values
  ('hatchback-spoiler-baleno-fronx', 'maruti-suzuki', 'baleno', null, null),
  ('hatchback-spoiler-baleno-fronx', 'maruti-suzuki', 'fronx', null, null),
  ('batman-spoiler-suzuki-swift', 'maruti-suzuki', 'swift', 2018, 2023),
  ('batman-spoiler-volkswagen-polo', 'volkswagen', 'polo', null, null),
  ('swift-double-monster-spoiler', 'maruti-suzuki', 'swift', 2018, 2023),
  ('swift-double-monster-spoiler', 'maruti-suzuki', 'swift', 2025, 2025),
  ('ford-endeavour-carbon-fibre-steering-wheel', 'ford', 'endeavour', null, null),
  ('mahindra-thar-carbon-fibre-steering-wheel', 'mahindra', 'thar', null, null),
  ('suzuki-swift-carbon-look-steering-wheel', 'maruti-suzuki', 'swift', 2018, 2023),
  ('suzuki-swift-carbon-fibre-steering-wheel-rpm', 'maruti-suzuki', 'swift', 2018, 2023),
  ('suzuki-swift-carbon-fibre-steering-wheel', 'maruti-suzuki', 'swift', 2018, 2023),
  ('toyota-gr-lc300-carbon-look-steering-wheel', 'toyota', null, null, null),
  ('toyota-lc250-carbon-look-steering-wheel', 'toyota', null, null, null),
  ('toyota-gr-lc300-carbon-fibre-steering-wheel', 'toyota', null, null, null),
  ('volkswagen-polo-carbon-look-steering-wheel', 'volkswagen', 'polo', null, null),
  ('volkswagen-polo-carbon-fibre-steering-wheel', 'volkswagen', 'polo', null, null),
  ('volkswagen-polo-carbon-fibre-steering-wheel-rpm', 'volkswagen', 'polo', null, null),
  ('volkswagen-virtus-carbon-fibre-steering-wheel', 'volkswagen', 'virtus', null, null),
  ('honda-civic-2020-mugen-wide-body-kit', 'honda', 'civic', 2020, 2020),
  ('honda-civic-mugen-rr-body-kit', 'honda', 'civic', 2010, 2010),
  ('honda-civic-2010-headlights', 'honda', 'civic', 2010, 2010),
  ('honda-civic-2010-tail-lights', 'honda', 'civic', 2010, 2010),
  ('suzuki-swift-c-style-tail-lamps', 'maruti-suzuki', 'swift', 2018, 2023),
  ('suzuki-swift-mercedes-style-tail-lamps', 'maruti-suzuki', 'swift', 2018, 2023),
  ('suzuki-swift-carbon-fibre-bonnet', 'maruti-suzuki', 'swift', 2018, 2023),
  ('suzuki-swift-rs-body-kit', 'maruti-suzuki', 'swift', 2018, 2023),
  ('suzuki-swift-rs-grille', 'maruti-suzuki', 'swift', 2018, 2023),
  ('suzuki-swift-taiwan-headlamps', 'maruti-suzuki', 'swift', 2018, 2023),
  ('suzuki-swift-batman-mirror-caps', 'maruti-suzuki', 'swift', 2018, 2023),
  ('suzuki-swift-batman-mirror-caps', 'maruti-suzuki', 'swift', 2025, 2025),
  ('polo-3-fin-diffuser', 'volkswagen', 'polo', null, null),
  ('polo-5-fin-diffuser', 'volkswagen', 'polo', null, null),
  ('polo-6-fin-diffuser', 'volkswagen', 'polo', null, null),
  ('polo-batman-mirror-caps', 'volkswagen', 'polo', null, null),
  ('polo-headlight-eyelids', 'volkswagen', 'polo', null, null),
  ('polo-gti-body-kit', 'volkswagen', 'polo', null, null),
  ('polo-carbon-fibre-bonnet', 'volkswagen', 'polo', null, null),
  ('polo-q2-style-tail-lamps', 'volkswagen', 'polo', null, null),
  ('polo-replacement-logos', 'volkswagen', 'polo', 2011, 2018),
  ('polo-specific-front-splitter', 'volkswagen', 'polo', null, null),
  ('polo-redline-headlamps', 'volkswagen', 'polo', null, null),
  ('polo-silverline-headlamps', 'volkswagen', 'polo', null, null),
  ('polo-window-louvres', 'volkswagen', 'polo', 2011, 2018),
  ('polo-wrc-body-kit', 'volkswagen', 'polo', null, null),
  ('virtus-slavia-mirror-caps', 'volkswagen', 'virtus', null, null),
  ('virtus-slavia-mirror-caps', 'skoda', 'slavia', null, null),
  ('virtus-4-fin-diffuser', 'volkswagen', 'virtus', null, null),
  ('virtus-slavia-ducktail-spoiler', 'volkswagen', 'virtus', null, null),
  ('virtus-slavia-ducktail-spoiler', 'skoda', 'slavia', null, null),
  ('virtus-fog-lamp-covers', 'volkswagen', 'virtus', null, null),
  ('virtus-logo-set-black-carbon', 'volkswagen', 'virtus', null, null),
  ('virtus-logo-set-full-carbon', 'volkswagen', 'virtus', null, null),
  ('virtus-m4-style-lip-spoiler', 'volkswagen', 'virtus', null, null),
  ('virtus-roof-spoiler', 'volkswagen', 'virtus', null, null),
  ('virtus-front-splitter', 'volkswagen', 'virtus', null, null),
  ('virtus-side-skirts', 'volkswagen', 'virtus', null, null),
  ('virtus-steering-gt-badge', 'volkswagen', 'virtus', null, null),
  ('virtus-window-louvres', 'volkswagen', 'virtus', null, null)
) v(slug, brand, model, y1, y2) join public.products p on p.slug = v.slug join public.car_brands b on b.slug = v.brand left join public.car_models m on m.brand_id = b.id and m.slug = v.model
where not exists (select 1 from public.product_compatibility c where c.product_id = p.id and c.brand_id = b.id and c.model_id is not distinct from m.id and c.year_from is not distinct from v.y1::int);

insert into public.gallery_items (category_id, media_id, title, sort_order)
select c.id, '00000000-0000-4000-a000-000000205007', 'Valvetronic exhaust on a Volkswagen Polo', 1 from public.gallery_categories c
where c.slug = 'exhaust-sound' and not exists (select 1 from public.gallery_items g where g.media_id = '00000000-0000-4000-a000-000000205007');

-- Keep automatic SKUs ahead of the ones used above.
select setval('public.product_sku_seq', greatest((select last_value from public.product_sku_seq), 1106));

-- >>> 20261224000004_orders_shipped.sql
-- The owner's updated figure for orders shipped (December 2026).
update public.page_sections set heading = replace(heading, '1,000+', '1,200+'), body = replace(body, '1,000+', '1,200+'), items = replace(items::text, '1,000+', '1,200+')::jsonb
where concat(heading, body, items::text) like '%1,000+%';

-- >>> 20261226000001_sharper_exhaust_video.sql
-- The Polo exhaust clip was replaced by a sharper copy of the same recording.
update public.media set width = 1080, height = 1920, size_bytes = 4878680 where id = '00000000-0000-4000-a000-000000205007';

-- >>> 20261226000002_owner_terms.sql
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

-- >>> 20261226000003_no_refunds.sql
-- The owner confirmed on 26 December 2026 that no refunds are given.
update public.policy_pages set body = replace(body, E'## No returns\n\nWe do not accept returns.', E'## No returns and no refunds\n\nWe do not accept returns or give refunds. If a product is defective or wrong, we exchange it as explained below.') where slug = 'return-and-refund-policy';
update public.faqs set question = 'Can I return, exchange or get a refund for a product?', answer = 'We do not accept returns or give refunds. We exchange a product only if it is defective or you received the wrong product.' where question = 'Can I return or exchange a product?';
update public.site_settings set shipping_info = replace(shipping_info, 'No returns. We exchange', 'No returns and no refunds. We exchange') where id = 1;

-- >>> 20261226000004_refund_law.sql
-- The owner agreed to add "except where the law requires it" to the no-refund wording.
update public.policy_pages set body = replace(body, 'We do not accept returns or give refunds. If', 'We do not accept returns or give refunds, except where the law requires it. If') where slug = 'return-and-refund-policy';
update public.faqs set answer = replace(answer, 'We do not accept returns or give refunds. We', 'We do not accept returns or give refunds, except where the law requires it. We') where question like 'Can I return,%';
update public.site_settings set shipping_info = replace(shipping_info, 'No returns and no refunds. We', 'No returns and no refunds, except where the law requires it. We') where id = 1;

-- >>> 20261226000005_instagram_section.sql
-- Instagram band on the homepage. The follower count was given by the owner on 26 December 2026.
update public.page_sections set sort_order = sort_order + 1
where page = 'home' and sort_order >= 4 and not exists (select 1 from public.page_sections where page = 'home' and key = 'instagram');
insert into public.page_sections (page, key, label, heading, body, sort_order)
values ('home', 'instagram', 'Instagram', '15,000+ followers', 'Follow us on Instagram', 4)
on conflict (page, key) do nothing;

-- >>> 20261226000006_map_and_finder.sql
-- The saved Google Maps link opened directions from a fixed starting point. Point it at the business listing instead.
update public.site_settings set social_links = replace(social_links::text, 'https://maps.app.goo.gl/6kz9Uz4sz17JQvLS8',
  'https://www.google.com/maps/search/?api=1&query=Elite%20Automotive%20Concepts%2C%20J-1%2C%20W.P.%20Nagar%2C%20J%20West%20Patel%20Nagar%2C%20Patel%20Nagar%2C%20New%20Delhi%2C%20Delhi%20110008')::jsonb
where id = 1;

-- >>> 20261226000007_reviews_link.sql
-- "Read Them on Google" used the same fixed-start directions link. Open the business listing, which shows the reviews.
update public.page_sections set cta_href = 'https://www.google.com/maps/search/?api=1&query=Elite%20Automotive%20Concepts%2C%20J-1%2C%20W.P.%20Nagar%2C%20J%20West%20Patel%20Nagar%2C%20Patel%20Nagar%2C%20New%20Delhi%2C%20Delhi%20110008'
where page = 'home' and key = 'reviews' and cta_href = 'https://maps.app.goo.gl/6kz9Uz4sz17JQvLS8';

-- >>> 20261227000001_valvetronic_warranty.sql
-- The owner confirmed on 27 December 2026 a 1 year warranty on valvetronic exhausts.
update public.products set warranty_info = '1 year warranty on this valvetronic exhaust. Contact our team for warranty help.'
where name ilike '%valvetronic exhaust%' and warranty_info = '';

update public.page_sections set sort_order = sort_order + 1
where page = 'home' and sort_order >= 5 and not exists (select 1 from public.page_sections where page = 'home' and key = 'valvetronic');
insert into public.page_sections (page, key, label, heading, body, cta_label, cta_href, media_id, sort_order)
values ('home', 'valvetronic', 'Valvetronic exhaust warranty', '1 Year Warranty on Valvetronic Exhausts', 'Open the valve for a fuller sound, or close it for quieter driving, with a remote.', 'See Valvetronic Exhausts', '/products?q=valvetronic',
  (select id from public.media where id = '00000000-0000-4000-a000-000000200163'), 5)
on conflict (page, key) do nothing;

update public.page_sections set items = items || '[{"icon":"shield","title":"1 Year Valvetronic Warranty"}]'::jsonb
where page = 'home' and key = 'trust' and items::text not ilike '%warranty%';

insert into public.faqs (question, answer, sort_order, is_published)
select 'Do valvetronic exhausts have a warranty?', 'Yes. We give a 1 year warranty on every valvetronic exhaust. Contact our team for warranty help.', (select coalesce(max(sort_order), 0) + 1 from public.faqs), true
where not exists (select 1 from public.faqs where question = 'Do valvetronic exhausts have a warranty?');

update public.policy_pages set body = replace(body, '## How to ask for an exchange', E'## Warranty on valvetronic exhausts\n\nEvery valvetronic exhaust has a 1 year warranty. Contact our team for warranty help.\n\n## How to ask for an exchange')
where slug = 'return-and-refund-policy' and body not like '%## Warranty on valvetronic%';

-- >>> 20261227000002_hero_slides.sql
-- The first screen becomes three slides. Gift offer and warranty as given by the owner on 27 December 2026.
update public.page_sections set sort_order = sort_order + 2
where page = 'home' and sort_order > 2 and not exists (select 1 from public.page_sections where page = 'home' and key = 'hero_gift');
update public.page_sections set label = 'First screen, slide 1: main banner' where page = 'home' and key = 'hero';
insert into public.page_sections (page, key, label, heading, body, cta_label, cta_href, cta2_label, cta2_href, media_id, sort_order) values
  ('home', 'hero_gift', 'First screen, slide 2: free gift', E'Free gift\nworth ₹500', 'On orders above ₹10,000.', 'Explore the Collection', '/products', 'Contact Us', '#contact', null, 3),
  ('home', 'hero_warranty', 'First screen, slide 3: warranty', E'1 year warranty\non valvetronic', 'On every valvetronic exhaust we sell.', 'See Valvetronic Exhausts', '/products?q=valvetronic', 'Contact Us', '#contact',
    (select id from public.media where id = '00000000-0000-4000-a000-000000200163'), 4)
on conflict (page, key) do nothing;

-- >>> 20261227000003_gift_all_orders.sql
-- The free gift is for business and retail customers alike.
update public.page_sections set body = 'On all orders above ₹10,000.'
where page = 'home' and key = 'hero_gift' and body = 'On orders above ₹10,000.';

-- >>> 20261227000004_ux_fixes.sql
-- Search understands what people really type: "akrapovic" for Akrapovič, "silencer" for exhaust, "bodykit" for body kit, "stering" for steering.
create extension if not exists fuzzystrmatch with schema extensions;

create or replace function app.plain(t text) returns text language sql immutable set search_path = '' as $$
  select translate(lower(t), 'čćçáàâäãåéèêëíìîïñóòôöõšúùûüýž', 'cccaaaaaaeeeeiiiinooooosuuuuyz')
$$;

create or replace function app.letters(t text) returns text language sql immutable set search_path = '' as $$
  select string_agg(c, '' order by c) from regexp_split_to_table(t, '') c
$$;

create or replace function app.word_matches(doc text, w text, loose boolean) returns boolean language sql immutable set search_path = '' as $$
  with d as (select app.plain(doc) as t), p as (select replace(replace(replace(w, '\', '\\'), '%', '\%'), '_', '\_') as t)
  select d.t like '%' || p.t || '%'
    -- One word or two: bodykit, foglight, gearknob, airfilter
    or (length(w) >= 6 and replace(d.t, ' ', '') like '%' || p.t || '%')
    -- More than one: silencers, bonnets
    or (length(w) >= 5 and w like '%s' and d.t like '%' || left(p.t, -1) || '%')
    -- Everyday words for the same part
    or (w in ('silencer', 'silencers') and d.t like '%exhaust%')
    or (w in ('foglight', 'foglights') and d.t like '%fog lamp%')
    or (w in ('lever', 'shifter') and d.t like '%gear knob%')
    -- Same first letter and one letter wrong (two in long words), or the right letters in the wrong order
    or (loose and length(w) between 5 and 40 and exists (
      select 1 from regexp_split_to_table(d.t, '[^a-z0-9]+') x
      where left(x, 1) = left(w, 1) and length(x) between length(w) - 2 and least(length(w) + 2, 60)
        and (extensions.levenshtein(x, w) <= case when length(w) >= 8 then 2 else 1 end
             or (length(x) = length(w) and app.letters(x) = app.letters(w)))))
  from d, p
$$;

create or replace function public.catalogue(
  p_q text default null, p_category text default null, p_brand text default null, p_model text default null,
  p_year int default null, p_fit text default null, p_stock text default null, p_new boolean default null,
  p_sort text default 'newest', p_limit int default 12, p_offset int default 0
) returns table (id uuid, total bigint)
language sql stable security definer set search_path = '' as $$
  with words as (
    select w from unnest(string_to_array(trim(regexp_replace(app.plain(left(coalesce(p_q, ''), 100)), '\s+', ' ', 'g')), ' ')) w where w <> ''
  ), spelling as (
    -- Forgive spelling mistakes only when no product at all matches the words as typed.
    select not exists (
      select 1 from public.products p where p.status = 'published' and app.category_is_public(p.category_id)
        and not exists (select 1 from words where not app.word_matches(p.search_doc, words.w, false))) as loose
  ), hits as (
    select p.*, coalesce(s.views, 0) + 5 * coalesce(s.clicks, 0) as popularity
    from public.products p
    left join public.product_stats s on s.product_id = p.id
    where p.status = 'published' and app.category_is_public(p.category_id)
      and not exists (select 1 from words where not app.word_matches(p.search_doc, words.w, (select loose from spelling)))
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

-- Content tidy-up
update public.page_sections set body = replace(body, 'over 1,000 orders', 'over 1,200 orders') where page = 'about' and key = 'intro';
update public.products set name = regexp_replace(replace(name, ' ,', ','), '\s{2,}', ' ', 'g') where name ~ ' ,|\s{2,}';

-- >>> 20261227000005_showroom.sql
-- Redesign: Find Your Fit returns, a car to explore, a spotlight with callouts, one exhaust section and a before/after section that waits for photos.
insert into public.page_sections (page, key, label, heading, body, sort_order) values ('home', 'machine', 'Explore the machine', 'Explore the Machine.', 'Choose a part of the car to see what we have for it.', 6)
on conflict (page, key) do nothing;
update public.page_sections set cta2_label = 'Find Your Fit', cta2_href = '#find-your-fit' where page = 'home' and key = 'hero' and cta2_href = '#contact';
update public.page_sections set label = 'Find your fit', body = 'Contact our team to confirm compatibility with your vehicle.', cta_label = 'Show Parts' where page = 'home' and key = 'finder' and body = '';
update public.page_sections set label = 'Exhaust sound', heading = 'Hear the Difference.', body = 'Real cars, real sound. Turn up your volume.', media_id = null where page = 'home' and key = 'sound' and heading = 'Sound. Style. Character.';
update public.page_sections set label = 'Before and after', heading = 'From Stock to Statement.', items = '[]' where page = 'home' and key = 'transform';
update public.page_sections set label = 'Product spotlight', items = $json$[{"title": "Urus Body Kit", "product": "lamborghini-urus-carbon-look-body-kit", "points": [{"label": "Bonnet", "photo": 1, "x": 43, "y": 38}, {"label": "Front lip", "photo": 1, "x": 27, "y": 78}, {"label": "Wheel-arch trims", "photo": 1, "x": 71, "y": 58}, {"label": "Side skirts", "photo": 1, "x": 84, "y": 55}, {"label": "Rear spoiler", "photo": 2, "x": 72, "y": 38}, {"label": "Rear diffuser", "photo": 2, "x": 68, "y": 82}]}, {"title": "Steering Wheel", "product": "bmw-m-style-carbon-steering-wheel", "points": [{"label": "Gloss carbon weave", "photo": 1, "x": 18, "y": 19}, {"label": "Tri-colour centre stripe", "photo": 1, "x": 48, "y": 11}, {"label": "Shift paddles", "photo": 1, "x": 19, "y": 41}, {"label": "Perforated grips", "photo": 1, "x": 8, "y": 60}, {"label": "Flat bottom", "photo": 1, "x": 49, "y": 85}]}, {"title": "Exhaust Tip", "product": "akrapovic-dual-exhaust-tip-forged-carbon", "points": [{"label": "Matte black pipework", "photo": 1, "x": 48, "y": 34}, {"label": "Forged carbon pattern sleeves", "photo": 1, "x": 35, "y": 62}, {"label": "Akrapovič branding", "photo": 1, "x": 65, "y": 87}]}]$json$::jsonb where page = 'home' and key = 'spotlight';
update public.page_sections p set sort_order = o.n from (values ('announcement',1),('hero',2),('hero_gift',3),('hero_warranty',4),('trust',5),('finder',6),('machine',7),('instagram',8),('valvetronic',9),('collection',10),('spotlight',11),('featured',12),('sound',13),('transform',14),('arrivals',15),('reviews',16),('contact',17)) o(key, n)
where p.page = 'home' and p.key = o.key;

-- The "before" photo is kept in the section's items, so visitors need to be allowed to see it.
CREATE OR REPLACE FUNCTION app.media_is_public(mid uuid)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  select exists (select 1 from public.product_media pm where pm.media_id = mid and app.product_is_public(pm.product_id))
      or exists (select 1 from public.gallery_items g where g.media_id = mid and g.is_published)
      or exists (select 1 from public.gallery_items g where g.before_media_id = mid and g.is_published)
      or exists (select 1 from public.categories c where c.media_id = mid and c.is_published)
      or exists (select 1 from public.page_sections s where (s.media_id = mid or s.items @> jsonb_build_array(jsonb_build_object('media_id', mid))) and s.is_visible)
      or exists (select 1 from public.site_settings s where s.logo_media_id = mid);
$function$;

-- >>> 20261227000006_sale_price.sql
-- Optional discounted price next to the actual price. Visitors only ever read the two display columns, which stay empty while a price is hidden.
alter table public.products add column sale_price numeric(12,2),
  add constraint products_sale_price_check check (sale_price is null or (price is not null and sale_price > 0 and sale_price < price));
alter table public.products add column display_sale_price numeric(12,2) generated always as (case when show_price then sale_price end) stored;
grant select (display_sale_price) on public.products to anon, authenticated;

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

-- >>> 20261227000007_finder_order.sql
-- Find Your Fit now follows the valvetronic warranty on the homepage. Same order in the admin list.
update public.page_sections s set sort_order = o.n
from (values ('machine', 6), ('instagram', 7), ('valvetronic', 8), ('finder', 9)) o(key, n)
where s.page = 'home' and s.key = o.key;

-- >>> 20261228000001_exhaust_first.sql
-- Product pages open in the order of the categories, which the owner sets in the admin panel (Categories).
create or replace function public.catalogue(
  p_q text default null, p_category text default null, p_brand text default null, p_model text default null,
  p_year int default null, p_fit text default null, p_stock text default null, p_new boolean default null,
  p_sort text default 'newest', p_limit int default 12, p_offset int default 0
) returns table (id uuid, total bigint)
language sql stable security definer set search_path = '' as $$
  with words as (
    select w from unnest(string_to_array(trim(regexp_replace(app.plain(left(coalesce(p_q, ''), 100)), '\s+', ' ', 'g')), ' ')) w where w <> ''
  ), spelling as (
    -- Forgive spelling mistakes only when no product at all matches the words as typed.
    select not exists (
      select 1 from public.products p where p.status = 'published' and app.category_is_public(p.category_id)
        and not exists (select 1 from words where not app.word_matches(p.search_doc, words.w, false))) as loose
  ), hits as (
    select p.*, coalesce(s.views, 0) + 5 * coalesce(s.clicks, 0) as popularity,
      coalesce(par0.sort_order, c0.sort_order) as main_order, coalesce(par0.name, c0.name) as main_name,
      case when par0.id is null then 0 else c0.sort_order end as sub_order
    from public.products p
    left join public.product_stats s on s.product_id = p.id
    left join public.categories c0 on c0.id = p.category_id left join public.categories par0 on par0.id = c0.parent_id
    where p.status = 'published' and app.category_is_public(p.category_id)
      and not exists (select 1 from words where not app.word_matches(p.search_doc, words.w, (select loose from spelling)))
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
    -- The order of the categories in the admin panel. The newest product comes first inside each one.
    case when p_sort = 'recommended' then h.main_order end, case when p_sort = 'recommended' then h.main_name end,
    case when p_sort = 'recommended' then h.sub_order end,
    case when p_sort = 'popular' then h.popularity end desc nulls last,
    case when p_sort = 'rating' then h.rating_avg end desc nulls last,
    case when p_sort = 'rating' then h.rating_count end desc nulls last,
    case when p_sort = 'name_asc' then lower(h.name) end asc nulls last,
    case when p_sort = 'name_desc' then lower(h.name) end desc nulls last,
    h.published_at desc, h.id
  limit least(greatest(p_limit, 1), 48) offset greatest(p_offset, 0);
$$;

-- The business promotes exhausts first, starting with valvetronic systems.
update public.categories c set sort_order = o.n
from (select id, row_number() over (order by slug <> 'exhaust-and-performance', sort_order, name) as n from public.categories where parent_id is null) o
where o.id = c.id;
update public.categories c set sort_order = o.n
from (select s.id, row_number() over (order by coalesce(array_position(array['valvetronic-exhaust-systems', 'remote-controlled-exhaust-valve-kits', 'valvetronic-exhaust-valve-kits', 'dual-tip-exhausts', 'single-tip-exhausts'], s.slug), 99), s.sort_order, s.name) as n
      from public.categories s join public.categories m on m.id = s.parent_id where m.slug = 'exhaust-and-performance') o
where o.id = c.id;

-- >>> 20261228000002_cars_in_india.sql
-- Cars sold in India, everyday and luxury, so visitors can choose their own car even before a part is listed for it.
-- This only fills the list of cars. It says nothing about which products fit them. Cars that exist already are kept.
alter table public.car_brands add column is_luxury boolean not null default false;

insert into public.car_brands (name, slug, is_luxury) values
  ('Maruti Suzuki', 'maruti-suzuki', false),
  ('Hyundai', 'hyundai', false),
  ('Tata', 'tata', false),
  ('Mahindra', 'mahindra', false),
  ('Toyota', 'toyota', false),
  ('Honda', 'honda', false),
  ('Kia', 'kia', false),
  ('Volkswagen', 'volkswagen', false),
  ('Skoda', 'skoda', false),
  ('Ford', 'ford', false),
  ('Renault', 'renault', false),
  ('Nissan', 'nissan', false),
  ('MG', 'mg', false),
  ('Jeep', 'jeep', false),
  ('Citroen', 'citroen', false),
  ('Isuzu', 'isuzu', false),
  ('BYD', 'byd', false),
  ('Chevrolet', 'chevrolet', false),
  ('Fiat', 'fiat', false),
  ('Datsun', 'datsun', false),
  ('Mitsubishi', 'mitsubishi', false),
  ('Force Motors', 'force-motors', false),
  ('Hindustan Motors', 'hindustan-motors', false),
  ('VinFast', 'vinfast', false),
  ('Mercedes-Benz', 'mercedes-benz', true),
  ('BMW', 'bmw', true),
  ('Audi', 'audi', true),
  ('Volvo', 'volvo', true),
  ('Jaguar', 'jaguar', true),
  ('Land Rover', 'land-rover', true),
  ('Lexus', 'lexus', true),
  ('Porsche', 'porsche', true),
  ('MINI', 'mini', true),
  ('Tesla', 'tesla', true),
  ('Lamborghini', 'lamborghini', true),
  ('Ferrari', 'ferrari', true),
  ('Bentley', 'bentley', true),
  ('Rolls-Royce', 'rolls-royce', true),
  ('Aston Martin', 'aston-martin', true),
  ('Maserati', 'maserati', true),
  ('McLaren', 'mclaren', true),
  ('Lotus', 'lotus', true)
on conflict (slug) do update set is_luxury = excluded.is_luxury;

insert into public.car_models (brand_id, name, slug)
select b.id, m.name, m.slug
from (values
  ('maruti-suzuki', '800|A-Star|Alto|Alto K10|Baleno|Brezza|Celerio|Ciaz|Dzire|Eeco|Ertiga|Esteem|e Vitara|Fronx|Grand Vitara|Gypsy|Ignis|Invicto|Jimny|Ritz|S-Cross|S-Presso|Swift|SX4|Victoris|Vitara Brezza|Wagon R|XL6|Zen|Zen Estilo', '800|a-star|alto|alto-k10|baleno|brezza|celerio|ciaz|dzire|eeco|ertiga|esteem|e-vitara|fronx|grand-vitara|gypsy|ignis|invicto|jimny|ritz|s-cross|s-presso|swift|sx4|victoris|vitara-brezza|wagon-r|xl6|zen|zen-estilo'),
  ('hyundai', 'Accent|Alcazar|Aura|Creta|Creta Electric|Elantra|Elite i20|Eon|Exter|Getz|Grand i10|Grand i10 Nios|i10|i20|i20 N Line|Ioniq 5|Kona Electric|Santa Fe|Santro|Sonata|Tucson|Venue|Venue N Line|Verna|Xcent', 'accent|alcazar|aura|creta|creta-electric|elantra|elite-i20|eon|exter|getz|grand-i10|grand-i10-nios|i10|i20|i20-n-line|ioniq-5|kona-electric|santa-fe|santro|sonata|tucson|venue|venue-n-line|verna|xcent'),
  ('tata', 'Altroz|Aria|Bolt|Curvv|Harrier|Hexa|Indica|Indigo|Manza|Nano|Nexon|Nexon EV|Punch|Punch EV|Safari|Sierra|Sumo|Tiago|Tigor|Zest', 'altroz|aria|bolt|curvv|harrier|hexa|indica|indigo|manza|nano|nexon|nexon-ev|punch|punch-ev|safari|sierra|sumo|tiago|tigor|zest'),
  ('mahindra', 'BE 6|Bolero|Bolero Neo|KUV100|Marazzo|Scorpio|Scorpio Classic|Scorpio-N|Thar|Thar Roxx|TUV300|Verito|XEV 9e|XUV300|XUV 3XO|XUV400|XUV500|XUV700', 'be-6|bolero|bolero-neo|kuv100|marazzo|scorpio|scorpio-classic|scorpio-n|thar|thar-roxx|tuv300|verito|xev-9e|xuv300|xuv-3xo|xuv400|xuv500|xuv700'),
  ('toyota', 'Camry|Corolla|Corolla Altis|Etios|Etios Cross|Etios Liva|Fortuner|Fortuner Legender|Glanza|Hilux|Innova|Innova Crysta|Innova Hycross|Land Cruiser|Land Cruiser Prado|Qualis|Rumion|Urban Cruiser|Urban Cruiser Hyryder|Urban Cruiser Taisor|Vellfire|Yaris', 'camry|corolla|corolla-altis|etios|etios-cross|etios-liva|fortuner|fortuner-legender|glanza|hilux|innova|innova-crysta|innova-hycross|land-cruiser|land-cruiser-prado|qualis|rumion|urban-cruiser|urban-cruiser-hyryder|urban-cruiser-taisor|vellfire|yaris'),
  ('honda', 'Accord|Amaze|BR-V|Brio|City|Civic|CR-V|Elevate|Jazz|Mobilio|WR-V', 'accord|amaze|br-v|brio|city|civic|cr-v|elevate|jazz|mobilio|wr-v'),
  ('kia', 'Carens|Carens Clavis|Carnival|EV6|EV9|Seltos|Sonet|Syros', 'carens|carens-clavis|carnival|ev6|ev9|seltos|sonet|syros'),
  ('volkswagen', 'Ameo|Beetle|Golf GTI|Jetta|Passat|Polo|Polo GTI|T-Roc|Taigun|Tiguan|Tiguan Allspace|Touareg|Vento|Virtus', 'ameo|beetle|golf-gti|jetta|passat|polo|polo-gti|t-roc|taigun|tiguan|tiguan-allspace|touareg|vento|virtus'),
  ('skoda', 'Fabia|Karoq|Kodiaq|Kushaq|Kylaq|Laura|Octavia|Octavia RS|Rapid|Slavia|Superb|Yeti', 'fabia|karoq|kodiaq|kushaq|kylaq|laura|octavia|octavia-rs|rapid|slavia|superb|yeti'),
  ('ford', 'Aspire|EcoSport|Endeavour|Fiesta|Figo|Freestyle|Fusion|Ikon|Mustang', 'aspire|ecosport|endeavour|fiesta|figo|freestyle|fusion|ikon|mustang'),
  ('renault', 'Captur|Duster|Fluence|Kiger|Koleos|Kwid|Lodgy|Pulse|Scala|Triber', 'captur|duster|fluence|kiger|koleos|kwid|lodgy|pulse|scala|triber'),
  ('nissan', 'Evalia|GT-R|Kicks|Magnite|Micra|Sunny|Teana|Terrano|X-Trail', 'evalia|gt-r|kicks|magnite|micra|sunny|teana|terrano|x-trail'),
  ('mg', 'Astor|Comet EV|Gloster|Hector|Hector Plus|Windsor EV|ZS EV', 'astor|comet-ev|gloster|hector|hector-plus|windsor-ev|zs-ev'),
  ('jeep', 'Compass|Grand Cherokee|Meridian|Wrangler', 'compass|grand-cherokee|meridian|wrangler'),
  ('citroen', 'Basalt|C3|C3 Aircross|C5 Aircross|eC3', 'basalt|c3|c3-aircross|c5-aircross|ec3'),
  ('isuzu', 'D-Max|D-Max V-Cross|MU-7|MU-X', 'd-max|d-max-v-cross|mu-7|mu-x'),
  ('byd', 'Atto 3|e6|eMAX 7|Seal|Sealion 7', 'atto-3|e6|emax-7|seal|sealion-7'),
  ('chevrolet', 'Aveo|Beat|Captiva|Cruze|Enjoy|Optra|Sail|Spark|Tavera|Trailblazer', 'aveo|beat|captiva|cruze|enjoy|optra|sail|spark|tavera|trailblazer'),
  ('fiat', 'Avventura|Linea|Palio|Punto', 'avventura|linea|palio|punto'),
  ('datsun', 'GO|GO Plus|redi-GO', 'go|go-plus|redi-go'),
  ('mitsubishi', 'Cedia|Lancer|Montero|Outlander|Pajero|Pajero Sport', 'cedia|lancer|montero|outlander|pajero|pajero-sport'),
  ('force-motors', 'Gurkha|One', 'gurkha|one'),
  ('hindustan-motors', 'Ambassador|Contessa', 'ambassador|contessa'),
  ('vinfast', 'VF 6|VF 7', 'vf-6|vf-7'),
  ('mercedes-benz', 'A-Class|AMG GT|B-Class|C-Class|CLA|CLS|E-Class|EQB|EQE|EQS|G-Class|GL-Class|GLA|GLB|GLC|GLE|GLS|M-Class|Maybach S-Class|S-Class|SL|V-Class', 'a-class|amg-gt|b-class|c-class|cla|cls|e-class|eqb|eqe|eqs|g-class|gl-class|gla|glb|glc|gle|gls|m-class|maybach-s-class|s-class|sl|v-class'),
  ('bmw', '1 Series|2 Series Gran Coupe|3 Series|3 Series Gran Turismo|5 Series|6 Series Gran Turismo|7 Series|i4|i5|i7|iX|iX1|M2|M3|M4|M5|M8|X1|X3|X4|X5|X6|X7|XM|Z4', '1-series|2-series-gran-coupe|3-series|3-series-gran-turismo|5-series|6-series-gran-turismo|7-series|i4|i5|i7|ix|ix1|m2|m3|m4|m5|m8|x1|x3|x4|x5|x6|x7|xm|z4'),
  ('audi', 'A3|A4|A5|A6|A8 L|e-tron|e-tron GT|Q2|Q3|Q3 Sportback|Q5|Q7|Q8|Q8 e-tron|R8|RS5|RS7|RS Q8|S4|S5 Sportback|TT', 'a3|a4|a5|a6|a8-l|e-tron|e-tron-gt|q2|q3|q3-sportback|q5|q7|q8|q8-e-tron|r8|rs5|rs7|rs-q8|s4|s5-sportback|tt'),
  ('volvo', 'C40 Recharge|EX30|S60|S80|S90|V40|V90 Cross Country|XC40|XC40 Recharge|XC60|XC90', 'c40-recharge|ex30|s60|s80|s90|v40|v90-cross-country|xc40|xc40-recharge|xc60|xc90'),
  ('jaguar', 'F-Pace|F-Type|I-Pace|XE|XF|XJ', 'f-pace|f-type|i-pace|xe|xf|xj'),
  ('land-rover', 'Defender|Discovery|Discovery Sport|Freelander 2|Range Rover|Range Rover Evoque|Range Rover Sport|Range Rover Velar', 'defender|discovery|discovery-sport|freelander-2|range-rover|range-rover-evoque|range-rover-sport|range-rover-velar'),
  ('lexus', 'ES|LC|LM|LS|LX|NX|RX', 'es|lc|lm|ls|lx|nx|rx'),
  ('porsche', '718 Boxster|718 Cayman|911|Cayenne|Cayenne Coupe|Macan|Panamera|Taycan', '718-boxster|718-cayman|911|cayenne|cayenne-coupe|macan|panamera|taycan'),
  ('mini', 'Clubman|Cooper|Cooper S|Countryman', 'clubman|cooper|cooper-s|countryman'),
  ('tesla', 'Model Y', 'model-y'),
  ('lamborghini', 'Aventador|Gallardo|Huracán|Revuelto|Temerario|Urus', 'aventador|gallardo|huracan|revuelto|temerario|urus'),
  ('ferrari', '12Cilindri|296 GTB|458 Italia|488 GTB|812 Superfast|California T|F8 Tributo|Portofino|Purosangue|Roma|SF90 Stradale', '12cilindri|296-gtb|458-italia|488-gtb|812-superfast|california-t|f8-tributo|portofino|purosangue|roma|sf90-stradale'),
  ('bentley', 'Bentayga|Continental GT|Flying Spur|Mulsanne', 'bentayga|continental-gt|flying-spur|mulsanne'),
  ('rolls-royce', 'Cullinan|Dawn|Ghost|Phantom|Spectre|Wraith', 'cullinan|dawn|ghost|phantom|spectre|wraith'),
  ('aston-martin', 'DB11|DB12|DBS|DBX|Rapide|Vantage', 'db11|db12|dbs|dbx|rapide|vantage'),
  ('maserati', 'Ghibli|GranTurismo|Grecale|Levante|MC20|Quattroporte', 'ghibli|granturismo|grecale|levante|mc20|quattroporte'),
  ('mclaren', '720S|750S|Artura|GT', '720s|750s|artura|gt'),
  ('lotus', 'Eletre|Emira', 'eletre|emira')
) v(brand, names, slugs)
join public.car_brands b on b.slug = v.brand
cross join lateral unnest(string_to_array(v.names, '|'), string_to_array(v.slugs, '|')) m(name, slug)
on conflict (brand_id, slug) do nothing;

-- Every car is offered now. Years still come only from cars and products that have them.
drop function public.vehicle_options();
create function public.vehicle_options() returns table (brand_name text, brand_slug text, model_name text, model_slug text, year_from int, year_to int, is_luxury boolean)
language sql stable security definer set search_path = '' as $$
  select b.name, b.slug, m.name, m.slug, m.year_from, m.year_to, b.is_luxury
  from public.car_brands b left join public.car_models m on m.brand_id = b.id
  union
  select b.name, b.slug, m.name, m.slug, coalesce(x.year_from, m.year_from), coalesce(x.year_to, m.year_to), b.is_luxury
  from public.product_compatibility x
  join public.car_brands b on b.id = x.brand_id left join public.car_models m on m.id = x.model_id
  where app.product_is_public(x.product_id)
  order by 1, 3;
$$;
revoke all on function public.vehicle_options() from public;
grant execute on function public.vehicle_options() to anon, authenticated, service_role;

-- >>> 20261229000001_fuller_descriptions.sql
-- Fuller product descriptions, one written for each product from its own details.
-- Generated text uses only facts already in the catalogue. The owner can change any of it in the admin panel.
update public.products p set description = v.description
from (values
  ('EAC-01001', $t$Give the Lamborghini Urus a sharper, more aggressive presence from every angle. This kit works on the front, sides and rear together, so the car looks like one finished design and not a set of separate parts.

The parts carry a gloss finish with a visible carbon-style weave. It stands out most against a bright body colour, as you can see on the orange car in the photo. The bonnet has sculpted vents, the front lip and splitter lower the nose visually, and the rear diffuser and spoilers finish the back.

- Covers the bonnet, front, sides, wheel arches, mirrors and rear
- Gloss black with carbon-style weave
- Made for the Lamborghini Urus

A kit of this size needs an experienced body shop. Ask our team for the exact part list before you order.$t$),
  ('EAC-01002', $t$Bring a motorsport feel to the part of your car you touch most. The gloss carbon weave runs across the top, bottom and centre spoke, while perforated grips on both sides give a secure, comfortable hold.

- Flat-bottom shape with contoured thumb rests
- Tri-colour stripe at the 12 o'clock position
- Shift paddles marked + and −
- Multifunction buttons, including M1 and M2
- Contrast stitching and silver spoke trim

BMW steering wheels differ between models and years, including the buttons, wiring and airbag. Share your model, year and a photo of your current wheel, and our team will check the match before you order.$t$),
  ('EAC-01003', $t$Two round outlets wrapped in a marbled forged carbon pattern give the rear of your car an unmistakable look. The matte black Y-pipe keeps the focus on the sleeves.

- Twin round outlets
- Forged carbon pattern, so every piece looks slightly different
- Clamp-on fitting with a slotted inlet
- Akrapovič logo on each sleeve

This tip changes the look of the exhaust end. For a remote-controlled change in sound, see our [valvetronic exhausts](/category/valvetronic-exhaust-systems). Measure the outside width of your tailpipe before you order, so the clamp can grip it properly.$t$),
  ('EAC-01004', $t$Choose how your car sounds. Press a button to open the valve for a fuller exhaust note, or close it for quieter driving, on compatible exhaust setups.

The valve is opened and closed by a vacuum actuator, managed by the control box and its two wireless remotes. This is the valve kit on its own, for a car that keeps its present muffler. If you want the muffler and valve together, look at our complete [valvetronic exhausts](/category/valvetronic-exhaust-systems).

- Works from a key-fob remote
- Two remotes supplied
- Pipe bend and reducer included in the set shown
- Power cable with a 12 V socket plug$t$),
  ('EAC-01005', $t$Lower, wider and sharper. This set adds a layered front splitter and matching side skirt extensions, so the styling flows from the front bumper along the sides of the car.

The red lower lip on the centre section and the fine red edge on the corners stand out against the gloss black finish. It suits white, grey and black cars where a small touch of red shows clearly.

- Three-section front splitter
- Two side skirt extensions
- Universal fit

A lower front needs more care on speed breakers and steep ramps, so ask your fitter to check the ground clearance.$t$),
  ('EAC-01006', $t$Upgrade your fog lamps with a projector lens and three selectable light colours. Each lamp has a finned heat sink and a separate driver unit.

A projector lens gives a more controlled beam than an open reflector. The packaging lists a colour temperature range of 3000K to 5500K, from warm yellow to white. Many drivers prefer the yellow end in rain and fog.

- Sold as a pair with brackets and screws
- 3.0 inch lens
- IP67 water protection, as printed on the box

The technical details are taken from the manufacturer's packaging. Have the wiring done by an auto electrician, and aim the lamps low so they do not dazzle other drivers.$t$),
  ('EAC-01007', $t$Keep key readings in your line of sight and give your cabin a true motorsport look. Three backlit dials sit one above the other in a gloss black pod shaped to follow the A-pillar.

- RPM dial marked 0 to 8 (x1000)
- Voltmeter marked 8 to 18 V
- Temperature dial in °C
- Red needles with blue and white markings

The voltmeter is useful for keeping an eye on the battery and charging, which most standard dashboards do not show. The photos show left-side and right-side versions, so tell our team which side you need. An auto electrician should connect the gauges.$t$),
  ('EAC-01008', $t$A conversation starter in any cabin. The handle follows the look of a traditional katana, with a criss-cross woven wrap, decorative inlays and a detailed gold-tone guard above a polished metal base.

Choose red wrap with black diamonds, or black wrap with red diamonds. Tell our team which colour you would like.

- Adapter sleeves and grub screws in the box
- Hex key included for fitting
- Universal fit for compatible gear levers

Before you order, send us a photo of your gear lever with the present knob removed or loosened. Cars with a reverse lock-out ring or an automatic gear selector need a check first.$t$),
  ('EAC-01009', $t$Blue, violet and gold tones fade into polished metal for the heat-treated look popular on tuned cars. Two wide squared-oval outlets give the rear bumper a fuller appearance than round tips of the same style.

- Twin squared-oval outlets on a Y-pipe
- Engraved HKS branding
- Bolt-on fitting

The bolt-on inlet slides over the tailpipe and is tightened with a bolt, so your existing muffler stays in place. Measure your tailpipe and the gap in the bumper, then share both with our team to confirm the size.$t$),
  ('EAC-01010', $t$A classic twin round outlet with a vivid burnt blue finish. The colour shifts from deep blue through violet and gold into polished metal as the light changes.

- Twin round outlets on a curved Y-pipe
- Engraved HKS branding
- Screw-fixed inlet

Round twin tips suit hatchbacks and sedans with one exhaust exit, where a plain factory pipe leaves the rear looking empty. Prefer a wider shape? The same burnt blue colour is available with [squared-oval outlets](/products/hks-dual-exhaust-tip-burnt-blue-oval).$t$),
  ('EAC-01011', $t$One wide outlet, one bold statement. The body flares out to a large oval opening, finished in a burnt blue fade that runs from polished metal through gold and violet to deep blue.

- Wide oval outlet
- Engraved HKS branding
- Screw-fixed inlet

Choose this tip if your car has a single tailpipe and you want one large opening in place of two smaller ones. The screws hold it on the pipe, so the rest of the exhaust stays as it is.$t$),
  ('EAC-01012', $t$Add colour and character to your engine bay. A curved metallic red pipe connects to a pleated black cone filter, finished with a red coupler and a bright blue breather hose.

An open cone filter usually makes the intake sound easier to hear when you accelerate. The kit brings the pipe, filter, coupler, hose and clamps together, so the parts match in colour.

- Red metallic intake pipe
- Black pleated cone filter
- Universal fit

Engine bays differ a lot. Send our team a photo of your bay and your present air box, and keep the filter away from hot parts and water.$t$),
  ('EAC-01013', $t$A pleated cone filter with a wide flanged base and moulded rubber top, for compatible intake setups. The number on the box is 14084-2, which helps you compare it with the filter you have now.

The packaging describes the filter as washable and reusable, so you can clean it and fit it again. Follow the cleaning steps on the pack and let the filter dry fully before you use it.

- Cone shape with a flanged base
- K&N branding, supplied in its box
- For cars that already have, or will get, a cone filter intake$t$),
  ('EAC-01014', $t$Soft padding between you and the seat belt, with a racing-inspired look. Each pad has the Sparco name embroidered in white on black.

The pads wrap around the shoulder part of the belt, where the edge can rub on your neck or collar during long drives. They are an easy first upgrade because they need no tools and no change to the car.

- Sold as a pair, for driver and front passenger
- Black with white embroidery
- Universal fit

Make sure the belt still lies flat and pulls back freely after you put the pad on.$t$),
  ('EAC-01015', $t$Adds a lower, sharper line along both sides of the car. The gloss black sections carry a red accent along the lower edge, which links well with red brake calipers or a red-edged front splitter.

- Four sections, as shown in the photo
- Red accent along the lower edge
- Listed size 240 cm
- Shown fitted on a hatchback and a sedan

Measure the length between your front and rear wheel arches before you order. ABS can be trimmed by a fitter where a small adjustment is needed.$t$),
  ('EAC-01016', $t$A clean way to finish the sides of the car, with a raised fin at the rear end of each skirt. There is no coloured accent, so these skirts work with every body colour.

- Sold in two lengths, 120 cm and 75 cm
- Gloss black ABS
- Universal fit

The length you need depends on the space between your wheel arches and the look you prefer. Send us your car model and that measurement, and our team will suggest the right one.$t$),
  ('EAC-01017', $t$Matching parts for the front and sides, so the whole car follows one line. This is the plain gloss black set, the easiest one to match with black mirrors, a black roof or dark alloy wheels.

- Three front splitter sections, adjustable
- Two side skirt extensions, 120 cm each
- Gloss black ABS

Adjustable front sections help the splitter follow bumpers of different widths. If you want a coloured outline, the same type of set is available with a [red edge](/products/gloss-black-splitter-set-red-edge).$t$),
  ('EAC-01018', $t$The gloss black set with a fine red outline on every piece. The line is thin, so the car gets a sporty detail without looking overdone.

- Three front splitter sections
- Two side skirt extensions
- Red edge taping

The red is a tape along the edge, not paint. It can be renewed if it gets scratched on a kerb. For a plain look, see the [gloss black set](/products/gloss-black-splitter-set-of-5).$t$),
  ('EAC-01019', $t$A carbon-style pattern on tough ABS parts for the front and sides. The pattern is applied by dipping, so you get the woven look without the cost of real carbon fibre.

- Three front splitter sections
- Two side skirt extensions
- Carbon-look pattern, not real carbon fibre

It pairs well with other carbon-look details such as mirror caps and logos. Wash it by hand and avoid harsh polish, so the surface keeps its shine. Our guide explains [carbon fibre and carbon-look](/guides/carbon-fibre-vs-carbon-look).$t$),
  ('EAC-01020', $t$A deeper front splitter for a lower, wider look. The raised fins at both corners give it more shape than a flat lip, and the ribbed centre adds detail that shows even on a black car.

- Raised corner fins
- Ribbed centre section
- Gloss black ABS
- Shown fitted on a compact SUV

This is a front part only. To carry the line along the car, add a pair of [side skirts](/category/side-skirts). Check the ground clearance with your fitter if you often drive over high speed breakers.$t$),
  ('EAC-01021', $t$Adds shape to the lower corners of the rear bumper. The stepped fish cut edge breaks up a plain bumper and makes the rear look wider.

- Left and right pieces
- Pre-drilled holes, as shown
- Screws included
- Gloss black ABS

These skirts sit at the sides of the bumper, so they can be used together with a centre diffuser. Hold the pieces against the bumper and mark the position on both sides before you drill, so the car stays even.$t$),
  ('EAC-01022', $t$Slim vertical canards that sharpen the rear corners of the car. They are smaller than rear bumper skirts, so they suit owners who want a light touch and not a full rear change.

- Left and right pieces
- Pre-drilled holes, as shown
- Gloss black ABS
- Universal fit

Canards of this type are styling parts. For a fuller rear, combine them with a [rear diffuser](/category/rear-diffusers).$t$),
  ('EAC-01023', $t$A smaller diffuser for a sporty finish under the rear bumper. Six fins give plenty of detail in a compact width, which makes it a good match for hatchbacks and smaller cars.

- Six fins
- Compact universal size
- Gloss black ABS

Check where your exhaust exits before you order. A diffuser fitted in the centre must stay clear of a hot tailpipe. Need more width? See the [7 fin diffuser](/products/universal-7-fin-diffuser).$t$),
  ('EAC-01024', $t$Seven raised fins give the rear bumper a motorsport look. The honeycomb-pattern strip adds texture between the fins and the bumper, so the part does not look flat.

- Seven fins with a honeycomb-pattern strip
- Wide universal size
- Gloss black ABS
- Shown fitted on a Volkswagen Virtus

The wider shape fills the rear of a sedan better than a compact diffuser. Send us a straight photo of your rear bumper and the width at its lowest edge, and our team will confirm the fit.$t$),
  ('EAC-01025', $t$A raised wing with sculpted end plates for sedan boots. It stands clear of the boot lid, so it is easy to notice from the side as well as from behind.

- Raised GT wing design
- Sculpted end plates
- Gloss black ABS
- For sedans

A wing like this fixes to the boot lid, so the position must be measured and marked before drilling. If you want something lower, look at our [ducktail and lip spoilers](/category/spoilers).$t$),
  ('EAC-01026', $t$A bold roof spoiler with a stepped centre and large end plates. It extends the roof line over the rear glass, where most hatchbacks look plain from behind.

- For the Maruti Suzuki Baleno and Fronx
- Also listed as a universal hatchback fit
- Gloss black ABS
- Shown fitted on a Baleno

Own a different hatchback? Share the model and a photo of the rear, and our team will tell you whether this spoiler can work.$t$),
  ('EAC-01027', $t$A smooth, stepped roof spoiler that follows the line of the tailgate. The Batman name comes from its pointed, wing-like outline.

- For the 2018 to 2023 Suzuki Swift
- Gloss black ABS
- Sits at the top of the tailgate

This is the cleaner of our two Swift spoilers. For a taller, two-level look, see the [Double Monster spoiler](/products/swift-double-monster-spoiler). It also matches the [Batman style mirror caps](/products/suzuki-swift-batman-mirror-caps) for the same car.$t$),
  ('EAC-01028', $t$A smooth, stepped roof spoiler that follows the line of the Polo tailgate. It is made for this car, so the ends meet the shape of the rear without a universal, stuck-on look.

- Made for the Volkswagen Polo
- Gloss black ABS
- One piece

Pair it with a [Polo rear diffuser](/products/polo-5-fin-diffuser) to finish both the top and bottom of the rear.$t$),
  ('EAC-01029', $t$The biggest statement you can add to a sedan boot. A wide blade sits on raised stands between large end plates, for the look of a track car.

- Wide blade with large end plates
- Raised mounting stands
- ABS and aluminium

This wing is much larger than a normal boot spoiler. Check that the boot can still open fully, that your rear view stays clear, and that the boot lid is strong enough. Fitting should be done by a professional, because the stands carry the load.$t$),
  ('EAC-01030', $t$Two stacked blades give the Swift a rally-inspired rear. The gap between the levels adds depth that a single roof spoiler does not have.

- Two-level design
- Gloss black ABS
- Listed for 2018 to 2023 and 2025 models

Tell our team the year of your Swift when you order, because the tailgate shape changed between generations. For a simpler shape, see the [Batman style spoiler](/products/batman-spoiler-suzuki-swift).$t$),
  ('EAC-01031', $t$A subtle curved blade on two mounting feet. It adds a sporty line to the tailgate without changing the character of the car.

- Slim blade for hatchbacks
- Gloss black ABS
- Universal fit

Choose this one if you find most aftermarket spoilers too large. Because it stands on two feet and does not follow one exact tailgate, it can suit several hatchbacks. Share your model for a fit check.$t$),
  ('EAC-01032', $t$A wide boot spoiler with a distinctive V cut in the middle. The ends rise slightly, so the spoiler has shape even when you look at it straight from behind.

- V-shaped centre with raised ends
- Gloss black ABS
- For sedan boots
- Shown fitted on a sedan at night

It sits between a slim lip and a raised wing in size. Measure the width of your boot lid at the rear edge, and our team will confirm whether it suits your sedan.$t$),
  ('EAC-01033', $t$A sportier wheel for a big SUV. The flat bottom frees a little space above your knees when you get in and out, and the perforated sides give a better grip than smooth leather.

- Carbon fibre with perforated grips
- Flat-bottom shape
- Red stripe at the top
- Shown fitted in a Ford Endeavour

The Endeavour was sold in more than one version, so share your model year and a photo of the present wheel. Our team will check the buttons and airbag cover before you order.$t$),
  ('EAC-01034', $t$Carbon fibre at the top and lower spoke, with grippy perforated sides. It gives the Thar's simple, tough cabin one modern focus point.

- Flat-bottom shape
- Red stripe at the top
- Carbon fibre with perforated grips
- For the Mahindra Thar

Tell us the year of your Thar and whether your present wheel has audio or cruise buttons. A steering wheel holds the driver airbag, so only an experienced workshop should fit it.$t$),
  ('EAC-01035', $t$The carbon style at a simpler specification. You get the flat-bottom shape, red stitching and centre stripe of a sports wheel, with a carbon-look finish in place of real carbon fibre.

- Carbon-look finish, not real carbon fibre
- Perforated grips with red stitching
- Listed for Suzuki models from 2018

Want the real material? The [carbon fibre version](/products/suzuki-swift-carbon-fibre-steering-wheel) and the version with [RPM shift lights](/products/suzuki-swift-carbon-fibre-steering-wheel-rpm) are made for the same car.$t$),
  ('EAC-01036', $t$Shift lights across the top of the wheel bring a race car feel to the cabin. They light up with engine speed, so you can see when to change gear without looking down at the dials.

- RPM shift lights
- Small display at the top
- Flat-bottom carbon fibre wheel
- Listed for Suzuki models from 2018

This is the most advanced wheel we list for the Swift. The lights and display need an electrical connection, so choose a workshop that has worked on steering wheels before.$t$),
  ('EAC-01037', $t$Real carbon fibre with perforated grips, for owners who want the material and not only the pattern. There are no shift lights or display, which keeps the look clean.

- Flat-bottom shape
- Red stripe at the top
- No shift lights
- Listed for the 2018 to 2025 Swift and other Suzuki models from 2018

Own another Suzuki from 2018 or later? Send us the model and a photo of your present steering wheel, and our team will confirm the match.$t$),
  ('EAC-01038', $t$The look of the latest Land Cruiser for your cabin. The wheel follows the LC300 GR design, with a GR badge on the lower spoke and a red centre stripe.

- Carbon-look finish, not real carbon fibre
- GR badge on the lower spoke
- Also shown in a version with paddle shifters
- For Toyota cars

Toyota wheels differ by model and year. Tell us which Toyota you drive and which version you want, with or without paddles. For real carbon fibre, see the [LC300 style original](/products/toyota-gr-lc300-carbon-fibre-steering-wheel).$t$),
  ('EAC-01039', $t$A modern, squared-off Toyota design. Where the GR style wheel is round and sporty, the LC250 style has a square centre with Toyota lettering, for a cleaner SUV look.

- LC250 style centre with Toyota lettering
- Carbon-look finish, not real carbon fibre
- Red centre stripe

Share your Toyota model, year and a photo of the present wheel. Our team will check that the shape, buttons and airbag area match your car.$t$),
  ('EAC-01040', $t$Real carbon fibre at the top and bottom, with perforated leather grips on both sides. The styling follows the LC300 with GR-inspired details.

- Compatible with Innova Hycross, Innova Crysta and Fortuner
- GR badge on the lower spoke
- Airbag and buttons are included
- No extra wiring required
- Plug and play setup

Because the airbag and buttons come with the wheel, there are fewer parts to move from your old one. Fitment still varies by Toyota model and year, so confirm yours with our team. Have an experienced workshop fit it, as it holds the driver airbag.$t$),
  ('EAC-01041', $t$The carbon style at a simpler specification, made for the Volkswagen Polo. Red stitching and a red centre stripe add the hot hatch feel many Polo owners look for.

- Flat-bottom shape
- Carbon-look finish, not real carbon fibre
- Red stitching and centre stripe

We list three wheels for the Polo. This is the carbon-look one. You can also choose [real carbon fibre](/products/volkswagen-polo-carbon-fibre-steering-wheel) or carbon fibre with [shift lights](/products/volkswagen-polo-carbon-fibre-steering-wheel-rpm).$t$),
  ('EAC-01042', $t$Real carbon fibre at the top and bottom, with perforated grips where your hands rest. The gloss weave catches the light in a way a printed pattern does not.

- Flat-bottom shape
- Red stitching and centre stripe
- No shift lights
- For the Volkswagen Polo

Polo steering wheels changed over the years. Send us your model year and a photo of the present wheel, including its buttons, so our team can confirm the match.$t$),
  ('EAC-01043', $t$Green, amber and red shift lights run across the top of the wheel and follow the engine speed. On a manual Polo, they show when to change gear while your eyes stay on the road.

- RPM shift lights in three colours
- Small display at the top
- Flat-bottom carbon fibre wheel

The lights and display need power and a signal from the car. Ask our team what your Polo needs before you book the fitting, and use a workshop with steering wheel experience.$t$),
  ('EAC-01044', $t$Real carbon fibre at the top and bottom, made for the Volkswagen Virtus. The photos show it both fitted and boxed, so you can see exactly how it looks in the cabin.

- Flat-bottom shape
- Perforated grips with red stitching
- Red centre stripe

Finish the wheel with the [GT steering badge](/products/virtus-steering-gt-badge) for the lower spoke. Tell our team your Virtus variant and year, because the buttons can differ.$t$),
  ('EAC-01045', $t$A full wide body transformation in one kit. The photo shows every part laid out, so you can see how much of the car it changes.

- Front and rear bumper parts
- Front wings and wheel-arch extensions
- Side skirts, grille and lower trims
- For the 2020 Honda Civic

The parts come unpainted black. Plan for painting, test fitting and wheels that suit the wider arches. This is a project for an experienced body shop, so speak to our team and your workshop before you start.$t$),
  ('EAC-01046', $t$One of the most loved Civic looks, shown as parts and fitted on a car. The deep bumpers with mesh inserts turn the 2010 Civic into a tribute to the well-known RR.

- Front and rear bumpers
- Side skirts and mesh inserts
- For the 2010 Honda Civic

The kit is unpainted, so your body shop can match it to your car's colour. Complete the look with our [LED style headlights](/products/honda-civic-2010-headlights) and [tail lights](/products/honda-civic-2010-tail-lights) for the same Civic.$t$),
  ('EAC-01047', $t$A modern face for the eighth-generation Civic. The black housing and light strip replace the plain look of older headlights, which often turn yellow with age.

- For the 2010 Honda Civic
- Black housing with a light strip design
- Imported
- Shown fitted on a car

After fitting, have the beam height checked, so you see the road well and do not dazzle others. The matching [tail lights](/products/honda-civic-2010-tail-lights) complete the set.$t$),
  ('EAC-01048', $t$A modern light signature for the rear of the Civic. The smoked lens looks dark when the lights are off, and the red strip draws a clear line when they are on.

- For the 2010 Honda Civic
- Smoked lens with a red light strip
- Imported
- Shown fitted on a car

Check that the brake lights, indicators and reverse lights all work before you drive. See also the matching [headlights](/products/honda-civic-2010-headlights).$t$),
  ('EAC-01050', $t$Three curved light lines give the Swift a rear signature inspired by Mercedes cars. Watch the video on this page to see the light pattern in action.

- Three curved red light lines
- Smoked lens
- Left and right lamps
- For the 2018 to 2023 Suzuki Swift

The lamps sit in the place of the factory units. Test the brake lights and indicators after fitting. For the front, see the [Taiwan style headlamps](/products/suzuki-swift-taiwan-headlamps).$t$),
  ('EAC-01051', $t$A visible carbon weave with a sculpted centre scoop and side vents. It is the strongest change you can make to the front of a Swift without touching the bumper.

- Carbon fibre bonnet
- Centre scoop and side vents
- For the 2018 to 2023 Suzuki Swift
- Shown fitted on a white Swift

You can leave the weave visible or paint part of it. Your fitter must line up the hinges and the lock, and check that the bonnet closes safely before the car is driven.$t$),
  ('EAC-01053', $t$A deep honeycomb mesh for a cleaner, sportier front. The gloss black finish replaces bright factory trim, so the headlights and grille read as one dark band.

- RS style honeycomb mesh
- Gloss black
- For the 2018 to 2023 Suzuki Swift

A grille is a small part that changes the face of the car. It goes well with the [Taiwan style headlamps](/products/suzuki-swift-taiwan-headlamps), which also have a dark housing.$t$),
  ('EAC-01054', $t$A bright outline and dark housing change the whole face of the Swift. The LED style outline gives each lamp a clear shape, even in daylight.

- Black housing with a light outline
- Imported
- For the 2018 to 2023 Suzuki Swift
- Shown fitted on a purple Swift

Have the beam height set after fitting, because new headlamps can point too high. To match the rear, see the [Mercedes style tail lamps](/products/suzuki-swift-mercedes-style-tail-lamps).$t$),
  ('EAC-01055', $t$Pointed inner edges give the mirrors a sharper shape. The gloss black finish suits a Swift with a black roof, black wheels or a dark grille.

- Left and right caps
- Gloss black
- Listed for 2018 to 2023 and 2025 models

Mirror caps are one of the simplest exterior changes, and they show from every side. Tell us your model year, because the mirror shape is not the same on every Swift.$t$),
  ('EAC-01056', $t$Two carbon fibre sleeves on a bright polished pipe. The dark weave against the shiny metal gives a stronger contrast than an all-black tip.

- Twin round outlets
- Carbon fibre sleeves
- Polished Y-pipe
- Akrapovič branding

Suits cars with one exhaust exit. If your car has an exit on both sides, choose the [left and right pair](/products/akrapovic-dual-exhaust-tips-carbon-pair) and keep the rear balanced.$t$),
  ('EAC-01057', $t$Four outlets in total, for cars with an exhaust on both sides. The left and right tips mirror each other, so the rear looks even.

- One left and one right dual tip
- Gloss carbon fibre sleeves
- Matte black pipework
- Akrapovič branding

Measure both tailpipes and the space in the bumper before you order. Prefer a marbled pattern to a woven one? See the [forged carbon pair](/products/akrapovic-dual-exhaust-tips-forged-carbon-pair).$t$),
  ('EAC-01058', $t$Four outlets with a marbled forged carbon pattern, so every piece looks slightly different. Forged carbon has no regular weave. It looks more like dark stone, with flakes that catch the light.

- One left and one right dual tip
- Forged carbon sleeves
- Black pipework
- Akrapovič branding

Made for cars with exhaust exits on both sides. Share your car model and tailpipe size, and our team will confirm the fit.$t$),
  ('EAC-01059', $t$Coloured flakes run through the forged carbon, so no two look the same. It is a small part that lets you repeat a colour from your calipers, badges or wrap.

- Choose dark blue, sky blue, green, pink or red
- Single round outlet
- Forged carbon sleeve

Tell our team your colour and tailpipe size when you ask for a price. Prefer plain carbon? See the [carbon fibre single tip](/products/akrapovic-single-exhaust-tip-carbon-fibre).$t$),
  ('EAC-01060', $t$A simple carbon upgrade for cars with one exhaust outlet. The sleeve hides a plain pipe and gives the rear a clean, finished end.

- Single round outlet
- Carbon fibre sleeve
- Shown in gloss and matte
- Akrapovič branding

Gloss carbon shines and shows the weave clearly. Matte is quieter and hides small marks better. Tell our team which one you want, along with the outside width of your tailpipe.$t$),
  ('EAC-01061', $t$Warm gold tones fade to violet at the outlets. Most burnt tips are blue, so this version looks different and works especially well with white, red and bronze details.

- Twin round outlets
- Burnt gold and violet finish, version V1
- Bolt-on fitting
- HKS branding

The same design is also available in [rainbow](/products/hks-dual-exhaust-tip-rainbow) and [black chrome](/products/hks-dual-exhaust-tip-black-chrome-round).$t$),
  ('EAC-01062', $t$Violet, blue, green and gold across the whole tip. This is the most colourful finish in the HKS dual range, for owners who want the exhaust to be seen.

- Twin round outlets
- Full rainbow burnt finish, version V2
- Bolt-on fitting
- HKS branding

Clean it with a soft cloth and mild soap. Rough metal polish can wear away a burnt colour finish.$t$),
  ('EAC-01063', $t$A darker, understated finish. Black chrome reflects like a mirror but stays dark, so it blends with a black diffuser and still shines in the sun.

- Twin round outlets
- Black chrome finish, version V3
- Bolt-on fitting
- HKS branding

Prefer wide outlets? The same finish is available with [squared-oval tips](/products/hks-dual-exhaust-tip-black-chrome-square).$t$),
  ('EAC-01064', $t$Wide outlets with a dark mirror finish. The squared-oval shape fills more of the bumper opening than round tips and gives the rear a heavier, more modern look.

- Twin squared-oval outlets
- Black chrome finish
- Bolt-on fitting
- HKS branding

Because the outlets are wide, measure the opening in your bumper as well as the tailpipe. Leave some space around the tip, as the metal gets hot.$t$),
  ('EAC-01065', $t$A complete intake kit, shown fitted in several engine bays. The kit includes a bracket and clamps as well as the pipe and filter, so the main parts arrive together.

- Filter height 155 mm, inlet 77 mm
- Pipe outer diameter 75.5 mm
- Hose length 500 mm
- Measurements are from the supplied size chart

Compare these sizes with your own intake pipe before you order. This is the one kit in our air filter range with a full size chart, which makes the fit easier to check.$t$),
  ('EAC-01066', $t$Bends and extends to suit different engine bays. Where a fixed metal pipe would hit the battery or a bracket, a flexible pipe can go around it.

- Extends and compresses, as shown
- Metal ends and brackets
- Black with silver ends

Use it to connect a cone filter or to bring cooler air towards the intake. Keep it away from belts, fans and the exhaust manifold, and fix it firmly so it does not rub.$t$),
  ('EAC-01067', $t$The classic honeycomb-top filter known from tuned cars. The green mushroom shape is one of the easiest parts to recognise at any car meet.

- Green mushroom-style filter
- HKS Super Power Flow packaging
- For compatible open intake setups

An open filter lets you hear more of the intake when you accelerate. Share the diameter of your intake pipe with our team, so we can check the neck size and any adapter you may need.$t$),
  ('EAC-01068', $t$A closed housing with a flexible hose to feed air to the filter. The housing covers the filter on all sides, which keeps it away from some of the heat in the engine bay.

- Choose black, silver, blue or red
- Filter housing, flexible hose and coupler
- K&N branding

This style also looks tidier than an open cone. The housing needs more room, so send a photo of your engine bay before you order.$t$),
  ('EAC-01069', $t$A visible carbon weave housing that brings a premium finish to the engine bay. The filter sits inside the housing, and a flexible hose feeds it with air.

- Gloss carbon fibre housing
- Hose, rubber couplers, clamps and bracket in the set
- Shown fitted in an engine bay

This is the only intake in our range with a carbon fibre housing. Tell our team your car and engine, and share a photo of the bay, to check that there is enough space.$t$),
  ('EAC-01070', $t$A simple cone filter with a clamp-on neck. If you already have an intake pipe and only need the filter, this is the straightforward choice.

- Red or blue, with a chrome ring
- Clamp-on neck
- Universal fit

Measure the outside of your intake pipe before you order, because the neck must match it closely. Need the pipe too? See the [filter kit with metal pipe](/products/universal-conical-air-filter-kit-metal-pipe).$t$),
  ('EAC-01071', $t$Two sounds from one exhaust. Press the remote to open the valve for a fuller note, or close it for quieter driving, early mornings and housing societies.

The twin tips have a black chrome finish, which looks dark and polished at the same time. It is the choice for cars with black trim, where bright chrome would stand out too much.

- Two black chrome tips with Borla branding
- Two key-fob remotes
- 1 year warranty
- Valve works by vacuum, through the control box supplied$t$),
  ('EAC-01072', $t$Open the valve for a fuller sound or close it for quieter driving, all from a key-fob remote. The twin tips carry a burnt blue finish that shifts through blue and violet, the colour people connect with hard-used race exhausts.

- Two burnt blue tips with Borla branding
- Two key-fob remotes
- Petrol and CNG cars recommended
- 1 year warranty

The supplier lists this finish as burnt and carbon. New to this type of exhaust? Read [how a valvetronic exhaust works](/guides/what-is-a-valvetronic-exhaust).$t$),
  ('EAC-01073', $t$A bright, classic look with a modern function. The chrome twin tips stay close to a factory style, while the remote-controlled valve lets you choose between a fuller and a quieter sound.

- Two chrome tips with Borla branding
- Two key-fob remotes
- Petrol and CNG cars recommended
- 1 year warranty

The supplier lists this finish as chrome and carbon. Choose it if your car has chrome trim, or if you want the sound without a coloured tip.$t$),
  ('EAC-01074', $t$The simplest way into a remote-controlled exhaust. One polished outlet keeps the rear clean, and the valve gives you a fuller sound when it is open and a quieter one when it is closed.

- One polished outlet with Borla branding
- Two key-fob remotes
- Petrol and CNG cars recommended
- 1 year warranty

A single outlet suits hatchbacks and compact cars where the bumper has one opening. Your fitter joins the muffler to your present pipe, so share the pipe diameter with our team first.$t$),
  ('EAC-01076', $t$Get a freer exhaust note with the option to calm it down. The DB killer is an insert that sits in the outlet to reduce the sound level, and it can be removed.

- Burnt blue tip with HKS branding
- Removable DB killer insert
- Single round outlet
- Universal fit

This muffler has no remote. The sound changes only when you fit or remove the insert by hand. If you want to change it from the driver's seat, choose a [valvetronic exhaust](/category/valvetronic-exhaust-systems).$t$),
  ('EAC-01077', $t$Made for a quad-tip setup, with a valve on each side. The T shape splits the exhaust to the left and right of the car, so both sides of the bumper have outlets.

- Outlets on both sides
- Remote-controlled valves
- Petrol and CNG cars recommended
- 1 year warranty

This layout needs space across the full width of the rear and a bumper with openings on both sides. Send our team a photo from under the rear of the car, so the fit can be checked before you order.$t$),
  ('EAC-01078', $t$A valvetronic muffler with a two-tone body in polished and black, finished with twin burnt blue tips. Open the valve for a fuller sound, or close it when you want to drive quietly.

- Two burnt blue tips with Remus branding
- Two key-fob remotes
- Petrol and CNG cars recommended
- 1 year warranty

The supplier lists this finish as burnt and carbon. If you prefer a plain bright tip, see the same style in [chrome](/products/remus-valvetronic-exhaust-dual-chrome-carbon).$t$),
  ('EAC-01079', $t$Twin chrome tips and a polished muffler, controlled from a key-fob remote. The finish is easy to match with any body colour and simple to keep clean.

- Two chrome tips with Remus branding
- Two key-fob remotes
- Petrol and CNG cars recommended
- 1 year warranty

The supplier lists this finish as chrome and carbon. With the valve closed the exhaust is quieter for daily driving. With the valve open, more gas takes the direct path and the sound is fuller.$t$),
  ('EAC-01080', $t$One outlet, one remote, two characters. This single-tip muffler keeps the rear simple, and the valve lets you decide how much of the exhaust you hear.

- One polished outlet with Remus branding
- Two key-fob remotes
- Petrol and CNG cars recommended
- 1 year warranty

It suits cars with one opening in the bumper and owners who prefer the sound to the show. Watch and listen to a real recording of our valvetronic exhausts on the [home page](/).$t$),
  ('EAC-01081', $t$Three deep fins for a clean, sporty rear look. With fewer fins, each one is larger, so the design stays bold and simple.

- Three large fins
- Gloss black
- Made for the Volkswagen Polo

We list three diffusers for the Polo. This is the simplest. The [5 fin](/products/polo-5-fin-diffuser) has more detail, and the [6 fin](/products/polo-6-fin-diffuser) adds a red centre light.$t$),
  ('EAC-01082', $t$Five fins across the lower rear bumper give the Polo a balanced, motorsport-inspired finish. The photos show it fitted on two customer cars.

- Five fins
- Black finish
- Made for the Volkswagen Polo

It sits between our 3 fin and 6 fin versions in detail. Add the [Batman style roof spoiler](/products/batman-spoiler-volkswagen-polo) to finish the top of the rear in the same style.$t$),
  ('EAC-01083', $t$Wraps around the lower rear bumper, with a red light in the middle. The light follows the style of the rain light on a Formula 1 car.

- Six fins in gloss black acrylic
- One 72 LED F1 style light
- Fittings included
- Made for the Volkswagen Polo

The light needs a power connection, so ask an auto electrician to wire it. Check with your fitter how it should be connected, because rules apply to extra red lights at the rear of a car.$t$),
  ('EAC-01084', $t$Pointed inner edges give the Polo's mirrors a sharper shape. In gloss black, they link well with a black roof, window louvres or a dark grille.

- Left and right caps
- Gloss black
- Made for the Volkswagen Polo

A quick change with a clear effect from the front and the side. Tell our team your Polo's year, because the mirror housing is not the same on every version.$t$),
  ('EAC-01085', $t$A small change that gives the front a more focused look. The eyelids sit along the top edge of the headlights, so the lamps appear narrower.

- Left and right pieces
- Black
- Made for the Volkswagen Polo

They should cover only the upper edge and not the beam. Check the light on a wall at night after fitting, to be sure that the full beam still reaches the road.$t$),
  ('EAC-01086', $t$Everything you see in the photo, including GT type side skirts. The kit brings the GTI front, rear and sides to a standard Polo in one project.

- Front bumper with GTI style grille
- Rear bumper with diffuser
- Fog lamps and trims
- GT type side skirts

The parts are unpainted, so your body shop can match them to your car. Prefer a rally look? See the [WRC style kit](/products/polo-wrc-body-kit) for the same car.$t$),
  ('EAC-01087', $t$A visible carbon weave with a centre scoop and side vents. It gives the Polo a serious, track-inspired front, even with the standard bumper.

- Carbon fibre bonnet
- Centre scoop and side vents
- Made for the Volkswagen Polo

The hinges, lock and gaps must be set by an experienced body shop. Protect the gloss surface with wax or a clear coating, because strong sunlight is hard on any exposed carbon part.$t$),
  ('EAC-01088', $t$A bold light signature, shown fitted on a white Polo. The pattern is inspired by the Audi Q2, and the dark lens hides the bulbs when the lights are off.

- Q2 style red light pattern
- Smoked lens
- For the Volkswagen Polo

After fitting, test the tail, brake, reverse and indicator lights. For a matching front, look at the [Redline headlamps](/products/polo-redline-headlamps).$t$),
  ('EAC-01089', $t$Swap the chrome logos for a darker finish. This is one of the smallest upgrades for the Polo, and it completes a blacked-out look.

- One large and one small logo
- Choose gloss black or carbon-look
- For the 2011 to 2018 Volkswagen Polo

Choose gloss black to match a black roof or mirrors. Choose carbon-look if you already have carbon details on the car.$t$),
  ('EAC-01090', $t$Follows the shape of the Polo front bumper, so there are no large gaps at the corners. That is the main advantage over a universal splitter.

- Made for the Volkswagen Polo
- Choose gloss black or carbon-look

The Polo's bumper changed over the years and differs on GT and GTI style cars. Send us a photo of your front bumper, and tell us the finish you want.$t$),
  ('EAC-01091', $t$A twin U-shaped light design with a GTI-inspired red line. The black housing makes the lamps look deeper than the factory units.

- Projector style headlamps
- Black housing with a red line
- Left and right lamps
- For the Volkswagen Polo

The red line matches a GTI style grille. Have the beam height checked after fitting, so that you see well and do not dazzle others.$t$),
  ('EAC-01093', $t$Slatted covers that add a muscle car touch to the rear side windows. They also give the rear of the cabin a little more shade.

- Left and right pieces
- Gloss black
- For the 2011 to 2018 Volkswagen Polo

You can still see out between the slats, but the view is reduced, so check your blind spots carefully. Clean the glass well before fitting, because dust under a louvre is hard to reach later.$t$),
  ('EAC-01094', $t$A rally-inspired transformation for the Polo. The kit changes both bumpers, the grille and the side skirts, so the whole car follows the WRC theme.

- Front and rear bumpers
- Grille and side skirts
- Fog lamps and trims, as shown
- Unpainted

Plan the painting and fitting with a body shop before you order. If you prefer a cleaner road-car look, see the [GTI style kit](/products/polo-gti-body-kit).$t$),
  ('EAC-01095', $t$Pointed inner edges give the mirrors a sharper shape. One design fits two sister cars, the Volkswagen Virtus and the Skoda Slavia.

- Left and right caps
- Choose gloss black or carbon finish
- For the Virtus and Slavia

Gloss black suits cars with a black roof or black wheels. The carbon finish goes well with a [carbon logo set](/products/virtus-logo-set-full-carbon) on the Virtus.$t$),
  ('EAC-01096', $t$A centre section with matching corner pieces. Because it comes in three parts, the diffuser follows the full width of the rear bumper and not only the middle.

- Four fins
- One centre and two corner sections
- Gloss black
- For the Volkswagen Virtus

It pairs well with the [M4 style lip spoiler](/products/virtus-m4-style-lip-spoiler) for a complete rear.$t$),
  ('EAC-01097', $t$A raised edge that follows the boot line. A ducktail is higher than a lip spoiler, but it has no stands or gap, so it still looks like part of the car.

- For the Volkswagen Virtus and Skoda Slavia
- Gloss black ABS
- Shown fitted on a Skoda Slavia

This spoiler may also suit other sedans. Share your car's model and the width of the boot lid, and our team will check.$t$),
  ('EAC-01098', $t$Frames the fog lamps with slim blades. The covers replace a plain area of the front bumper with some shape, and they look good even on a car without a splitter.

- Left and right covers
- Gloss black ABS
- For the Volkswagen Virtus
- Shown fitted and off the car

Add the [Virtus front splitter](/products/virtus-front-splitter) below them for a complete front.$t$),
  ('EAC-01099', $t$Swap the chrome logos for a darker finish. This set mixes gloss black with a carbon pattern, so the logo keeps its shape and is still easy to read.

- One large and one small logo
- For the front and rear of the Volkswagen Virtus

Choose this version for a black car or black trim. If you want the pattern on the whole logo, see the [full carbon set](/products/virtus-logo-set-full-carbon).$t$),
  ('EAC-01100', $t$Swap the chrome logos for a carbon pattern. The pattern covers the whole logo, for owners who already have carbon-look details on the car.

- One large and one small logo
- ABS with a hydro-dipped carbon pattern
- For the front and rear of the Volkswagen Virtus

Hydro-dipping puts the pattern on the surface of the ABS. It is a carbon look, not real carbon fibre.$t$),
  ('EAC-01101', $t$A slim lip with raised ends, inspired by the BMW M4. It adds a sharp edge to the boot and keeps the clean shape of the sedan.

- M4 style spoiler in gloss black ABS
- Double-sided tape included
- For the Volkswagen Virtus and Skoda Slavia

Tape fitting means no holes in the boot lid. Clean the surface well, warm the tape slightly and press firmly along the full length. Want more height? See the [ducktail spoiler](/products/virtus-slavia-ducktail-spoiler).$t$),
  ('EAC-01102', $t$A slim blade that extends the roof line above the rear window. It changes the side view of the Virtus and gives the roof a sportier end.

- Sits at the top of the rear glass
- Gloss black
- For the Volkswagen Virtus

A roof spoiler can be used together with a boot spoiler. Choose the slim [M4 style lip](/products/virtus-m4-style-lip-spoiler) below it if you want both without making the rear look busy.$t$),
  ('EAC-01103', $t$Follows the shape of the Virtus front bumper for a clean, low line. The three-piece design helps the splitter sit close to the bumper at the corners.

- Three pieces for the front
- Gloss black ABS
- Shaped for the Volkswagen Virtus

This splitter can also fit other cars after alteration by a fitter. Add the matching [Virtus side skirts](/products/virtus-side-skirts) to carry the line along the car.$t$),
  ('EAC-01104', $t$Lowers the look of the car from the side. The skirts are shaped for the Virtus, so they run cleanly between the front and rear wheel arches.

- Left and right skirts
- Gloss black
- Made for the Volkswagen Virtus

They go with the matching [front splitter](/products/virtus-front-splitter). Fit both at the same time if you can, so the front and side lines sit at the same height.$t$),
  ('EAC-01105', $t$A small detail you see on every drive. The badge sits on the lower spoke of the steering wheel and gives a standard Virtus the GT touch.

- Choose gloss black with red edge or carbon pattern
- For the Volkswagen Virtus steering wheel

Pick the red edge to match red stitching or GT trim. Pick the carbon pattern to go with a [carbon fibre steering wheel](/products/volkswagen-virtus-carbon-fibre-steering-wheel). Clean the spoke before you fix the badge.$t$),
  ('EAC-01106', $t$Slatted covers for the small rear windows of the Virtus. They turn a plain piece of glass into a sporty detail that shows from the side.

- Left and right pieces
- Gloss black
- For the Volkswagen Virtus
- Shown fitted and off the car

They match other gloss black parts such as the [mirror caps](/products/virtus-slavia-mirror-caps) and the [side skirts](/products/virtus-side-skirts).$t$)
) v(sku, description)
where p.sku = v.sku;

-- The owner's own text for the LC300 style wheel names these three cars, so the car finder can show it too.
insert into public.product_compatibility (product_id, brand_id, model_id)
select p.id, m.brand_id, m.id from public.products p, public.car_models m join public.car_brands b on b.id = m.brand_id
where p.sku = 'EAC-01040' and b.slug = 'toyota' and m.slug in ('innova-hycross', 'innova-crysta', 'fortuner')
  and not exists (select 1 from public.product_compatibility c where c.product_id = p.id and c.model_id = m.id);

-- >>> 20261230000001_ask_mcqueen.sql
-- The privacy text says what happens to questions typed into "Ask McQueen". Changes nothing else in it, and leaves it unpublished if it is.
update public.policy_pages set body = replace(body, E'\n\n## Information collected automatically', E'\n- **Questions to "Ask McQueen":** your questions are sent to an artificial intelligence service (Google), which writes the answers and may use the text to improve its services. We do not store the conversation on our website. Please do not type personal details.\n\n## Information collected automatically')
where slug = 'privacy-policy' and body not like '%Ask McQueen%';

-- >>> 20261231000001_car_studio.sql
-- "Explore the Machine" becomes "Build Your Car". The section keeps its key, so its place and its on/off switch stay as they are.
-- Run this together with switching on CAR_STUDIO=on.
update public.page_sections set label = 'Build your car', heading = 'Build Your Car.', body = 'Choose your car and colour, add a part and see how it could look.'
where page = 'home' and key = 'machine';

-- >>> 20261231000002_compliance.sql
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

-- >>> 20261231000003_brand.sql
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

-- >>> 20261231000004_phase2.sql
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

-- "Find Your Fit" and "Build Your Car" become one: the homepage section is now the first step of Build Your Car.
-- Only texts that were never changed in the admin panel are replaced.
update public.page_sections set label = 'Build your car: choose your car' where page = 'home' and key = 'finder';
update public.page_sections set heading = 'Build Your Car.' where page = 'home' and key = 'finder' and heading = 'Find Your Fit.';
update public.page_sections set body = 'See the parts that fit your car, how they could look on it and what they could cost.' where page = 'home' and key = 'finder' and body = 'Contact our team to confirm compatibility with your vehicle.';
update public.page_sections set cta_label = 'Show My Car', cta_href = '/build-your-car' where page = 'home' and key = 'finder' and cta_label = 'Show Parts';
update public.page_sections set cta2_label = 'Build Your Car', cta2_href = '/build-your-car' where page = 'home' and key = 'hero' and cta2_href = '#find-your-fit';

-- The Super Admin decides how many new AI car pictures may be made in a day, because every new picture costs money. 0 stops new pictures.
create table public.studio_settings (
  id smallint primary key default 1 check (id = 1),
  daily_limit int not null default 15 check (daily_limit between 0 and 500),
  visitor_limit int not null default 12 check (visitor_limit between 1 and 100),
  updated_at timestamptz not null default now()
);
insert into public.studio_settings (id) values (1);
alter table public.studio_settings enable row level security;
revoke all on public.studio_settings from anon, authenticated;
grant select, update (daily_limit, visitor_limit) on public.studio_settings to authenticated;
grant all on public.studio_settings to service_role;
create policy "super admin reads picture limit" on public.studio_settings for select to authenticated using ((select app.is_super_admin()));
create policy "super admin edits picture limit" on public.studio_settings for update to authenticated using ((select app.is_super_admin())) with check ((select app.is_super_admin()));
create trigger touch before update on public.studio_settings for each row execute function app.touch();
create trigger log_change after update on public.studio_settings for each row execute function app.log_change('AI car picture limit', 'daily_limit');

notify pgrst, 'reload schema';

-- Seeing a product on your own car is a paid service. The customer pays our team outside the website,
-- and a Super Admin gives that email address a number of products. One product on one car in one colour uses one of them.
-- (studio_settings.visitor_limit is no longer used: the number of products is the limit for each customer.)
alter table public.studio_settings add column preview_price int not null default 150 check (preview_price between 0 and 100000);
grant update (preview_price) on public.studio_settings to authenticated;

create table public.preview_customers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique check (email = lower(trim(email)) and length(email) between 5 and 254),
  name text not null default '' check (length(name) <= 80),
  phone text not null default '' check (length(phone) <= 20),
  note text not null default '' check (length(note) <= 300),
  code text not null check (code ~ '^[A-Z2-9]{8}$'),
  allowed int not null default 1 check (allowed between 0 and 500),
  is_active boolean not null default true,
  last_seen_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table public.preview_unlocks (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.preview_customers (id) on delete cascade,
  product_id uuid references public.products (id) on delete set null,
  product_name text not null,
  brand text not null, model text not null, car text not null,
  year int not null default 0,   -- 0: the customer did not choose a year
  fuel text not null default '',
  colour text not null,
  created_at timestamptz not null default now(),
  unique (customer_id, product_id, brand, model, year, colour)
);
create index preview_unlocks_product_idx on public.preview_unlocks (product_id);

alter table public.preview_customers enable row level security;
alter table public.preview_unlocks enable row level security;
revoke all on public.preview_customers, public.preview_unlocks from anon, authenticated;
grant select, insert, update, delete on public.preview_customers to authenticated;
grant select on public.preview_unlocks to authenticated;
grant all on public.preview_customers, public.preview_unlocks to service_role;
create policy "super admin manages preview customers" on public.preview_customers for all to authenticated using ((select app.is_super_admin())) with check ((select app.is_super_admin()));
create policy "super admin reads unlocks" on public.preview_unlocks for select to authenticated using ((select app.is_super_admin()));
create trigger touch before update on public.preview_customers for each row execute function app.touch();
create trigger log_change after insert or update or delete on public.preview_customers for each row execute function app.log_change('car preview customer', 'email');

-- Uses one product of the customer, or finds the one that was unlocked before. Null: nothing left. Two clicks at once can never use more than is allowed.
create function public.use_preview(p_customer uuid, p_product uuid, p_name text, p_brand text, p_model text, p_car text, p_year int, p_fuel text, p_colour text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare n int; found_id uuid;
begin
  select allowed into n from public.preview_customers where id = p_customer and is_active for update;
  if n is null then return null; end if;
  select id into found_id from public.preview_unlocks where customer_id = p_customer and product_id = p_product and brand = p_brand and model = p_model and year = p_year and colour = p_colour;
  if found_id is not null then return found_id; end if;
  if (select count(*) from public.preview_unlocks where customer_id = p_customer) >= n then return null; end if;
  insert into public.preview_unlocks (customer_id, product_id, product_name, brand, model, car, year, fuel, colour)
  values (p_customer, p_product, p_name, p_brand, p_model, p_car, p_year, p_fuel, p_colour) returning id into found_id;
  return found_id;
end $$;
revoke execute on function public.use_preview(uuid, uuid, text, text, text, text, int, text, text) from public, anon, authenticated;
grant execute on function public.use_preview(uuid, uuid, text, text, text, text, int, text, text) to service_role;

-- The price is shown on the website. Nothing else in studio_settings is public.
create function public.preview_price() returns int language sql stable security definer set search_path = '' as $$ select preview_price from public.studio_settings where id = 1 $$;
revoke execute on function public.preview_price() from public;
grant execute on function public.preview_price() to anon, authenticated, service_role;

update public.page_sections set cta_label = 'Find My Products' where page = 'home' and key = 'finder' and cta_label = 'Show My Car';
update public.page_sections set body = 'See every product for your car, what it could cost, and how it could look on your own car.' where page = 'home' and key = 'finder' and body = 'See the parts that fit your car, how they could look on it and what they could cost.';
update public.policy_pages set body = replace(body, E'\n- **Enquiries:**', E'\n- **Car previews:** if you buy previews of products on your car, we store your email address, your name and phone number if you give them, and the cars and products you chose. A cookie keeps you signed in on your device. Google makes the pictures from the car, the colour and our product photos. We do not send it your personal details.\n- **Enquiries:**')
  where slug = 'privacy-policy' and body not like '%Car previews:%';

notify pgrst, 'reload schema';

-- The AI assistant is called Mc King now.
update public.policy_pages set body = replace(body, 'McQueen', 'Mc King') where slug = 'privacy-policy' and body like '%McQueen%';
