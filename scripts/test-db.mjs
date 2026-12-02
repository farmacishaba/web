// Teston migrimin, seed-in dhe rregullat RLS në një Postgres lokal (PGlite),
// me një imitim minimal të skemave `auth` dhe `storage` të Supabase.
import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import { PGlite } from "@electric-sql/pglite";

const db = new PGlite();

await db.exec(`
  create role anon nologin;
  create role authenticated nologin;
  create role service_role nologin bypassrls;
  create schema auth;
  create table auth.users (
    id uuid primary key default gen_random_uuid(),
    email text,
    email_confirmed_at timestamptz,
    raw_user_meta_data jsonb default '{}'
  );
  create function auth.uid() returns uuid language sql stable as
    $$ select nullif(current_setting('test.uid', true), '')::uuid $$;
  grant usage on schema auth to anon, authenticated, service_role;
  create schema storage;
  create table storage.buckets (
    id text primary key, name text, public boolean,
    file_size_limit bigint, allowed_mime_types text[]
  );
  create table storage.objects (id uuid default gen_random_uuid(), bucket_id text, name text);
  grant usage on schema storage to anon, authenticated, service_role;
  grant select, insert, update, delete on storage.objects to anon, authenticated, service_role;
  alter table storage.objects enable row level security;
`);

for (const file of (await readdir("supabase/migrations")).sort()) {
  await db.exec(await readFile(`supabase/migrations/${file}`, "utf8"));
}
const seed = await readFile("supabase/seed.sql", "utf8");
await db.exec(seed);
await db.exec(seed); // seed-i duhet të jetë i përsëritshëm

const one = async (sql) => (await db.query(sql)).rows[0];
const count = async (sql) => Number((await one(`select count(*) n from ${sql}`)).n);

async function as(role, uid, fn) {
  await db.exec(`select set_config('test.uid', '${uid ?? ""}', false); set role ${role};`);
  try {
    return await fn();
  } finally {
    await db.exec("reset role; select set_config('test.uid', '', false);");
  }
}
const denied = (sql) => assert.rejects(db.exec(sql), undefined, sql);

let passed = 0;
async function test(name, fn) {
  await fn();
  passed++;
  console.log(`  ✓ ${name}`);
}

const addUser = async (email, confirmed = true) =>
  (await one(
    `insert into auth.users (email, email_confirmed_at)
     values ('${email}', ${confirmed ? "now()" : "null"}) returning id`,
  )).id;

const admin = await addUser("farmacishaba@gmail.com");
const alice = await addUser("alice@example.test");
const bob = await addUser("bob@example.test");
await addUser("pakonfirmuar@example.test", false);

await test("seed: kategori në 3 nivele, marka, pa produkte", async () => {
  assert.equal(await count("public.categories where level = 1"), 4);
  assert.equal(await count("public.categories where level > 3"), 0);
  assert.ok(await one("select 1 x from public.categories where path = 'dermokozmetike/fytyra/serume'"));
  assert.equal(await count("public.brands"), 104);
  assert.equal(await count("public.brands where main_category_id is null"), 0);
  assert.equal(await count("public.products"), 0);
});

await test("regjistrimi krijon profil 'customer'; make_admin kërkon email të konfirmuar", async () => {
  assert.equal(await count("public.profiles where role = 'customer'"), 4);
  await denied("select private.make_admin('pakonfirmuar@example.test')");
  await db.exec("select private.make_admin('FarmaciShaba@gmail.com')");
  assert.equal(await count("public.profiles where role = 'admin'"), 1);
});

await test("kategoritë: rifreskim i path-it, kufiri 3 nivele, pa cikle", async () => {
  await db.exec("update public.categories set slug = 'fytyra-2' where path = 'dermokozmetike/fytyra'");
  assert.ok(await one("select 1 x from public.categories where path = 'dermokozmetike/fytyra-2/serume'"));
  await db.exec("update public.categories set slug = 'fytyra' where path = 'dermokozmetike/fytyra-2'");
  await denied(`insert into public.categories (parent_id, name, slug, path, level)
    select id, 'X', 'x', 'x', 1 from public.categories where path = 'dermokozmetike/fytyra/serume'`);
  await denied(`update public.categories set parent_id =
    (select id from public.categories where path = 'dermokozmetike/fytyra')
    where path = 'dermokozmetike'`);
});

await test("admini shton produkt; kërkimi injoron ë/ç; marka përditëson kërkimin", async () => {
  await as("authenticated", admin, async () => {
    await db.exec(`insert into public.products (name, slug, price, brand_id)
      select 'Kremë Çaj', 'krem-caj', 1200, id from public.brands where slug = 'avene'`);
    await db.exec("insert into public.products (name, slug, price, is_active) values ('Draft', 'draft', 1, false)");
    await db.exec("update public.brands set name = 'Avène' where slug = 'avene'");
  });
  const row = await one("select search_text from public.products where slug = 'krem-caj'");
  assert.equal(row.search_text, "kreme caj avene");
});

await test("vizitori: lexon vetëm aktivet, s'shkruan, s'sheh porosi as email njoftimi", () =>
  as("anon", null, async () => {
    assert.equal(await count("public.products"), 1);
    assert.equal(await count("public.settings where key = 'order_notification_email'"), 0);
    await denied("insert into public.products (name, slug, price) values ('a', 'a', 1)");
    await denied("update public.products set price = 1");
    await denied("select * from public.orders");
    await denied("select * from public.profiles");
    await denied("select private.make_admin('alice@example.test')");
  }));

await test("klienti: s'bëhet dot admin, s'ndryshon katalogun, s'krijon porosi", () =>
  as("authenticated", alice, async () => {
    await denied("update public.profiles set role = 'admin'");
    await denied("select private.make_admin('alice@example.test')");
    await denied("insert into public.products (name, slug, price) values ('a', 'a', 1)");
    await db.exec("update public.products set price = 1"); // RLS: 0 rreshta
    await denied(`insert into public.orders (first_name, last_name, phone, delivery_method,
      pickup_location, subtotal, shipping_fee, total)
      values ('a','b','c','pickup','durres',0,0,0)`);
    await denied("insert into storage.objects (bucket_id, name) values ('media', 'x')");
    await db.exec("update public.profiles set first_name = 'Alisa'");
    assert.equal(await count("public.profiles"), 1);
  }).then(async () => {
    assert.equal((await one("select price from public.products where slug = 'krem-caj'")).price, 1200);
  }));

await test("porositë: numri FS-1001, secili sheh të vetat, admini të gjitha", async () => {
  await as("service_role", null, () =>
    db.exec(`insert into public.orders (user_id, first_name, last_name, phone,
        delivery_method, city, street, subtotal, shipping_fee, total)
      values ('${alice}', 'A', 'L', '0690000000', 'delivery', 'Durrës', 'Rr. 1', 1200, 300, 1500)`),
  );
  assert.equal((await one("select order_number from public.orders")).order_number, "FS-1001");
  await as("authenticated", alice, async () => assert.equal(await count("public.orders"), 1));
  await as("authenticated", bob, async () => assert.equal(await count("public.orders"), 0));
  await as("authenticated", alice, () => db.exec("update public.orders set status = 'cancelled'"));
  assert.equal((await one("select status from public.orders")).status, "new");
  await as("authenticated", admin, async () => {
    assert.equal(await count("public.orders"), 1);
    await db.exec("update public.orders set status = 'confirmed'");
    await denied("update public.orders set total = 0");
  });
});

await test("adresat janë private", async () => {
  await as("authenticated", alice, () =>
    db.exec("insert into public.addresses (first_name, last_name, phone, city, street) values ('a','b','c','d','e')"),
  );
  await as("authenticated", bob, async () => {
    assert.equal(await count("public.addresses"), 0);
    await denied(`insert into public.addresses (user_id, first_name, last_name, phone, city, street)
      values ('${alice}','a','b','c','d','e')`);
  });
});

await test("storage: admini ngarkon foto", () =>
  as("authenticated", admin, () =>
    db.exec("insert into storage.objects (bucket_id, name) values ('media', 'x')"),
  ));



await test("katalogu: filtra, renditje, kategori me nënkategori, kërkim me ë/ç", async () => {
  await db.exec(`insert into public.product_categories
    select p.id, c.id from public.products p, public.categories c
    where p.slug = 'krem-caj' and c.path = 'dermokozmetike/fytyra/serume'`);
  await db.exec(`insert into public.products (name, slug, price, in_stock) values ('Shampo', 'shampo', 500, false)`);
  const search = async (args) =>
    (await as("anon", null, () => one(`select public.search_products(${args}) r`))).r;

  assert.equal((await search("")).total, 2); // pa draft-in
  assert.equal((await search("p_category := 'dermokozmetike'")).total, 1);
  assert.equal((await search("p_category := 'dermo'")).total, 0);
  for (const word of ["krem", "kremë çaj", "CAJ avene"]) {
    assert.equal((await search(`p_query := '${word}'`)).total, 1, word);
  }
  assert.equal((await search("p_query := '%'")).total, 0); // pa shkronja speciale të LIKE
  assert.equal((await search("p_in_stock := true")).total, 1);
  assert.equal((await search("p_max := 600")).total, 1);
  assert.equal((await search("p_brands := array['avene']")).total, 1);
  assert.equal((await search("p_sort := 'price_asc'")).items[0].slug, "shampo");
  assert.equal((await search("p_sort := 'price_desc'")).items[0].slug, "krem-caj");
  const paged = await search("p_limit := 1, p_offset := 1");
  assert.deepEqual([paged.total, paged.items.length], [2, 1]);

  const detail = await as("anon", null, () => one("select public.get_product('krem-caj') r"));
  assert.equal(detail.r.categoryPath, "dermokozmetike/fytyra/serume");
  assert.equal(detail.r.isPharmacy, false);
  const draft = await as("anon", null, () => one("select public.get_product('draft') r"));
  assert.equal(draft.r, null);
});

await test("porosia: çmimet nga databaza, gjendja, totali, kufiri dhe të drejtat", async () => {
  const product = await one("select id from public.products where slug = 'krem-caj'");
  const out = await one("select id from public.products where slug = 'shampo'");
  const draft = await one("select id from public.products where slug = 'draft'");
  const order = (changes = {}) => JSON.stringify({
    firstName: "Ana", lastName: "Hoxha", phone: "+355692222222", email: "",
    method: "delivery", city: "Durrës", street: "Rr. 2", note: "",
    items: [{ id: product.id, quantity: 1 }, { id: product.id, quantity: 1 }],
    expectedTotal: 2700, ...changes,
  });
  const place = (changes, user = null) =>
    as("service_role", null, async () =>
      (await db.query("select public.place_order($1, $2) r", [order(changes), user])).rows[0].r);

  await assert.rejects(place({ expectedTotal: 1 }), /PRICE/);
  await assert.rejects(place({ items: [] }), /EMPTY/);
  await assert.rejects(place({ items: [{ id: draft.id, quantity: 1 }] }), /MISSING/);
  await assert.rejects(place({ items: [{ id: out.id, quantity: 1 }] }), /STOCK:Shampo/);
  await as("authenticated", alice, () => db.query(
    "insert into public.cart_items (product_id, quantity) values ($1, 2)", [product.id]));

  const placed = await place({}, alice);
  const saved = await one(`select * from public.orders where id = '${placed.id}'`);
  assert.deepEqual([saved.subtotal, saved.shipping_fee, saved.total], [2400, 300, 2700]);
  assert.equal(await count(`public.order_items where order_id = '${placed.id}' and quantity = 2`), 1);
  assert.equal(await count("public.cart_items"), 0);

  const pickup = await place({ method: "pickup", pickup: "golem", expectedTotal: 2400 });
  const collected = await one(`select * from public.orders where id = '${pickup.id}'`);
  assert.deepEqual([collected.shipping_fee, collected.city, collected.pickup_location], [0, null, "golem"]);

  for (let i = 0; i < 3; i++) await place();
  await assert.rejects(place(), /RATE/);

  for (const role of ["anon", "authenticated"]) {
    await assert.rejects(as(role, alice, () =>
      db.query("select public.place_order($1, null)", [order()])), /permission denied/);
  }
});

await test("admini: ruajtja e produktit, slug unik, lista dhe statistikat", async () => {
  const category = await one("select id from public.categories where path = 'farmaci'");
  const save = (changes, user = admin) => as("authenticated", user, async () =>
    (await db.query("select public.save_product($1) r", [JSON.stringify({
      name: "Aspirinë", slug: "aspirine", price: 300, oldPrice: "", images: [],
      categoryIds: [category.id], ...changes,
    })])).rows[0].r);

  await assert.rejects(save({}, alice), /të drejta/);
  const first = await save({});
  const second = await save({});
  assert.equal(await count("public.products where slug in ('aspirine', 'aspirine-2')"), 2);
  await save({ id: first, price: 350, categoryIds: [] });
  assert.equal(await count(`public.product_categories where product_id = '${first}'`), 0);
  assert.equal(await count(`public.product_categories where product_id = '${second}'`), 1);

  await as("authenticated", admin, async () => {
    const list = (await one("select public.admin_products('aspirine') r")).r;
    assert.equal(list.total, 2);
    assert.equal((await one("select public.admin_products(null, 'hidden') r")).r.total, 1);
    const stats = (await one("select public.admin_stats() r")).r;
    assert.equal(stats.newToday, 6);
    assert.ok(stats.totalToday > 0 && stats.totalMonth >= stats.totalToday);
  });
  await assert.rejects(as("anon", null, () => db.query("select public.admin_stats()")), /permission denied/);
});

console.log(`\n${passed} teste kaluan.`);
