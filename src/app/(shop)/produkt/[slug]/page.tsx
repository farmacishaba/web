import { Banknote, Store, Truck } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { QuantityAndAdd } from "@/components/product/add-to-cart";
import { Gallery } from "@/components/product/gallery";
import { ProductCard } from "@/components/product/product-card";
import { Carousel, carouselItem } from "@/components/product/product-carousel";
import { Tabs } from "@/components/product/tabs";
import { JsonLd } from "@/components/seo/json-ld";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { business } from "@/config/business";
import { getCategories, getProduct } from "@/lib/catalog";
import { discountPercent, formatPrice } from "@/lib/format";
import { categoryHref } from "@/lib/menu";
import { pageMeta, productSchema } from "@/lib/seo";
import { getSettings } from "@/lib/settings";

type Props = PageProps<"/produkt/[slug]">;

// Adresat e reja (p.sh. produkt i shtuar nga admini) ndërtohen para se të
// dërgohen, që faqja të ketë statusin e saktë (200 ose 404).
export const instant = false;

// Next.js kërkon të paktën një shembull në build; produktet reale
// krijohen me vizitën e parë.
export function generateStaticParams() {
  return [{ slug: "shembull" }];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = await getProduct((await params).slug);
  if (!product) return { title: "Produkti nuk u gjet" };
  const description =
    product.shortDescription ??
    `${product.name} te ${business.name} për ${formatPrice(product.price)}. Pagesa në dorëzim.`;
  return pageMeta({
    title: product.name,
    description,
    path: `/produkt/${product.slug}`,
    image: product.images[0],
  });
}

export default async function ProductPage({ params }: Props) {
  const product = await getProduct((await params).slug);
  if (!product) notFound();

  const [categories, settings] = await Promise.all([getCategories(), getSettings()]);
  const path = product.categoryPath;
  const trail = path
    ? categories
        .filter((c) => c.path === path || path.startsWith(`${c.path}/`))
        .sort((a, b) => a.level - b.level)
    : [];
  const discount = discountPercent(product.price, product.oldPrice);
  const tabs = [
    { label: "Përshkrimi", text: product.description ?? product.shortDescription },
    { label: "Mënyra e përdorimit", text: product.usage },
    { label: "Përbërësit", text: product.ingredients },
    { label: "Paralajmërime", text: product.warnings },
  ].filter((tab): tab is { label: string; text: string } => !!tab.text?.trim());

  return (
    <div className="container-page">
      <JsonLd data={productSchema(product)} />
      <Breadcrumbs
        items={[
          ...trail.map((c) => ({ name: c.name, href: categoryHref(c.path) })),
          { name: product.name },
        ]}
      />

      <div className="grid gap-8 lg:grid-cols-2">
        <Gallery key={product.id} images={product.images} name={product.name} />

        <div>
          {product.brandName && (
            <Link href={`/markat/${product.brandSlug}`} className="text-sm font-semibold uppercase tracking-wide text-accent hover:underline">
              {product.brandName}
            </Link>
          )}
          <h1 className="mt-1 text-2xl font-bold sm:text-3xl">{product.name}</h1>
          {product.shortDescription && <p className="mt-3 text-muted">{product.shortDescription}</p>}

          <p className="mt-5 flex flex-wrap items-center gap-3">
            <span className="text-3xl font-bold text-primary-strong">{formatPrice(product.price)}</span>
            {discount && (
              <>
                <s className="text-muted">{formatPrice(product.oldPrice!)}</s>
                <span className="rounded-full bg-primary px-2.5 py-1 text-xs font-semibold text-on-primary">-{discount}%</span>
              </>
            )}
          </p>
          <p className={`mt-2 text-sm font-medium ${product.inStock ? "text-accent" : "text-red-700"}`}>
            {product.inStock ? "● Në gjendje" : "● Jashtë gjendjes"}
          </p>

          <div className="mt-5">
            <QuantityAndAdd key={product.id} product={product} />
          </div>

          <ul className="mt-6 space-y-3 rounded-2xl border border-line bg-surface p-5 text-sm">
            <li className="flex items-center gap-3">
              <Banknote className="size-5 shrink-0 text-primary-strong" aria-hidden />
              Pagesa në dorëzim
            </li>
            <li className="flex items-center gap-3">
              <Truck className="size-5 shrink-0 text-primary-strong" aria-hidden />
              Dërgesa {formatPrice(settings.shippingFee)}
            </li>
            <li className="flex items-center gap-3">
              <Store className="size-5 shrink-0 text-primary-strong" aria-hidden />
              Tërheqje falas në Durrës ose Golem
            </li>
          </ul>

          {product.isPharmacy && (
            <p className="mt-4 text-xs text-muted">
              Lexoni udhëzimet para përdorimit. Për pyetje konsultohuni me farmacistin.
            </p>
          )}
          {product.sku && <p className="mt-3 text-xs text-muted">Kodi: {product.sku}</p>}
        </div>
      </div>

      {tabs.length > 0 && (
        <section aria-label="Të dhëna për produktin" className="mt-12">
          <Tabs key={product.id} tabs={tabs} />
        </section>
      )}

      {product.related.length > 0 && (
        <section className="mt-12">
          <h2 className="section-title mb-5">Produkte të ngjashme</h2>
          <Carousel label="Produkte të ngjashme">
            {product.related.map((item) => (
              <li key={item.id} className={carouselItem}>
                <ProductCard product={item} />
              </li>
            ))}
          </Carousel>
        </section>
      )}
    </div>
  );
}
