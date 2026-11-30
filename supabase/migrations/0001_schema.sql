-- Farmaci Shaba: skema fillestare, funksionet, RLS dhe Storage.
-- Ekzekutohet një herë në Supabase → SQL Editor (ose me `supabase db push`).

create schema if not exists private;

-- ---------------------------------------------------------------------------
-- Funksione ndihmëse
-- ---------------------------------------------------------------------------

-- Normalizim për kërkim: "Kremë Çaj" → "kreme caj".
create or replace function public.normalize_text(value text)
returns text
language sql
immutable
parallel safe
set search_path = ''
as $$
  select translate(
    lower(coalesce(value, '')),
    'ëËçÇáàâäãåéèêÉÈÊíìîïóòôöõúùûüñ',
    'eeccaaaaaaeeeeeeiiiiooooouuuun'
  );
$$;

create or replace function private.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- Profilet dhe rolet
-- ---------------------------------------------------------------------------

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  first_name text,
  last_name text,
  phone text,
  role text not null default 'customer' check (role in ('customer', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role = 'admin'
  );
$$;

-- Çdo përdorues i ri merr automatikisht profil me rolin "customer".
create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email, first_name, last_name, phone)
  values (
    new.id,
    new.email,
    new.raw_user_meta_data ->> 'first_name',
    new.raw_user_meta_data ->> 'last_name',
    new.raw_user_meta_data ->> 'phone'
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.handle_new_user();

create or replace function private.handle_user_email_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.profiles set email = new.email where id = new.id;
  return new;
end;
$$;

create trigger on_auth_user_email_changed
  after update of email on auth.users
  for each row execute function private.handle_user_email_change();

-- Jep rolin admin. Thirret vetëm nga SQL Editor (jo nga website-i):
--   select private.make_admin('farmacishaba@gmail.com');
create or replace function private.make_admin(admin_email text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.profiles p
  set role = 'admin'
  from auth.users u
  where u.id = p.id
    and lower(u.email) = lower(admin_email)
    and u.email_confirmed_at is not null;

  if not found then
    raise exception 'Nuk u gjet përdorues me email të konfirmuar: %', admin_email;
  end if;

  return 'OK: ' || admin_email || ' tani është admin.';
end;
$$;

create table public.addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  label text,
  first_name text not null,
  last_name text not null,
  phone text not null,
  city text not null,
  street text not null,
  note text,
  is_default boolean not null default false,
  created_at timestamptz not null default now()
);
create index addresses_user_idx on public.addresses (user_id);

-- ---------------------------------------------------------------------------
-- Katalogu
-- ---------------------------------------------------------------------------

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid references public.categories (id) on delete restrict,
  name text not null,
  slug text not null check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  -- "dermokozmetike/fytyra/serume"; llogaritet nga trigger-at
  path text not null unique,
  level smallint not null check (level between 1 and 3),
  sort_order integer not null default 0,
  description text,
  image_url text,
  created_at timestamptz not null default now(),
  unique nulls not distinct (parent_id, slug)
);
create index categories_parent_idx on public.categories (parent_id, sort_order);

create or replace function private.set_category_path()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  parent public.categories;
begin
  if new.parent_id is null then
    new.path := new.slug;
    new.level := 1;
    return new;
  end if;

  select * into parent from public.categories where id = new.parent_id;

  if parent.id = new.id
     or (tg_op = 'UPDATE' and starts_with(parent.path, old.path || '/')) then
    raise exception 'Kategoria nuk mund të vendoset brenda vetes.';
  end if;
  if parent.level >= 3 then
    raise exception 'Lejohen maksimumi 3 nivele kategorish.';
  end if;

  new.path := parent.path || '/' || new.slug;
  new.level := parent.level + 1;
  return new;
end;
$$;

create trigger categories_set_path
  before insert or update on public.categories
  for each row execute function private.set_category_path();

-- Kur ndryshon slug-u ose prindi, rifreskohen edhe nënkategoritë.
create or replace function private.refresh_category_children()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  update public.categories set parent_id = parent_id where parent_id = new.id;
  return new;
end;
$$;

create trigger categories_refresh_children
  after update on public.categories
  for each row
  when (old.path is distinct from new.path or old.level is distinct from new.level)
  execute function private.refresh_category_children();

create table public.brands (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  logo_url text,
  main_category_id uuid references public.categories (id) on delete set null,
  is_featured boolean not null default false, -- shfaqet në ballinë
  created_at timestamptz not null default now()
);
create index brands_category_idx on public.brands (main_category_id);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  brand_id uuid references public.brands (id) on delete set null,
  price integer not null check (price >= 0),        -- në Lekë
  old_price integer check (old_price > price),      -- vetëm kur ka zbritje
  in_stock boolean not null default true,
  is_active boolean not null default true,
  sku text unique,
  barcode text,
  short_description text,
  description text,
  usage text,
  ingredients text,
  warnings text,
  images text[] not null default '{}',              -- e para është kryesorja
  search_text text not null default '',             -- mbushet nga trigger-i
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index products_brand_idx on public.products (brand_id);
create index products_newest_idx on public.products (created_at desc) where is_active;
create index products_price_idx on public.products (price) where is_active;

create or replace function private.set_product_search_text()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.search_text := public.normalize_text(concat_ws(
    ' ',
    new.name,
    (select b.name from public.brands b where b.id = new.brand_id),
    new.sku,
    new.barcode,
    new.short_description
  ));
  return new;
end;
$$;

create trigger products_set_search_text
  before insert or update on public.products
  for each row execute function private.set_product_search_text();

create trigger products_set_updated_at
  before update on public.products
  for each row execute function private.set_updated_at();

create or replace function private.refresh_brand_products()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  update public.products set brand_id = brand_id where brand_id = new.id;
  return new;
end;
$$;

create trigger brands_refresh_products
  after update of name on public.brands
  for each row execute function private.refresh_brand_products();

create table public.product_categories (
  product_id uuid not null references public.products (id) on delete cascade,
  category_id uuid not null references public.categories (id) on delete cascade,
  primary key (product_id, category_id)
);
create index product_categories_category_idx on public.product_categories (category_id);

-- ---------------------------------------------------------------------------
-- Porositë
-- ---------------------------------------------------------------------------

create sequence public.order_number_seq start 1001;

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique
    default 'FS-' || nextval('public.order_number_seq'),
  user_id uuid references public.profiles (id) on delete set null,
  status text not null default 'new' check (status in (
    'new',               -- E re
    'confirmed',         -- E konfirmuar
    'shipping',          -- Në dërgim
    'ready_for_pickup',  -- Gati për tërheqje
    'delivered',         -- E dorëzuar
    'picked_up',         -- E tërhequr
    'cancelled'          -- E anuluar
  )),
  first_name text not null,
  last_name text not null,
  phone text not null,
  email text,
  delivery_method text not null check (delivery_method in ('delivery', 'pickup')),
  pickup_location text check (pickup_location in ('durres', 'golem')),
  city text,
  street text,
  courier_note text,
  subtotal integer not null check (subtotal >= 0),
  shipping_fee integer not null check (shipping_fee >= 0),
  total integer not null,
  payment_method text not null default 'cash' check (payment_method = 'cash'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (total = subtotal + shipping_fee),
  check (
    (delivery_method = 'delivery'
      and city is not null and street is not null and pickup_location is null)
    or
    (delivery_method = 'pickup'
      and pickup_location is not null and shipping_fee = 0)
  )
);
alter sequence public.order_number_seq owned by public.orders.order_number;
create index orders_user_idx on public.orders (user_id, created_at desc);
create index orders_status_idx on public.orders (status, created_at desc);
create index orders_created_idx on public.orders (created_at desc);

create trigger orders_set_updated_at
  before update on public.orders
  for each row execute function private.set_updated_at();

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  product_id uuid references public.products (id) on delete set null,
  -- Kopje e të dhënave në momentin e porosisë
  product_name text not null,
  brand_name text,
  unit_price integer not null check (unit_price >= 0),
  quantity integer not null check (quantity > 0),
  line_total integer generated always as (unit_price * quantity) stored
);
create index order_items_order_idx on public.order_items (order_id);

-- Shporta e ruajtur e klientit të loguar (bashkohet me atë të guest-it)
create table public.cart_items (
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  product_id uuid not null references public.products (id) on delete cascade,
  quantity integer not null check (quantity between 1 and 99),
  updated_at timestamptz not null default now(),
  primary key (user_id, product_id)
);

-- ---------------------------------------------------------------------------
-- Blogu dhe cilësimet
-- ---------------------------------------------------------------------------

create table public.posts (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  excerpt text,
  content text not null default '',
  image_url text,
  published boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger posts_set_updated_at
  before update on public.posts
  for each row execute function private.set_updated_at();

create table public.settings (
  key text primary key,
  value jsonb not null,
  is_public boolean not null default true,
  updated_at timestamptz not null default now()
);

create trigger settings_set_updated_at
  before update on public.settings
  for each row execute function private.set_updated_at();

-- ---------------------------------------------------------------------------
-- Të drejtat dhe Row Level Security
-- ---------------------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.addresses enable row level security;
alter table public.categories enable row level security;
alter table public.brands enable row level security;
alter table public.products enable row level security;
alter table public.product_categories enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.cart_items enable row level security;
alter table public.posts enable row level security;
alter table public.settings enable row level security;

grant usage on schema public to anon, authenticated, service_role;
grant usage on schema private to anon, authenticated, service_role;
revoke all on all functions in schema private from public;
grant execute on function private.is_admin() to anon, authenticated, service_role;

revoke all on
  public.profiles, public.addresses, public.categories, public.brands,
  public.products, public.product_categories, public.orders,
  public.order_items, public.cart_items, public.posts, public.settings
from anon, authenticated;

-- Leximi publik i katalogut
grant select on
  public.categories, public.brands, public.products,
  public.product_categories, public.posts, public.settings
to anon, authenticated;

-- Shkrimi i katalogut: roli authenticated, por RLS e kufizon te admini
grant insert, update, delete on
  public.categories, public.brands, public.products,
  public.product_categories, public.posts, public.settings
to authenticated;

grant select on public.profiles to authenticated;
-- `role` dhe `email` qëllimisht nuk mund të ndryshohen nga website-i.
grant update (first_name, last_name, phone) on public.profiles to authenticated;

grant select, insert, update, delete on public.addresses, public.cart_items to authenticated;

-- Porositë krijohen vetëm nga serveri (service_role), që çmimet të mos
-- manipulohen. Admini ndryshon vetëm statusin.
grant select on public.orders, public.order_items to authenticated;
grant update (status) on public.orders to authenticated;

grant all on
  public.profiles, public.addresses, public.categories, public.brands,
  public.products, public.product_categories, public.orders,
  public.order_items, public.cart_items, public.posts, public.settings
to service_role;
grant usage, select on sequence public.order_number_seq to service_role;

create policy "profili: lexo i imi ose admin" on public.profiles
  for select to authenticated
  using (id = (select auth.uid()) or (select private.is_admin()));

create policy "profili: ndrysho i imi" on public.profiles
  for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

create policy "adresat: te miat" on public.addresses
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "shporta: e imja" on public.cart_items
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "kategorite: lexim publik" on public.categories
  for select to anon, authenticated using (true);
create policy "kategorite: admin" on public.categories
  for all to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

create policy "markat: lexim publik" on public.brands
  for select to anon, authenticated using (true);
create policy "markat: admin" on public.brands
  for all to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

create policy "produktet: lexim publik" on public.products
  for select to anon, authenticated
  using (is_active or (select private.is_admin()));
create policy "produktet: admin" on public.products
  for all to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

create policy "produkt-kategori: lexim publik" on public.product_categories
  for select to anon, authenticated using (true);
create policy "produkt-kategori: admin" on public.product_categories
  for all to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

create policy "porosite: te miat ose admin" on public.orders
  for select to authenticated
  using (user_id = (select auth.uid()) or (select private.is_admin()));
create policy "porosite: admin ndryshon" on public.orders
  for update to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

create policy "artikujt e porosise: te miat ose admin" on public.order_items
  for select to authenticated
  using (exists (
    select 1 from public.orders o
    where o.id = order_id
      and (o.user_id = (select auth.uid()) or (select private.is_admin()))
  ));

create policy "artikujt: lexim publik" on public.posts
  for select to anon, authenticated
  using (published or (select private.is_admin()));
create policy "artikujt: admin" on public.posts
  for all to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

create policy "cilesimet: lexim publik" on public.settings
  for select to anon, authenticated
  using (is_public or (select private.is_admin()));
create policy "cilesimet: admin" on public.settings
  for all to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

-- ---------------------------------------------------------------------------
-- Storage: një bucket publik për fotot; shkruan vetëm admini
-- ---------------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'media', 'media', true, 5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif']
)
on conflict (id) do nothing;

create policy "media: admin lexon" on storage.objects
  for select to authenticated
  using (bucket_id = 'media' and (select private.is_admin()));
create policy "media: admin shton" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'media' and (select private.is_admin()));
create policy "media: admin ndryshon" on storage.objects
  for update to authenticated
  using (bucket_id = 'media' and (select private.is_admin()))
  with check (bucket_id = 'media' and (select private.is_admin()));
create policy "media: admin fshin" on storage.objects
  for delete to authenticated
  using (bucket_id = 'media' and (select private.is_admin()));
