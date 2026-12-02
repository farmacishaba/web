import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { getBrands, getCategoryTree } from "@/lib/catalog";
import { normalizeText } from "@/lib/format";
import type { Brand } from "@/lib/types";

export const metadata: Metadata = {
  title: "Markat",
  description:
    "Të gjitha markat e dermokozmetikës, produkteve për fëmijë, suplementeve dhe farmacisë te Farmaci Shaba.",
  alternates: { canonical: "/markat" },
};

function byLetter(brands: Brand[]) {
  const groups = new Map<string, Brand[]>();
  for (const brand of brands) {
    const initial = normalizeText(brand.name)[0]?.toUpperCase() ?? "#";
    const letter = /[A-Z]/.test(initial) ? initial : "#";
    groups.set(letter, [...(groups.get(letter) ?? []), brand]);
  }
  return [...groups].sort(([a], [b]) => a.localeCompare(b));
}

export default async function BrandsPage() {
  const [brands, tree] = await Promise.all([getBrands(), getCategoryTree()]);
  const sections = [
    ...tree.map((root) => ({
      id: root.slug,
      name: root.name,
      brands: brands.filter((b) => b.mainCategoryId === root.id),
    })),
    { id: "te-tjera", name: "Të tjera", brands: brands.filter((b) => !b.mainCategoryId) },
  ].filter((section) => section.brands.length > 0);

  return (
    <div className="container-page">
      <Breadcrumbs items={[{ name: "Markat" }]} />
      <h1 className="text-2xl font-bold sm:text-3xl">Markat</h1>

      <ul className="mt-5 flex flex-wrap gap-2">
        {sections.map((section) => (
          <li key={section.id}>
            <a href={`#${section.id}`} className="block rounded-full border border-line bg-surface px-4 py-2 text-sm font-medium hover:border-primary-strong hover:text-primary-strong">
              {section.name}
            </a>
          </li>
        ))}
      </ul>

      {sections.map((section) => (
        <section key={section.id} id={section.id} className="scroll-mt-24 pt-10">
          <h2 className="section-title border-b border-line pb-3">{section.name}</h2>
          <div className="mt-5 columns-2 gap-6 sm:columns-3 lg:columns-5">
            {byLetter(section.brands).map(([letter, group]) => (
              <div key={letter} className="mb-5 break-inside-avoid">
                <h3 className="text-sm font-bold text-primary-strong">{letter}</h3>
                <ul className="mt-1">
                  {group.map((brand) => (
                    <li key={brand.id}>
                      <Link href={`/markat/${brand.slug}`} className="block py-1 text-sm hover:text-primary-strong">
                        {brand.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
