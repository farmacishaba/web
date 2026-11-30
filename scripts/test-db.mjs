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



console.log(`
${passed} teste kaluan.`);
