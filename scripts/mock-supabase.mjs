// Supabase prove, lokal, për të parë dhe provuar website-in pa prekur projektin
// real: databaza (me RLS), hyrja dhe ngarkimi i fotove. Vetëm për zhvillim;
// gjithçka humbet kur ndalet.
//
//   npm run mock:db      (terminali 1)
//   npm run mock:dev     (terminali 2)
//
// Llogaritë e provës:  admin@shaba.test  dhe  klient@shaba.test
// Fjalëkalimi për të dyja:  Prove-12345
import { randomUUID } from "node:crypto";
import { createServer } from "node:http";
import { readdir, readFile } from "node:fs/promises";
import { PGlite } from "@electric-sql/pglite";

const PORT = 54999;
const SECRET = "mock-secret";

const db = new PGlite();
await db.exec(`
  create role anon; create role authenticated; create role service_role bypassrls;
  create schema auth;
  create table auth.users (id uuid primary key default gen_random_uuid(), email text, email_confirmed_at timestamptz, raw_user_meta_data jsonb default '{}');
  create function auth.uid() returns uuid language sql stable as
    $$ select nullif(current_setting('test.uid', true), '')::uuid $$;
  grant usage on schema auth to anon, authenticated, service_role;
  create schema storage;
  create table storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
  create table storage.objects (id uuid default gen_random_uuid(), bucket_id text, name text);
  alter table storage.objects enable row level security;
  grant usage on schema storage to anon, authenticated, service_role;
  grant select, insert, update, delete on storage.objects to anon, authenticated, service_role;
`);
for (const file of (await readdir("supabase/migrations")).sort()) {
  await db.exec(await readFile(`supabase/migrations/${file}`, "utf8"));
}
await db.exec(await readFile("supabase/seed.sql", "utf8"));

const passwords = new Map();
async function addUser(email, password, meta = {}) {
  const { rows } = await db.query(
    "insert into auth.users (email, email_confirmed_at, raw_user_meta_data) values ($1, now(), $2) returning *",
    [email, JSON.stringify(meta)],
  );
  passwords.set(email, password);
  return rows[0];
}
await addUser("admin@shaba.test", "Prove-12345", { first_name: "Admin", last_name: "Prove" });
await addUser("klient@shaba.test", "Prove-12345", { first_name: "Klient", last_name: "Prove", phone: "+355691234567" });
await db.exec("select private.make_admin('admin@shaba.test')");

// 32 produkte prove, të shpërndara në nënkategori
await db.exec(`
  with cats as (
    select id, row_number() over (order by path) n from public.categories
    where path in (
      'dermokozmetike/fytyra/serume', 'dermokozmetike/fytyra/hidratimi',
      'dermokozmetike/floket/shampo', 'nena-dhe-femija/ushqyerja/probiotike',
      'suplemente-vitamina/vitamina/vitamina-c', 'farmaci/trakti-respirator/kolle'
    )
  ),
  items as (
    select g n,
      (array['Serum hidratues', 'Kremë fytyre', 'Shampo forcuese', 'Probiotik për fëmijë', 'Vitamina C 1000', 'Shurup për kollë'])[1 + g % 6]
        || ' ' || g as name,
      900 + (g * 370) % 4800 as price
    from generate_series(1, 32) g
  ),
  added as (
    insert into public.products
      (name, slug, price, old_price, in_stock, brand_id, short_description, description, usage, created_at)
    select name, 'prove-' || n, price,
      case when n % 4 = 0 then price + price / 4 end,
      n % 7 <> 0,
      (select id from public.brands order by is_featured desc, name offset n % 14 limit 1),
      'Përshkrim prove për të parë se si duken dy rreshta teksti në kartën e produktit.',
      'Përshkrimi i plotë i produktit të provës.', 'Përdoret sipas udhëzimeve.',
      now() - (n || ' hours')::interval
    from items
    returning id, slug
  )
  insert into public.product_categories
  select a.id, c.id from added a
  join cats c on c.n = 1 + replace(a.slug, 'prove-', '')::int % 6;
`);

// --- Hyrja ------------------------------------------------------------------
const base64 = (value) => Buffer.from(JSON.stringify(value)).toString("base64url");
const tokens = new Map(); // token → id e përdoruesit

const userJson = (row) => ({
  id: row.id,
  aud: "authenticated",
  role: "authenticated",
  email: row.email,
  user_metadata: row.raw_user_meta_data,
  app_metadata: { provider: "email" },
  identities: [],
  created_at: new Date().toISOString(),
});

function session(row) {
  const expiresAt = Math.floor(Date.now() / 1000) + 86_400;
  const token = `${base64({ alg: "HS256", typ: "JWT" })}.${base64({
    sub: row.id, exp: expiresAt, role: "authenticated", jti: randomUUID(),
  })}.prove`;
  tokens.set(token, row.id);
  return {
    access_token: token,
    token_type: "bearer",
    expires_in: 86_400,
    expires_at: expiresAt,
    refresh_token: randomUUID(),
    user: userJson(row),
  };
}

const userBy = async (column, value) =>
  (await db.query(`select * from auth.users where ${column} = $1`, [value])).rows[0];

async function auth(path, request, body, uid) {
  const data = body.length ? JSON.parse(body) : {};
  const fail = (status, code) => [status, { code, error_code: code, msg: code }];

  if (path === "token") {
    const user = await userBy("email", data.email);
    if (!user || passwords.get(data.email) !== data.password) return fail(400, "invalid_credentials");
    return [200, session(user)];
  }
  if (path === "signup") {
    if (await userBy("email", data.email)) return fail(422, "user_already_exists");
    return [200, session(await addUser(data.email, data.password, data.data))];
  }
  if (path === "recover") return [200, {}];
  if (path === "logout") return [204];
  if (path === "user") {
    if (!uid) return fail(401, "no_authorization");
    const user = await userBy("id", uid);
    if (request.method === "PUT" && data.password) {
      if (passwords.get(user.email) === data.password) return fail(422, "same_password");
      passwords.set(user.email, data.password);
    }
    return [200, userJson(user)];
  }
  return fail(404, "not_found");
}

// --- REST --------------------------------------------------------------------
const identifier = (name) => {
  if (!/^[a-z_][a-z0-9_]*$/.test(name)) throw new Error(`Emër i pavlefshëm: ${name}`);
  return `"${name}"`;
};
const RESERVED = new Set(["select", "order", "limit", "offset", "on_conflict", "columns"]);
const OPERATORS = { eq: "=", gt: ">", gte: ">=", lt: "<", lte: "<=" };

function where(params, values) {
  const parts = [];
  for (const [key, raw] of params) {
    if (RESERVED.has(key)) continue;
    const [operator, ...rest] = raw.split(".");
    const value = rest.join(".");
    if (operator === "in") {
      const list = value.slice(1, -1).split(",").map((v) => v.replace(/^"|"$/g, ""));
      const marks = list.map((v) => `$${values.push(v)}`);
      parts.push(`${identifier(key)} in (${marks.join(",")})`);
    } else if (OPERATORS[operator]) {
      parts.push(`${identifier(key)} ${OPERATORS[operator]} $${values.push(value)}`);
    } else throw new Error(`Filtër i panjohur: ${raw}`);
  }
  return parts.length ? ` where ${parts.join(" and ")}` : "";
}

const sqlValue = (value) =>
  Array.isArray(value) && value.every((v) => typeof v === "string")
    ? value
    : value !== null && typeof value === "object"
      ? JSON.stringify(value)
      : value;

const primaryKeys = { settings: ["key"], cart_items: ["user_id", "product_id"] };

async function rest(table, request, url, body) {
  const name = `public.${identifier(table)}`;
  const params = url.searchParams;
  const prefer = request.headers.prefer ?? "";
  const object = (request.headers.accept ?? "").includes("pgrst.object");
  const represent = prefer.includes("return=representation");
  const values = [];
  let sql;

  if (request.method === "GET" || request.method === "HEAD") {
    const filter = where(params, values);
    const order = (params.get("order") ?? "")
      .split(",")
      .filter(Boolean)
      .map((o) => {
        const [column, direction] = o.split(".");
        return `${identifier(column)} ${direction === "desc" ? "desc" : "asc"}`;
      });
    const headers = {};
    if (prefer.includes("count=exact")) {
      const { rows } = await db.query(`select count(*)::int n from ${name}${filter}`, values);
      headers["content-range"] = `0-0/${rows[0].n}`;
    }
    sql = `select * from ${name}${filter}`;
    if (order.length) sql += ` order by ${order.join(", ")}`;
    if (params.get("limit")) sql += ` limit ${Number(params.get("limit"))}`;
    if (params.get("offset")) sql += ` offset ${Number(params.get("offset"))}`;
    const { rows } = await db.query(sql, values);
    if (object && rows.length !== 1) return [406, { code: "PGRST116", message: "0 rreshta" }];
    return [200, object ? rows[0] : rows, headers];
  }

  if (request.method === "POST") {
    // Si PostgREST: te kolona jsonb edhe teksti dhe numri ruhen si JSON.
    const list = [JSON.parse(body)]
      .flat()
      .map((row) => (table === "settings" ? { ...row, value: JSON.stringify(row.value) } : row));
    const columns = [...new Set(list.flatMap(Object.keys))];
    const tuples = list.map(
      (row) =>
        `(${columns.map((c) => (c in row ? `$${values.push(sqlValue(row[c]))}` : "default")).join(",")})`,
    );
    sql = `insert into ${name} (${columns.map(identifier).join(",")}) values ${tuples.join(",")}`;
    if (prefer.includes("merge-duplicates")) {
      const keys = primaryKeys[table] ?? ["id"];
      const rest = columns.filter((c) => !keys.includes(c));
      sql += ` on conflict (${keys.map(identifier).join(",")}) do update set ${rest
        .map((c) => `${identifier(c)} = excluded.${identifier(c)}`)
        .join(",")}`;
    }
  } else if (request.method === "PATCH") {
    const entries = Object.entries(JSON.parse(body));
    const sets = entries.map(([c, v]) => `${identifier(c)} = $${values.push(sqlValue(v))}`);
    sql = `update ${name} set ${sets.join(",")}${where(params, values)}`;
  } else if (request.method === "DELETE") {
    sql = `delete from ${name}${where(params, values)}`;
  } else return [405, {}];

  if (represent) sql += " returning *";
  const { rows } = await db.query(sql, values);
  const status = request.method === "POST" ? 201 : represent ? 200 : 204;
  return [status, represent ? (object ? rows[0] : rows) : undefined];
}

async function rpc(fn, body) {
  const args = Object.entries(JSON.parse(body || "{}"));
  const values = args.map(([, v]) => sqlValue(v));
  const list = args.map(([key], i) => `${identifier(key)} := $${i + 1}`).join(", ");
  const { rows } = await db.query(`select public.${identifier(fn)}(${list}) r`, values);
  return [200, rows[0]?.r ?? null];
}

// --- Storage -----------------------------------------------------------------
const files = new Map();

async function storage(path, request, raw) {
  if (request.method === "GET" && path.startsWith("object/public/media/")) {
    const file = files.get(path.slice("object/public/media/".length));
    return file ? [200, file.bytes, { "content-type": file.type }] : [404, {}];
  }
  if (request.method === "POST" && path.startsWith("object/media/")) {
    const key = decodeURIComponent(path.slice("object/media/".length));
    await db.query("insert into storage.objects (bucket_id, name) values ('media', $1)", [key]);
    const form = await new Response(raw, {
      headers: { "content-type": request.headers["content-type"] },
    }).formData();
    const blob = [...form.values()].find((v) => typeof v !== "string");
    files.set(key, { bytes: Buffer.from(await blob.arrayBuffer()), type: blob.type });
    return [200, { Key: `media/${key}`, Id: randomUUID() }];
  }
  if (request.method === "DELETE" && path === "object/media") {
    for (const key of JSON.parse(raw.toString()).prefixes) files.delete(key);
    return [200, []];
  }
  return [404, {}];
}

// --- Serveri -----------------------------------------------------------------
let queue = Promise.resolve(); // një lidhje e vetme: kërkesat me radhë

createServer((request, response) => {
  const chunks = [];
  request.on("data", (chunk) => chunks.push(chunk));
  request.on("end", () => {
    queue = queue.then(() => handle(request, response, Buffer.concat(chunks)));
  });
}).listen(PORT, "localhost", () => console.log(`Supabase prove: http://localhost:${PORT}`));

async function handle(request, response, raw) {
  const cors = {
    "access-control-allow-origin": "*",
    "access-control-allow-headers": "*",
    "access-control-allow-methods": "GET,HEAD,POST,PUT,PATCH,DELETE,OPTIONS",
    "access-control-expose-headers": "content-range",
  };
  if (request.method === "OPTIONS") return response.writeHead(204, cors).end();

  const url = new URL(request.url, "http://localhost");
  const [, service, ...parts] = url.pathname.split("/");
  const path = parts.slice(1).join("/");
  const body = raw.toString();
  const bearer = (request.headers.authorization ?? "").replace(/^Bearer /, "");
  const uid = tokens.get(bearer);
  const role = uid ? "authenticated" : bearer === SECRET || request.headers.apikey === SECRET ? "service_role" : "anon";

  let result;
  try {
    if (service === "auth") result = await auth(path, request, body, uid);
    else {
      await db.query("select set_config('test.uid', $1, false)", [uid ?? ""]);
      await db.exec(`set role ${role}`);
      try {
        if (service === "storage") result = await storage(path, request, raw);
        else if (path.startsWith("rpc/")) result = await rpc(path.slice(4), body);
        else result = await rest(path, request, url, body);
      } finally {
        await db.exec("reset role; select set_config('test.uid', '', false)");
      }
    }
  } catch (error) {
    console.error(request.method, url.pathname, error.message);
    const status = error.code === "23505" ? 409 : error.code === "42501" ? 403 : 400;
    result = [status, { code: error.code, message: error.message }];
  }

  const [status, data, headers = {}] = result;
  const binary = Buffer.isBuffer(data);
  response
    .writeHead(status, { "content-type": "application/json", ...cors, ...headers })
    .end(data === undefined || request.method === "HEAD" ? undefined : binary ? data : JSON.stringify(data));
}
