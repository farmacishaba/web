import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductListing } from "@/components/listing/product-listing";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { business } from "@/config/business";
import { getCategories } from "@/lib/catalog";
import { categoryHref } from "@/lib/menu";
import { pageMeta } from "@/lib/seo";

type Props = PageProps<"/kategori/[...slug]">;

// Adresat e reja (p.sh. produkt i shtuar nga admini) ndërtohen para se të
// dërgohen, që faqja të ketë statusin e saktë (200 ose 404).
export const instant = false;

export function generateStaticParams() {
  return ["dermokozmetike", "nena-dhe-femija", "suplemente-vitamina", "farmaci"].map(
    (slug) => ({ slug: [slug] }),
  );
}

async function findCategory(params: Props["params"]) {
  const path = (await params).slug.join("/");
  const categories = await getCategories();
  return { categories, category: categories.find((c) => c.path === path) };
}

const describe = (name: string, description: string | null) =>
  description ??
  `${name} te ${business.name}: porositni online me dërgesë në adresë ose tërhiqeni falas në Durrës dhe Golem.`;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category } = await findCategory(params);
  if (!category) return { title: "Kategoria nuk u gjet" };
  return pageMeta({
    title: category.name,
    description: describe(category.name, category.description),
    path: categoryHref(category.path),
    image: category.imageUrl ?? undefined,
  });
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { categories, category } = await findCategory(params);
  if (!category) notFound();

  const ancestors = categories
    .filter((c) => category.path.startsWith(`${c.path}/`))
    .sort((a, b) => a.level - b.level);
  const subcategories = categories
    .filter((c) => c.parentId === category.id)
    .map((c) => ({ name: c.name, href: categoryHref(c.path) }));

  return (
    <div className="container-page">
      <Breadcrumbs
        items={[
          ...ancestors.map((c) => ({ name: c.name, href: categoryHref(c.path) })),
          { name: category.name },
        ]}
      />
      <h1 className="text-2xl font-bold sm:text-3xl">{category.name}</h1>
      <p className="mb-6 mt-2 max-w-3xl text-sm text-muted">
        {describe(category.name, category.description)}
      </p>
      <ProductListing
        key={category.path}
        pathname={categoryHref(category.path)}
        searchParams={searchParams}
        scope={{ category: category.path }}
        subcategories={subcategories}
      />
    </div>
  );
}
