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
