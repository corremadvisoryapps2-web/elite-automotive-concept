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
