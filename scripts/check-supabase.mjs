// Kontrollon që të dhënat te .env.local lidhen me Supabase dhe që skema,
// seed-i dhe admini janë gati. Përdorimi: npm run db:check
// Nuk shfaq asnjëherë çelësat.
import { createClient } from "@supabase/supabase-js";
import { business } from "../src/config/business.ts";

const names = [
  "NEXT_PUBLIC_SUPABASE_URL",
  "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
  "SUPABASE_SECRET_KEY",
];
const missing = names.filter((name) => !process.env[name]);
if (missing.length) {
  console.error(`✗ Plotëso te .env.local: ${missing.join(", ")}`);
  process.exit(1);
}

const [url, publicKey, secretKey] = names.map((name) => process.env[name].trim());
const options = { auth: { persistSession: false, autoRefreshToken: false } };
let failed = false;

function report(ok, message) {
  if (!ok) failed = true;
  console.log(`${ok ? "✓" : "✗"} ${message}`);
}

async function count(client, table) {
  const { count, error } = await client
    .from(table)
    .select("*", { count: "exact", head: true });
  if (error || count === null) {
    throw new Error(error?.message || "pa përgjigje (kontrollo URL-në dhe çelësin)");
  }
  return count;
}

try {
  const visitor = createClient(url, publicKey, options);
  const admin = createClient(url, secretKey, options);

  const categories = await count(visitor, "categories");
  report(categories > 0, `Çelësi publik punon: ${categories} kategori`);
  const brands = await count(visitor, "brands");
  report(brands > 0, `${brands} marka`);

  for (const [fn, args, file] of [
    ["search_products", { p_limit: 1 }, "0002_catalog.sql"],
    ["admin_stats", {}, "0003_orders_admin.sql"],
  ]) {
    const { error: missingFunction } = await admin.rpc(fn, args);
    report(!missingFunction, `supabase/migrations/${file}${missingFunction ? `: ${missingFunction.message}` : ""}`);
  }

  const { data, error } = await admin
    .from("profiles")
    .select("email")
    .eq("role", "admin");
  if (error) throw new Error(`Çelësi sekret: ${error.message}`);
  report(true, "Çelësi sekret punon");
  report(
    data.some((profile) => profile.email === business.email),
    `Admini ${business.email} (shih README, hapat 4–5)`,
  );
} catch (error) {
  report(false, `Lidhja dështoi: ${error.message}`);
  console.log("  A e ekzekutove 0001_schema.sql dhe seed.sql në SQL Editor?");
}

process.exit(failed ? 1 : 0);
