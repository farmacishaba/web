import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ProductListing } from "@/components/listing/product-listing";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { business } from "@/config/business";
import { getBrands } from "@/lib/catalog";
import { pageMeta } from "@/lib/seo";

type Props = PageProps<"/markat/[slug]">;

// Adresat e reja (p.sh. produkt i shtuar nga admini) ndërtohen para se të
// dërgohen, që faqja të ketë statusin e saktë (200 ose 404).
export const instant = false;

// Të paktën një shembull për build-in; markat e tjera krijohen me vizitën e parë.
export function generateStaticParams() {
  return [{ slug: "avene" }];
}

async function findBrand(params: Props["params"]) {
  const { slug } = await params;
  return (await getBrands()).find((b) => b.slug === slug);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const brand = await findBrand(params);
  if (!brand) return { title: "Marka nuk u gjet" };
  return pageMeta({
    title: brand.name,
    description: `Produktet ${brand.name} te ${business.name}, me dërgesë në adresë ose tërheqje falas në Durrës dhe Golem.`,
    path: `/markat/${brand.slug}`,
    image: brand.logoUrl ?? undefined,
  });
}

export default async function BrandPage({ params, searchParams }: Props) {
  const brand = await findBrand(params);
  if (!brand) notFound();

  return (
    <div className="container-page">
      <Breadcrumbs items={[{ name: "Markat", href: "/markat" }, { name: brand.name }]} />
      <div className="mb-6 flex items-center gap-4">
        {brand.logoUrl && (
          <span className="relative block h-14 w-28">
            <Image src={brand.logoUrl} alt="" fill sizes="112px" className="object-contain object-left" />
          </span>
        )}
        <h1 className="text-2xl font-bold sm:text-3xl">{brand.name}</h1>
      </div>
      <ProductListing
        key={brand.slug}
        pathname={`/markat/${brand.slug}`}
        searchParams={searchParams}
        scope={{ brand: brand.slug }}
      />
    </div>
  );
}
