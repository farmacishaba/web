import type { Metadata } from "next";
import { ProductListing } from "@/components/listing/product-listing";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { getCategoryTree } from "@/lib/catalog";
import { categoryHref } from "@/lib/menu";

export const metadata: Metadata = {
  title: "Të gjitha produktet",
  description:
    "Dermokozmetikë, produkte për nënën dhe fëmijën, suplemente dhe produkte farmaceutike pa recetë.",
  alternates: { canonical: "/produkte" },
};

export default async function ProductsPage({ searchParams }: PageProps<"/produkte">) {
  const tree = await getCategoryTree();
  return (
    <div className="container-page">
      <Breadcrumbs items={[{ name: "Produktet" }]} />
      <h1 className="mb-6 text-2xl font-bold sm:text-3xl">Të gjitha produktet</h1>
      <ProductListing
        pathname="/produkte"
        searchParams={searchParams}
        subcategories={tree.map((c) => ({ name: c.name, href: categoryHref(c.path) }))}
      />
    </div>
  );
}
