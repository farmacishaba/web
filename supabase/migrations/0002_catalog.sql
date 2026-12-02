-- Funksionet e katalogut për website-in publik. Zbatohet RLS (security invoker).
-- Mund të ekzekutohet disa herë.

-- Karta e produktit si JSON.
create or replace function public.product_card(p public.products)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object(
    'id', p.id,
    'slug', p.slug,
    'name', p.name,
    'brandName', b.name,
    'brandSlug', b.slug,
    'shortDescription', p.short_description,
    'price', p.price,
    'oldPrice', p.old_price,
    'inStock', p.in_stock,
    'image', p.images[1]
  )
  from (select 1) one
  left join public.brands b on b.id = p.brand_id;
$$;

-- Lista e produkteve me filtra, renditje, faqe dhe vlerat për filtrat.
-- p_category dhe p_brand përcaktojnë faqen; të tjerët janë filtrat e vizitorit.
create or replace function public.search_products(
  p_category text default null,   -- path, p.sh. 'dermokozmetike/fytyra'
  p_brand text default null,      -- slug i markës
  p_query text default null,
  p_brands text[] default null,
  p_min integer default null,
  p_max integer default null,
  p_in_stock boolean default false,
  p_sort text default 'newest',   -- newest | price_asc | price_desc | name
  p_limit integer default 24,
  p_offset integer default 0
)
returns jsonb
language sql
stable
set search_path = ''
as $$
  with words as (
    select array(
      select w
      from unnest(regexp_split_to_array(
        public.normalize_text(left(coalesce(p_query, ''), 100)), '\s+'
      )) w
      where w <> ''
    ) as list
  ),
  base as (
    select p.*
    from public.products p, words
    where p.is_active
      and (p_category is null or exists (
        select 1
        from public.product_categories pc
        join public.categories c on c.id = pc.category_id
        where pc.product_id = p.id
          and (c.path = p_category or starts_with(c.path, p_category || '/'))
      ))
      and (p_brand is null or p.brand_id = (
        select id from public.brands where slug = p_brand
      ))
      and not exists (
        select 1 from unnest(words.list) w where strpos(p.search_text, w) = 0
      )
  ),
  filtered as (
    select base.*
    from base
    left join public.brands b on b.id = base.brand_id
    where (coalesce(cardinality(p_brands), 0) = 0 or b.slug = any (p_brands))
      and (p_min is null or base.price >= p_min)
      and (p_max is null or base.price <= p_max)
      and (not coalesce(p_in_stock, false) or base.in_stock)
  ),
  page as (
    select f.id,
      row_number() over (
        order by
          case when p_sort = 'price_asc' then f.price end asc,
          case when p_sort = 'price_desc' then f.price end desc,
          case when p_sort = 'name' then public.normalize_text(f.name) end asc,
          f.created_at desc,
          f.id
      ) as position
    from filtered f
    order by position
    limit least(greatest(coalesce(p_limit, 24), 1), 96)
    offset greatest(coalesce(p_offset, 0), 0)
  )
  select jsonb_build_object(
    'total', (select count(*) from filtered),
    'items', coalesce((
      select jsonb_agg(public.product_card(p) order by page.position)
      from page join public.products p on p.id = page.id
    ), '[]'::jsonb),
    'brands', coalesce((
      select jsonb_agg(
        jsonb_build_object('slug', x.slug, 'name', x.name, 'count', x.n)
        order by public.normalize_text(x.name)
      )
      from (
        select b.slug, b.name, count(*) as n
        from base join public.brands b on b.id = base.brand_id
        group by b.slug, b.name
      ) x
    ), '[]'::jsonb),
    'minPrice', (select min(price) from base),
    'maxPrice', (select max(price) from base)
  );
$$;

-- Faqja e produktit: të dhënat, kategoria më e thellë dhe produktet e ngjashme.
create or replace function public.get_product(p_slug text)
returns jsonb
language sql
stable
set search_path = ''
as $$
  with item as (
    select * from public.products where slug = p_slug and is_active
  ),
  main_category as (
    select c.*
    from item
    join public.product_categories pc on pc.product_id = item.id
    join public.categories c on c.id = pc.category_id
    order by c.level desc, c.path
    limit 1
  ),
  related as (
    select p.id, p.created_at
    from public.products p, item
    where p.is_active
      and p.id <> item.id
      and exists (
        select 1 from public.product_categories pc, main_category m
        where pc.product_id = p.id and pc.category_id = m.id
      )
    order by p.created_at desc
    limit 8
  )
  select public.product_card(p) || jsonb_build_object(
    'sku', p.sku,
    'description', p.description,
    'usage', p.usage,
    'ingredients', p.ingredients,
    'warnings', p.warnings,
    'images', to_jsonb(p.images),
    'categoryPath', (select path from main_category),
    -- A bën pjesë në ndonjë nënkategori të "Farmaci" (për njoftimin ligjor)
    'isPharmacy', exists (
      select 1
      from public.product_categories pc
      join public.categories c on c.id = pc.category_id
      where pc.product_id = p.id
        and (c.path = 'farmaci' or starts_with(c.path, 'farmaci/'))
    ),
    'related', coalesce((
      select jsonb_agg(public.product_card(r) order by related.created_at desc)
      from related join public.products r on r.id = related.id
    ), '[]'::jsonb)
  )
  from item
  join public.products p on p.id = item.id;
$$;

grant execute on function
  public.normalize_text(text),
  public.product_card(public.products),
  public.search_products(text, text, text, text[], integer, integer, boolean, text, integer, integer),
  public.get_product(text)
to anon, authenticated, service_role;
