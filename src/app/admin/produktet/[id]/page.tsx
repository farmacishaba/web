import { notFound } from "next/navigation";
import { ProductForm, type ProductFormValues } from "@/components/admin/product-form";
import { PageHeader } from "@/components/admin/ui";
import { ConfirmButton } from "@/components/ui/confirm-button";
import { adminCategories } from "@/lib/admin-data";
import { requireAdmin } from "@/lib/auth";
import { deleteProduct } from "../../actions/products";

/** `/admin/produktet/i-ri` për produkt të ri, ose id-ja e produktit. */
export default async function ProductPage({ params }: PageProps<"/admin/produktet/[id]">) {
  const { supabase } = await requireAdmin();
  const { id } = await params;
  const isNew = id === "i-ri";
  if (!isNew && !/^[0-9a-f-]{36}$/i.test(id)) notFound();

  const [product, links, brands, { tree }] = await Promise.all([
    isNew ? null : supabase.from("products").select("*").eq("id", id).maybeSingle(),
    isNew ? null : supabase.from("product_categories").select("category_id").eq("product_id", id),
    supabase.from("brands").select("id, name").order("name"),
    adminCategories(),
  ]);
  const p = product?.data;
  if (!isNew && !p) notFound();

  const values: ProductFormValues = {
    id: p?.id ?? "",
    name: p?.name ?? "",
    slug: p?.slug ?? "",
    brandId: p?.brand_id ?? "",
    price: p ? String(p.price) : "",
    oldPrice: p?.old_price ? String(p.old_price) : "",
    inStock: p?.in_stock ?? true,
    isActive: p?.is_active ?? true,
    sku: p?.sku ?? "",
    barcode: p?.barcode ?? "",
    shortDescription: p?.short_description ?? "",
    description: p?.description ?? "",
    usage: p?.usage ?? "",
    ingredients: p?.ingredients ?? "",
    warnings: p?.warnings ?? "",
    images: p?.images ?? [],
    categoryIds: links?.data?.map((l) => l.category_id) ?? [],
  };

  return (
    <>
      <PageHeader title={isNew ? "Produkt i ri" : "Ndrysho produktin"}>
        {!isNew && (
          <>
            {p!.is_active && (
              <a href={`/produkt/${p!.slug}`} target="_blank" className="btn btn-outline bg-white">Shiko në website</a>
            )}
            <form action={deleteProduct}>
              <input type="hidden" name="id" value={id} />
              <ConfirmButton message={`Ta fshij përgjithmonë “${p!.name}”?`} className="btn text-red-700 hover:bg-red-50">
                Fshi produktin
              </ConfirmButton>
            </form>
          </>
        )}
      </PageHeader>
      <ProductForm key={id} product={values} brands={brands.data ?? []} tree={tree} />
    </>
  );
}
