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
