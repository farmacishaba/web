import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { createPublicClient } from "./supabase/public";
import type {
  Brand,
  Category,
  CategoryNode,
  Post,
  ProductDetail,
  ProductQuery,
  ProductResults,
} from "./types";

// Të dhënat publike ruhen në cache për pak minuta. Paneli admin do ta
// rifreskojë menjëherë me revalidateTag("catalog").
// Nëse databaza nuk përgjigjet, faqet shfaqen bosh dhe gabimi shkon në log.

function logError(source: string, error: unknown) {
  const message = (error as { message?: string })?.message ?? String(error);
  console.error(`[katalogu] ${source}: ${message}`);
}

const emptyResults: ProductResults = {
  total: 0,
  items: [],
  brands: [],
  minPrice: null,
  maxPrice: null,
};

export async function getCategories(): Promise<Category[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalog");

  const { data, error } = await createPublicClient()
    .from("categories")
    .select("id, parent_id, name, slug, path, level, description, image_url")
    .order("level")
    .order("sort_order")
    .order("name");
  if (error) logError("kategoritë", error);

  return (data ?? []).map((row) => ({
    id: row.id,
    parentId: row.parent_id,
    name: row.name,
    slug: row.slug,
    path: row.path,
    level: row.level,
    description: row.description,
    imageUrl: row.image_url,
  }));
}

export async function getCategoryTree(): Promise<CategoryNode[]> {
  const nodes = new Map<string, CategoryNode>(
    (await getCategories()).map((c) => [c.id, { ...c, children: [] }]),
  );
  const roots: CategoryNode[] = [];
  // Lista vjen e renditur sipas nivelit, ndaj prindi ekziston gjithmonë.
  for (const node of nodes.values()) {
    const parent = node.parentId ? nodes.get(node.parentId) : undefined;
    if (parent) parent.children.push(node);
    else roots.push(node);
  }
  return roots;
}

export async function getBrands(): Promise<Brand[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalog");

  const { data, error } = await createPublicClient()
    .from("brands")
    .select("id, name, slug, logo_url, main_category_id, is_featured")
    .order("name");
  if (error) logError("markat", error);

  return (data ?? [])
    .map((row) => ({
      id: row.id,
      name: row.name,
      slug: row.slug,
      logoUrl: row.logo_url,
      mainCategoryId: row.main_category_id,
      isFeatured: row.is_featured,
    }))
    .sort((a, b) => a.name.localeCompare(b.name, "sq", { sensitivity: "base" }));
}

export async function searchProducts(query: ProductQuery): Promise<ProductResults> {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalog");

  const { data, error } = await createPublicClient().rpc("search_products", {
    p_category: query.category ?? null,
    p_brand: query.brand ?? null,
    p_query: query.query ?? null,
    p_brands: query.brands ?? null,
    p_min: query.min ?? null,
    p_max: query.max ?? null,
    p_in_stock: query.inStock ?? false,
    p_sort: query.sort ?? "newest",
    p_limit: query.limit ?? 24,
    p_offset: query.offset ?? 0,
  });
  if (error) logError("kërkimi", error);

  return (data as ProductResults | null) ?? emptyResults;
}

export async function getProduct(slug: string): Promise<ProductDetail | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalog");

  const { data, error } = await createPublicClient().rpc("get_product", {
    p_slug: slug,
  });
  if (error) logError("produkti", error);

  return (data as ProductDetail | null) ?? null;
}

const toPost = (row: Record<string, string | null>): Post => ({
  id: row.id!,
  title: row.title!,
  slug: row.slug!,
  excerpt: row.excerpt,
  content: row.content ?? "",
  imageUrl: row.image_url,
  publishedAt: row.published_at,
});

const postColumns = "id, title, slug, excerpt, content, image_url, published_at";

export async function getLatestPosts(limit = 3): Promise<Post[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("posts");

  const { data, error } = await createPublicClient()
    .from("posts")
    .select(postColumns)
    .eq("published", true)
    .order("published_at", { ascending: false })
    .limit(limit);
  if (error) logError("artikujt", error);

  return (data ?? []).map(toPost);
}

export async function getPost(slug: string): Promise<Post | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag("posts");

  const { data, error } = await createPublicClient()
    .from("posts")
    .select(postColumns)
    .eq("published", true)
    .eq("slug", slug)
    .limit(1);
  if (error) logError("artikulli", error);

  return data?.[0] ? toPost(data[0]) : null;
}
