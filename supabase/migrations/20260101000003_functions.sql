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
