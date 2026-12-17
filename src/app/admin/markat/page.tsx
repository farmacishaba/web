import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/admin/ui";
import { adminCategories } from "@/lib/admin-data";
import { requireAdmin } from "@/lib/auth";

export const metadata: Metadata = { title: "Markat" };

export default async function BrandsPage() {
  const { supabase } = await requireAdmin();
  const [brands, { tree }] = await Promise.all([
    supabase.from("brands").select("*").order("name"),
    adminCategories(),
  ]);

  return (
    <>
      <PageHeader title="Markat">
        <Link href="/admin/markat/e-re" className="btn btn-primary">Shto markë</Link>
      </PageHeader>
      <ul className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
        {brands.data?.map((brand) => (
          <li key={brand.id}>
            <Link href={`/admin/markat/${brand.id}`} className="flex h-full items-center justify-between gap-3 rounded-2xl border border-line bg-white p-4 text-sm hover:border-primary-strong">
              <span>
                <span className="font-medium">{brand.name}</span>
                <span className="block text-xs text-muted">
                  {tree.find((c) => c.id === brand.main_category_id)?.name ?? "Pa kategori"}
                </span>
              </span>
              {brand.is_featured && (
                <span className="rounded-full bg-primary-light px-2 py-0.5 text-xs text-primary-strong">Në Faqen Kryesore</span>
              )}
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
