import { ChevronLeft, ChevronRight, PackageSearch } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { searchProducts } from "@/lib/catalog";
import { PAGE_SIZE, pageHref, parseListing, type SearchParams } from "@/lib/listing";
import type { ProductQuery } from "@/lib/types";
import { ProductGrid } from "../product/product-card";
import { FilterDrawer, FilterSidebar, SortSelect } from "./filter-form";

type Props = {
  pathname: string;
  searchParams: Promise<SearchParams>;
  /** Çfarë përcakton faqen: kategoria ose marka. */
  scope?: Pick<ProductQuery, "category" | "brand">;
  subcategories?: { name: string; href: string }[];
  emptyText?: string;
};

/** Filtrat, renditja, grid-i dhe faqet. Përdoret nga të gjitha listat. */
export function ProductListing(props: Props) {
  return (
    <Suspense fallback={<ListingSkeleton />}>
      <Results {...props} />
    </Suspense>
  );
}

/** Listë për faqen e kërkimit, ku edhe fjala vjen nga URL-ja. */
export async function Results({
  pathname,
  searchParams,
  scope,
  subcategories = [],
  emptyText = "Së shpejti do të shtojmë produkte këtu.",
}: Props) {
  const params = await searchParams;
  const { query, filters, sort, page, activeCount } = parseListing(params);
  const text = pathname === "/kerko" ? [params.q].flat()[0] : undefined;
  const category = scope?.category ?? (pathname === "/kerko" ? [params.kategoria].flat()[0] : undefined);

  const results = await searchProducts({ ...query, ...scope, category, query: text });
  const pages = Math.ceil(results.total / PAGE_SIZE);
  const filterProps = {
    subcategories,
    brands: scope?.brand ? [] : results.brands,
    selected: filters,
    priceRange: { min: results.minPrice, max: results.maxPrice },
  };

  return (
    <div className="gap-8 lg:grid lg:grid-cols-[240px_1fr]">
      <aside aria-label="Filtrat" className="hidden lg:block">
        <FilterSidebar {...filterProps} />
      </aside>
      <div>
        {subcategories.length > 0 && (
          <ul className="scrollbar-none -mx-4 mb-4 flex gap-2 overflow-x-auto px-4 lg:hidden">
            {subcategories.map((item) => (
              <li key={item.href} className="shrink-0">
                <Link href={item.href} className="block rounded-full border border-line bg-surface px-4 py-2 text-xs font-medium">
                  {item.name}
                </Link>
              </li>
            ))}
          </ul>
        )}
        <h2 className="sr-only">Lista e produkteve</h2>
        <div className="mb-4 flex items-center justify-between gap-3">
          <FilterDrawer {...filterProps} activeCount={activeCount} />
          <p className="hidden text-sm text-muted lg:block" role="status">
            {results.total === 1 ? "1 produkt" : `${results.total} produkte`}
          </p>
          <SortSelect value={sort} />
        </div>

        {results.items.length > 0 ? (
          <ProductGrid products={results.items} />
        ) : (
          <div className="rounded-2xl border border-dashed border-line px-6 py-16 text-center">
            <PackageSearch className="mx-auto size-10 text-primary-strong" aria-hidden />
            <p className="mt-4 font-medium">Nuk u gjet asnjë produkt</p>
            <p className="mt-1 text-sm text-muted">
              {activeCount > 0 ? "Provoni të ndryshoni ose të pastroni filtrat." : emptyText}
            </p>
            {(activeCount > 0 || page > 1) && (
              <Link href={text ? `${pathname}?q=${encodeURIComponent(text)}` : pathname} className="btn btn-outline mt-5">
                Pastro filtrat
              </Link>
            )}
          </div>
        )}

        {pages > 1 && (
          <nav aria-label="Faqet" className="mt-8 flex items-center justify-center gap-4 text-sm">
            {page > 1 && (
              <Link href={pageHref(pathname, params, page - 1)} className="btn btn-outline">
                <ChevronLeft className="size-4" aria-hidden />
                Para
              </Link>
            )}
            <span className="text-muted">Faqja {page} nga {pages}</span>
            {page < pages && (
              <Link href={pageHref(pathname, params, page + 1)} className="btn btn-outline">
                Pas
                <ChevronRight className="size-4" aria-hidden />
              </Link>
            )}
          </nav>
        )}
      </div>
    </div>
  );
}

export function ListingSkeleton() {
  return (
    <div className="gap-8 lg:grid lg:grid-cols-[240px_1fr]" aria-busy="true" aria-label="Duke ngarkuar produktet">
      <div className="hidden lg:block" />
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 xl:grid-cols-4">
        {Array.from({ length: 8 }, (_, i) => (
          <li key={i} className="aspect-[3/5] animate-pulse rounded-2xl bg-surface" />
        ))}
      </ul>
    </div>
  );
}
