import type { MetadataRoute } from "next";
import { cacheLife, cacheTag } from "next/cache";
import { getBrands, getCategories, getLatestPosts } from "@/lib/catalog";
import { absolute } from "@/lib/seo";
import { createPublicClient } from "@/lib/supabase/public";

const staticPaths = [
  "/", "/produkte", "/markat", "/farmacite-tona", "/rreth-nesh", "/kontakt",
  "/dergesa-dhe-pagesa", "/kthimet", "/pyetje-te-shpeshta", "/privatesia", "/kushtet",
];

async function productEntries() {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");

  const db = createPublicClient();
  const entries: { slug: string; updated_at: string }[] = [];
  // Kufiri i një sitemap-i është 50 000 URL.
  for (let from = 0; from < 45_000; from += 1000) {
    const { data, error } = await db
      .from("products")
      .select("slug, updated_at")
      .eq("is_active", true)
      .order("slug")
      .range(from, from + 999);
    if (error) console.error(`[sitemap] ${error.message}`);
    entries.push(...(data ?? []));
    if (!data || data.length < 1000) break;
  }
  return entries;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [categories, brands, products, posts] = await Promise.all([
    getCategories(),
    getBrands(),
    productEntries(),
    getLatestPosts(500),
  ]);

  return [
    ...staticPaths.map((path) => ({ url: absolute(path) })),
    ...categories.map((c) => ({ url: absolute(`/kategori/${c.path}`) })),
    ...brands.map((b) => ({ url: absolute(`/markat/${b.slug}`) })),
    ...products.map((p) => ({
      url: absolute(`/produkt/${p.slug}`),
      lastModified: p.updated_at,
    })),
    ...posts.map((p) => ({ url: absolute(`/keshilla/${p.slug}`) })),
  ];
}
