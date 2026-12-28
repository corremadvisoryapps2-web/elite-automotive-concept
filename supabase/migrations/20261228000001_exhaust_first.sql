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
