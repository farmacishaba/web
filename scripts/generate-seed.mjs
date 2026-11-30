// Gjeneron supabase/seed.sql nga scripts/seed-data.mjs.
// Mund të ekzekutohet disa herë: nuk mbishkruan ndryshimet e bëra nga admini.
import { writeFile } from "node:fs/promises";
import { business, locations } from "../src/config/business.ts";
import { slugify } from "../src/lib/format.ts";
import { brands, categories, featuredBrands } from "./seed-data.mjs";

const q = (value) =>
  value === null ? "null" : `'${String(value).replaceAll("'", "''")}'`;

const lines = [
  "-- Gjeneruar automatikisht nga scripts/generate-seed.mjs. Mos e ndrysho me dorë.",
  "begin;",
  "",
  "-- Kategoritë",
];

const seen = new Set();

function addCategory([name, children = []], parentPath, order) {
  const slug = slugify(name);
  const path = parentPath ? `${parentPath}/${slug}` : slug;
  if (seen.has(path)) throw new Error(`Kategori e dyfishuar: ${path}`);
  seen.add(path);

  const parent = parentPath
    ? `(select id from public.categories where path = ${q(parentPath)})`
    : "null";
  lines.push(
    "insert into public.categories (parent_id, name, slug, path, level, sort_order) " +
      `values (${parent}, ${q(name)}, ${q(slug)}, ${q(path)}, 1, ${order}) ` +
      "on conflict (path) do nothing;",
  );
  children.forEach((child, i) =>
    addCategory(typeof child === "string" ? [child] : child, path, i + 1),
  );
}

categories.forEach((category, i) => addCategory(category, null, i + 1));

lines.push("", "-- Markat");
let brandCount = 0;
for (const [category, names] of Object.entries(brands)) {
  for (const name of names) {
    brandCount++;
    lines.push(
      "insert into public.brands (name, slug, main_category_id, is_featured) values (" +
        `${q(name)}, ${q(slugify(name))}, ` +
        `(select id from public.categories where path = ${q(slugify(category))}), ` +
        `${featuredBrands.includes(name)}) on conflict (slug) do nothing;`,
    );
  }
}

lines.push("", "-- Cilësimet");
const settings = [
  ["shipping_fee", business.shippingFee, true],
  ["order_notification_email", business.orderNotificationEmail, false],
  ["contact", { email: business.email, phone: business.phone, social: business.social }, true],
  [
    "locations",
    Object.fromEntries(
      Object.values(locations).map(({ id, street, phone, hours, summer }) => [
        id,
        { street, phone, hours, summer },
      ]),
    ),
    true,
  ],
];
for (const [key, value, isPublic] of settings) {
  lines.push(
    "insert into public.settings (key, value, is_public) values (" +
      `${q(key)}, ${q(JSON.stringify(value))}::jsonb, ${isPublic}) on conflict (key) do nothing;`,
  );
}

lines.push("", "commit;", "");
await writeFile("supabase/seed.sql", lines.join("\n"));
console.log(`supabase/seed.sql: ${seen.size} kategori, ${brandCount} marka.`);
