import { notFound } from "next/navigation";
import { BrandForm } from "@/components/admin/content-forms";
import { PageHeader } from "@/components/admin/ui";
import { ConfirmButton } from "@/components/ui/confirm-button";
import { adminCategories } from "@/lib/admin-data";
import { requireAdmin } from "@/lib/auth";
import { deleteBrand } from "../../actions/content";

export default async function BrandPage({ params }: PageProps<"/admin/markat/[id]">) {
  const { supabase } = await requireAdmin();
  const { id } = await params;
  const isNew = id === "e-re";
  if (!isNew && !/^[0-9a-f-]{36}$/i.test(id)) notFound();

  const [result, { tree }] = await Promise.all([
    isNew ? null : supabase.from("brands").select("*").eq("id", id).maybeSingle(),
    adminCategories(),
  ]);
  const brand = result?.data;
  if (!isNew && !brand) notFound();

  return (
    <>
      <PageHeader title={isNew ? "Markë e re" : brand!.name}>
        {!isNew && (
          <form action={deleteBrand}>
            <input type="hidden" name="id" value={id} />
            <ConfirmButton
              message={`Ta fshij markën “${brand!.name}”? Produktet mbeten pa markë.`}
              className="btn text-red-700 hover:bg-red-50"
            >
              Fshi markën
            </ConfirmButton>
          </form>
        )}
      </PageHeader>
      <BrandForm
        key={id}
        categories={tree.map(({ id, name }) => ({ id, name }))}
        brand={{
          id: brand?.id ?? "",
          name: brand?.name ?? "",
          image: brand?.logo_url ?? "",
          categoryId: brand?.main_category_id ?? "",
          isFeatured: brand?.is_featured ?? false,
        }}
      />
    </>
  );
}
