"use server";

import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { parsePrice, parseYesNo, type CsvProduct } from "@/lib/csv";
import { slugify } from "@/lib/format";
import { imageLinkHelp, isImageLink } from "@/lib/images";
import { field, formValues, type FormState } from "@/lib/validation";

function changed() {
  updateTag("catalog");
  revalidatePath("/admin", "layout");
}

const saveError = (message: string) =>
  message.includes("products_sku_key")
    ? "Ky SKU përdoret nga një produkt tjetër."
    : `Ruajtja dështoi: ${message}`;

export async function saveProduct(_: FormState, data: FormData): Promise<FormState> {
  const { supabase } = await requireAdmin();
  const values = formValues(data);
  const id = field(data, "id", 36);
  const name = field(data, "name", 200);
  const price = parsePrice(field(data, "price", 20));
  const oldText = field(data, "oldPrice", 20);
  const oldPrice = oldText ? parsePrice(oldText) : null;

  const errors: Record<string, string> = {};
  if (!name || !slugify(name)) errors.name = "Shkruani emrin e produktit.";
  if (price === null) errors.price = "Shkruani çmimin në Lekë.";
  if (oldText && (oldPrice === null || (price !== null && oldPrice <= price))) {
    errors.oldPrice = "Çmimi i vjetër duhet të jetë më i madh se çmimi.";
  }
  if (Object.keys(errors).length) {
    return { errors, values, message: "Kontrolloni fushat e shënuara." };
  }
  const images = data.getAll("images").filter((v) => typeof v === "string");
  if (!images.every(isImageLink)) return { values, message: imageLinkHelp };

  // Marka shkruhet me emër; nëse s'ekziston, krijohet.
  let brandId = field(data, "brandId", 36);
  const brandName = field(data, "brandName", 80);
  if (brandName && slugify(brandName)) {
    const { data: found } = await supabase.from("brands").select("id").eq("slug", slugify(brandName)).maybeSingle();
    if (found) brandId = found.id;
    else {
      const { data: created, error } = await supabase
        .from("brands")
        .insert({ name: brandName, slug: slugify(brandName) })
        .select("id")
        .single();
      if (error) return { values, message: `Marka nuk u krijua: ${error.message}` };
      brandId = created.id;
    }
  } else if (data.has("brandName")) brandId = "";

  const { error } = await supabase.rpc("save_product", {
    p: {
      id,
      name,
      slug: slugify(field(data, "slug", 200)) || slugify(name),
      brandId,
      price,
      oldPrice,
      inStock: data.get("inStock") === "on",
      isActive: data.get("isActive") === "on",
      sku: field(data, "sku", 64),
      barcode: field(data, "barcode", 64),
      shortDescription: field(data, "shortDescription", 500),
      description: field(data, "description", 20000),
      usage: field(data, "usage", 10000),
      ingredients: field(data, "ingredients", 10000),
      warnings: field(data, "warnings", 10000),
      images: images.slice(0, 12),
      categoryIds: [...new Set(data.getAll("categoryIds").filter((v) => typeof v === "string"))],
    },
  });
  if (error) return { values, message: saveError(error.message) };

  changed();
  redirect("/admin/produktet?ruajtur=1");
}

export async function toggleProduct(data: FormData) {
  const { supabase } = await requireAdmin();
  const column = field(data, "column", 20);
  if (column !== "in_stock" && column !== "is_active") return;
  const { error } = await supabase
    .from("products")
    .update({ [column]: field(data, "value", 5) === "true" })
    .eq("id", field(data, "id", 36));
  if (error) throw new Error(error.message);
  changed();
}

export async function deleteProduct(data: FormData) {
  const { supabase } = await requireAdmin();
  const id = field(data, "id", 36);
  const { data: product } = await supabase
    .from("products")
    .select("images")
    .eq("id", id)
    .maybeSingle();
  const { error } = await supabase.from("products").delete().eq("id", id);
  if (error) throw new Error(error.message);

  // Fotot e ngarkuara te ne fshihen edhe nga Storage.
  const files = (product?.images ?? [])
    .map((url: string) => url.split("/storage/v1/object/public/media/")[1])
    .filter(Boolean);
  if (files.length) await supabase.storage.from("media").remove(files);

  changed();
  redirect("/admin/produktet");
}

export type ImportResult = {
  created: number;
  updated: number;
  errors: { row: number; message: string }[];
};

/** Importon një grup rreshtash. Produkti njihet nga SKU-ja, ose nga emri. */
export async function importProducts(
  rows: CsvProduct[],
  firstRow: number,
): Promise<ImportResult> {
  const { supabase } = await requireAdmin();
  const result: ImportResult = { created: 0, updated: 0, errors: [] };
  if (!Array.isArray(rows) || rows.length > 100) {
    throw new Error("Shumë rreshta në një grup.");
  }

  const [brandList, categoryList] = await Promise.all([
    supabase.from("brands").select("id, name, slug"),
    supabase.from("categories").select("id, path"),
  ]);
  const brands = new Map((brandList.data ?? []).map((b) => [b.slug as string, b.id as string]));
  const categories = new Map(
    (categoryList.data ?? []).map((c) => [c.path as string, c.id as string]),
  );

  for (const [index, row] of rows.entries()) {
    const line = firstRow + index;
    const fail = (message: string) => result.errors.push({ row: line, message });

    const name = row.emri?.trim().slice(0, 200) ?? "";
    const slug = slugify(name);
    const price = parsePrice(row.cmimi ?? "");
    if (!slug) {
      fail("Mungon emri.");
      continue;
    }
    if (price === null) {
      fail("Çmimi mungon ose nuk është numër.");
      continue;
    }
    const oldPrice = row.cmimi_vjeter ? parsePrice(row.cmimi_vjeter) : null;
    if (row.cmimi_vjeter && (oldPrice === null || oldPrice <= price)) {
      fail("Çmimi i vjetër duhet të jetë më i madh se çmimi.");
      continue;
    }

    const paths = (row.kategorite ?? "")
      .split("|")
      .map((p) => p.split("/").map(slugify).filter(Boolean).join("/"))
      .filter(Boolean);
    const unknown = paths.filter((p) => !categories.has(p));
    if (unknown.length) {
      fail(`Kategori e panjohur: ${unknown.join(", ")}`);
      continue;
    }

    const photos = (row.foto ?? "").split(/[\s|]+/).filter(Boolean);
    if (!photos.every(isImageLink)) {
      fail("Kolona “foto” pranon vetëm linke Cloudinary (https://res.cloudinary.com/…).");
      continue;
    }

    const sku = row.sku?.trim() ?? "";
    const { data: existing } = await supabase
      .from("products")
      .select("*")
      .eq(sku ? "sku" : "slug", sku || slug)
      .maybeSingle();

    let brandId: string = existing?.brand_id ?? "";
    const brandName = row.marka?.trim().slice(0, 80) ?? "";
    if (brandName && slugify(brandName)) {
      const brandSlug = slugify(brandName);
      if (!brands.has(brandSlug)) {
        const { data: created, error } = await supabase
          .from("brands")
          .insert({ name: brandName, slug: brandSlug })
          .select("id")
          .single();
        if (error) {
          fail(`Marka nuk u krijua: ${error.message}`);
          continue;
        }
        brands.set(brandSlug, created.id);
      }
      brandId = brands.get(brandSlug)!;
    }

    let categoryIds = paths.map((p) => categories.get(p)!);
    if (!paths.length && existing) {
      const { data: current } = await supabase
        .from("product_categories")
        .select("category_id")
        .eq("product_id", existing.id);
      categoryIds = (current ?? []).map((c) => c.category_id as string);
    }

    // Qelizat bosh nuk fshijnë të dhënat ekzistuese.
    const keep = (value: string | undefined, old: string | null | undefined) =>
      value?.trim() || old || "";

    const { error } = await supabase.rpc("save_product", {
      p: {
        id: existing?.id ?? "",
        name,
        slug: existing?.slug ?? slug,
        brandId,
        price,
        oldPrice,
        inStock: parseYesNo(row.ne_gjendje, existing?.in_stock ?? true),
        isActive: parseYesNo(row.aktiv, existing?.is_active ?? true),
        sku: keep(sku, existing?.sku),
        barcode: keep(row.barkodi, existing?.barcode),
        shortDescription: keep(row.pershkrimi_shkurter, existing?.short_description),
        description: keep(row.pershkrimi, existing?.description),
        usage: keep(row.perdorimi, existing?.usage),
        ingredients: keep(row.perberesit, existing?.ingredients),
        warnings: keep(row.paralajmerime, existing?.warnings),
        images: photos.length ? photos.slice(0, 12) : (existing?.images ?? []),
        categoryIds,
      },
    });
    if (error) fail(saveError(error.message));
    else if (existing) result.updated++;
    else result.created++;
  }

  changed();
  return result;
}
