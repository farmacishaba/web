-- Porositë dhe funksionet e panelit admin. Mund të ekzekutohet disa herë.

-- ---------------------------------------------------------------------------
-- Krijimi i porosisë (vetëm nga serveri). Çmimet merren nga databaza.
-- Gabimet kthehen si "KODI" ose "KODI:detaj", që serveri t'i përkthejë.
-- ---------------------------------------------------------------------------
create or replace function public.place_order(p jsonb, p_user uuid default null)
returns jsonb
language plpgsql
set search_path = ''
as $$
declare
  v_method text := p ->> 'method';
  v_phone text := p ->> 'phone';
  v_requested integer;
  v_found integer;
  v_subtotal integer;
  v_fee integer := 0;
  v_unavailable text;
  v_order public.orders;
begin
  if (select count(*) from public.orders
      where phone = v_phone and created_at > now() - interval '1 hour') >= 5 then
    raise exception 'RATE';
  end if;

  with wanted as (
    select (item ->> 'id')::uuid as id,
           least(sum((item ->> 'quantity')::integer), 99)::integer as quantity
    from jsonb_array_elements(p -> 'items') item
    where (item ->> 'quantity')::integer > 0
    group by 1
  )
  select count(*), count(pr.id),
         coalesce(sum(pr.price * w.quantity), 0),
         string_agg(pr.name, ', ') filter (where not pr.in_stock)
  into v_requested, v_found, v_subtotal, v_unavailable
  from wanted w
  left join public.products pr on pr.id = w.id and pr.is_active;

  if v_requested = 0 or v_requested > 50 then raise exception 'EMPTY'; end if;
  if v_found <> v_requested then raise exception 'MISSING'; end if;
  if v_unavailable is not null then raise exception 'STOCK:%', v_unavailable; end if;

  if v_method = 'delivery' then
    v_fee := coalesce(
      (select (value #>> '{}')::integer from public.settings where key = 'shipping_fee'),
      300
    );
  end if;

  -- Klienti duhet të ketë parë të njëjtin total.
  if (p ->> 'expectedTotal')::integer is distinct from v_subtotal + v_fee then
    raise exception 'PRICE';
  end if;

  insert into public.orders (
    user_id, first_name, last_name, phone, email, delivery_method,
    pickup_location, city, street, courier_note, subtotal, shipping_fee, total
  ) values (
    p_user,
    p ->> 'firstName',
    p ->> 'lastName',
    v_phone,
    nullif(p ->> 'email', ''),
    v_method,
    case when v_method = 'pickup' then p ->> 'pickup' end,
    case when v_method = 'delivery' then nullif(p ->> 'city', '') end,
    case when v_method = 'delivery' then nullif(p ->> 'street', '') end,
    case when v_method = 'delivery' then nullif(p ->> 'note', '') end,
    v_subtotal, v_fee, v_subtotal + v_fee
  ) returning * into v_order;

  insert into public.order_items (order_id, product_id, product_name, brand_name, unit_price, quantity)
  select v_order.id, pr.id, pr.name, b.name, pr.price, w.quantity
  from (
    select (item ->> 'id')::uuid as id,
           least(sum((item ->> 'quantity')::integer), 99)::integer as quantity
    from jsonb_array_elements(p -> 'items') item
    where (item ->> 'quantity')::integer > 0
    group by 1
  ) w
  join public.products pr on pr.id = w.id
  left join public.brands b on b.id = pr.brand_id;

  if p_user is not null then
    delete from public.cart_items where user_id = p_user;
  end if;

  return jsonb_build_object('id', v_order.id, 'orderNumber', v_order.order_number);
end;
$$;

revoke all on function public.place_order(jsonb, uuid) from public, anon, authenticated;
grant execute on function public.place_order(jsonb, uuid) to service_role;

-- ---------------------------------------------------------------------------
-- Paneli admin (security invoker: RLS lejon shkrimin vetëm për adminin)
-- ---------------------------------------------------------------------------
create or replace function public.admin_stats()
returns jsonb
language sql
stable
set search_path = ''
as $$
  with bounds as (
    select
      date_trunc('day', now() at time zone 'Europe/Tirane') at time zone 'Europe/Tirane' as today,
      date_trunc('month', now() at time zone 'Europe/Tirane') at time zone 'Europe/Tirane' as month
  )
  select jsonb_build_object(
    'newToday', count(*) filter (where o.created_at >= b.today),
    'pending', count(*) filter (
      where o.status in ('new', 'confirmed', 'shipping', 'ready_for_pickup')),
    'unconfirmed', count(*) filter (where o.status = 'new'),
    'totalToday', coalesce(sum(o.total) filter (
      where o.created_at >= b.today and o.status <> 'cancelled'), 0),
    'totalMonth', coalesce(sum(o.total) filter (
      where o.created_at >= b.month and o.status <> 'cancelled'), 0),
    'products', (select count(*) from public.products)
  )
  from bounds b
  left join public.orders o on true
  group by b.today, b.month;
$$;

create or replace function public.admin_products(
  p_query text default null,
  p_filter text default null,   -- out | hidden | nophoto
  p_limit integer default 30,
  p_offset integer default 0
)
returns jsonb
language sql
stable
set search_path = ''
as $$
  with filtered as (
    select p.*
    from public.products p
    where not exists (
        select 1
        from unnest(regexp_split_to_array(
          public.normalize_text(coalesce(p_query, '')), '\s+')) w
        where w <> '' and strpos(p.search_text, w) = 0
      )
      and case coalesce(p_filter, '')
        when 'out' then not p.in_stock
        when 'hidden' then not p.is_active
        when 'nophoto' then cardinality(p.images) = 0
        else true
      end
  )
  select jsonb_build_object(
    'total', (select count(*) from filtered),
    'items', coalesce((
      select jsonb_agg(
        jsonb_build_object(
          'id', x.id, 'name', x.name, 'slug', x.slug, 'sku', x.sku,
          'price', x.price, 'inStock', x.in_stock, 'isActive', x.is_active,
          'image', x.images[1],
          'brandName', (select name from public.brands where id = x.brand_id)
        ) order by x.updated_at desc, x.id)
      from (
        select * from filtered
        order by updated_at desc, id
        limit p_limit offset greatest(p_offset, 0)
      ) x
    ), '[]'::jsonb)
  );
$$;

-- Ruan produktin dhe kategoritë e tij në një transaksion. Kthen id-në.
create or replace function public.save_product(p jsonb)
returns uuid
language plpgsql
set search_path = ''
as $$
declare
  v_id uuid := nullif(p ->> 'id', '')::uuid;
  v_base text := p ->> 'slug';
  v_slug text := p ->> 'slug';
  v_n integer := 1;
  v_images text[] := array(select jsonb_array_elements_text(coalesce(p -> 'images', '[]')));
begin
  if not (select private.is_admin()) then
    raise exception 'Nuk keni të drejta.';
  end if;

  while exists (
    select 1 from public.products where slug = v_slug and id is distinct from v_id
  ) loop
    v_n := v_n + 1;
    v_slug := v_base || '-' || v_n;
  end loop;

  if v_id is null then
    insert into public.products (name, slug, price) values (p ->> 'name', v_slug, 0)
    returning id into v_id;
  end if;

  update public.products set
    name = p ->> 'name',
    slug = v_slug,
    brand_id = nullif(p ->> 'brandId', '')::uuid,
    price = (p ->> 'price')::integer,
    old_price = nullif(p ->> 'oldPrice', '')::integer,
    in_stock = coalesce((p ->> 'inStock')::boolean, true),
    is_active = coalesce((p ->> 'isActive')::boolean, true),
    sku = nullif(p ->> 'sku', ''),
    barcode = nullif(p ->> 'barcode', ''),
    short_description = nullif(p ->> 'shortDescription', ''),
    description = nullif(p ->> 'description', ''),
    usage = nullif(p ->> 'usage', ''),
    ingredients = nullif(p ->> 'ingredients', ''),
    warnings = nullif(p ->> 'warnings', ''),
    images = v_images
  where id = v_id;

  if not found then
    raise exception 'Produkti nuk u gjet.';
  end if;

  delete from public.product_categories where product_id = v_id;
  insert into public.product_categories (product_id, category_id)
  select v_id, value::uuid
  from jsonb_array_elements_text(coalesce(p -> 'categoryIds', '[]'));

  return v_id;
end;
$$;

grant execute on function
  public.admin_stats(),
  public.admin_products(text, text, integer, integer),
  public.save_product(jsonb)
to authenticated, service_role;
revoke execute on function
  public.admin_stats(),
  public.admin_products(text, text, integer, integer),
  public.save_product(jsonb)
from public, anon;
